export function mayContainTransparency(url: string): boolean {
  return url.startsWith("blob:") || /\.(?:png|webp)(?:[?#]|$)/i.test(url);
}

export async function detectImageTransparency(url: string): Promise<boolean> {
  if (!url) return false;
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (!mayContainTransparency(url)) return false;

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const candidate = new Image();
      candidate.onload = () => resolve(candidate);
      candidate.onerror = () => reject(new Error("Image could not be decoded"));
      candidate.src = url;
    });
    const canvas = document.createElement("canvas");
    const width = Math.min(image.naturalWidth || image.width, 240);
    const height = Math.round(((image.naturalHeight || image.height) * width) / (image.naturalWidth || image.width || 1));
    if (!width || !height) return false;
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return false;
    context.drawImage(image, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    for (let index = 3; index < pixels.length; index += 4) {
      if (pixels[index] < 250) return true;
    }
    return false;
  } catch (cause) {
    console.warn("Could not inspect image transparency:", cause);
    return false;
  }
}

export function getEligibleFilmstripPhotos<T extends { use_in_filmstrip?: boolean | null }>(photos: T[]): T[] {
  return photos.filter((photo) => photo.use_in_filmstrip === true);
}
