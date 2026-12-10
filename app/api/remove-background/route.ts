const maxPhotoBytes = 5 * 1024 * 1024;
const maxRequestBytes = maxPhotoBytes + 64 * 1024;
const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function jsonError(error: string, status: number) {
  return Response.json({ error }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function firstResultBase64(value: unknown): string | null {
  if (!isRecord(value) || !Array.isArray(value.results)) return null;
  const first = value.results[0];
  if (!isRecord(first) || first.contentType !== "image/png" || typeof first.dataB64 !== "string") return null;
  return first.dataB64;
}

function isTransparentPng(data: Buffer): boolean {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (data.length < 33 || !data.subarray(0, 8).equals(signature)) return false;
  if (data.toString("ascii", 12, 16) !== "IHDR" || data.readUInt32BE(8) !== 13) return false;
  if (data.readUInt32BE(16) === 0 || data.readUInt32BE(20) === 0) return false;

  const colorType = data[25];
  let hasTransparency = colorType === 4 || colorType === 6;
  let offset = 8;
  while (offset + 12 <= data.length) {
    const chunkLength = data.readUInt32BE(offset);
    const chunkEnd = offset + 12 + chunkLength;
    if (chunkEnd > data.length) return false;
    const chunkType = data.toString("ascii", offset + 4, offset + 8);
    if (chunkType === "tRNS") hasTransparency = true;
    if (chunkType === "IEND") return hasTransparency && chunkLength === 0 && chunkEnd === data.length;
    offset = chunkEnd;
  }
  return false;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  try {
    if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
      return jsonError("Background removal requests must come from this site.", 403);
    }
  } catch {
    return jsonError("Background removal requests must come from this site.", 403);
  }

  if (!process.env.LEONARDO_API_KEY) {
    return jsonError("Automatic background removal is not configured. Add the server-side LEONARDO_API_KEY.", 503);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const requestSize = Number(contentLength);
    if (!Number.isSafeInteger(requestSize) || requestSize < 0) {
      return jsonError("The uploaded photo request has an invalid size.", 400);
    }
    if (requestSize > maxRequestBytes) {
      return jsonError("Choose a photo that is 5 MB or smaller.", 413);
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Background removal request could not be parsed:", error);
    return jsonError("The uploaded photo could not be read. Please choose it again.", 400);
  }

  if (formData.get("consent") !== "true") {
    return jsonError("Consent is required before sending a photo to Leonardo AI.", 400);
  }

  const photo = formData.get("photo");
  if (!(photo instanceof File)) {
    return jsonError("Choose a photo to remove its background.", 400);
  }
  if (!acceptedTypes.has(photo.type)) {
    return jsonError("Choose a JPEG, PNG, or WebP photo.", 415);
  }
  if (photo.size === 0 || photo.size > maxPhotoBytes) {
    return jsonError("Choose a photo that is larger than 0 bytes and no more than 5 MB.", 413);
  }

  const imageBase64 = Buffer.from(await photo.arrayBuffer()).toString("base64");
  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://cloud.leonardo.ai/api/rest/v2/generationssync", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
      headers: {
        Authorization: `Bearer ${process.env.LEONARDO_API_KEY}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "remove-bg",
        public: false,
        ephemeral: true,
        base64: true,
        parameters: {
          size: "auto",
          type: "person",
          format: "png",
          channels: "rgba",
          semitransparency: true,
          guidances: {
            image_reference: [{ image: { type: "BASE64", data: imageBase64 } }],
          },
        },
      }),
    });
  } catch (error) {
    console.error("Leonardo background removal request failed:", error);
    return jsonError("Leonardo AI could not be reached. Please try again.", 502);
  }

  if (providerResponse.status === 401 || providerResponse.status === 403) {
    console.error("Leonardo background removal rejected the configured API key.");
    return jsonError("The server's Leonardo API key was not accepted. Check its configuration.", 503);
  }
  if (providerResponse.status === 429) {
    return jsonError("Leonardo AI is busy or its request quota has been reached. Please try again later.", 429);
  }
  if (!providerResponse.ok) {
    console.error("Leonardo background removal returned status:", providerResponse.status);
    return jsonError("Leonardo AI could not process this photo. Please try another image.", 502);
  }

  let providerResult: unknown;
  try {
    providerResult = await providerResponse.json();
  } catch (error) {
    console.error("Leonardo background removal returned invalid JSON:", error);
    return jsonError("Leonardo AI returned an unreadable result. Please try again.", 502);
  }

  const outputBase64 = firstResultBase64(providerResult);
  if (!outputBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(outputBase64)) {
    return jsonError("Leonardo AI did not return a transparent PNG for this photo.", 422);
  }

  const output = Buffer.from(outputBase64, "base64");
  if (output.byteLength === 0 || output.byteLength > maxPhotoBytes) {
    return jsonError("The transparent result is too large to upload. Try a smaller photo.", 413);
  }
  if (!isTransparentPng(output)) {
    return jsonError("Leonardo AI returned an invalid or non-transparent PNG.", 422);
  }

  return new Response(output, {
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(output.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
