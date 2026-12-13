"use client";

/* eslint-disable @next/next/no-img-element -- Local blob previews and arbitrary Supabase image URLs cannot use Next's static remote image configuration. */

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import SurpriseReveal from "@/components/SurpriseReveal";
import RecipientCover from "@/components/RecipientCover";
import { detectImageTransparency } from "@/lib/imageTransparency";
import { birthdayMonths, formatBirthdayBadge, getMaximumBirthdayDay, isValidBirthday } from "@/lib/birthday";
import { celebrationIntensityOptions, type CelebrationIntensity } from "@/lib/celebration";
import { getPosterCopyDefaults } from "@/lib/posterCopy";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type MemoryDraft = {
  id: string;
  file: File;
  preview: string;
  caption: string;
  cutoutFile: File | null;
  cutoutPreview: string | null;
  allowBackgroundRemoval: boolean;
  useInFilmstrip: boolean;
};
type BackgroundRemovalFeedback = { memoryId: string; kind: "error" | "success"; message: string };
type PosterComposition = "classic" | "mirror" | "photo-led" | "custom";
const occasions = ["Birthday", "Graduation", "Achievement", "Appreciation", "Friendship", "Farewell", "Congratulations", "Just Because"];
const themes = [
  { id: "rose", name: "Rose", className: "from-rose-950 via-rose-900 to-stone-950" },
  { id: "sunset", name: "Sunset", className: "from-orange-950 via-amber-900 to-rose-950" },
  { id: "lavender", name: "Lavender", className: "from-violet-950 via-purple-900 to-slate-950" },
  { id: "midnight", name: "Midnight", className: "from-slate-950 via-slate-900 to-indigo-950" },
  { id: "golden", name: "Golden", className: "from-amber-950 via-yellow-900 to-stone-950" },
];
const maxPhotoCount = 10;
const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const initialPosterCopy = getPosterCopyDefaults("Birthday");
export default function CreatePage() {
  const [step, setStep] = useState(1);
  const [occasion, setOccasion] = useState("Birthday");
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [recipientBirthdayDay, setRecipientBirthdayDay] = useState("");
  const [recipientBirthdayMonth, setRecipientBirthdayMonth] = useState("");
  const [memories, setMemories] = useState<MemoryDraft[]>([]);
  const [backgroundMemoryId, setBackgroundMemoryId] = useState("");
  const [foregroundMemoryId, setForegroundMemoryId] = useState("");
  const [posterBackgroundMemoryId, setPosterBackgroundMemoryId] = useState("");
  const [transparentPhotoIds, setTransparentPhotoIds] = useState<Set<string>>(() => new Set());
  const [posterBackgroundX, setPosterBackgroundX] = useState(68);
  const [posterBackgroundY, setPosterBackgroundY] = useState(35);
  const [posterBackgroundOpacity, setPosterBackgroundOpacity] = useState(55);
  const [posterForegroundX, setPosterForegroundX] = useState(0);
  const [posterForegroundY, setPosterForegroundY] = useState(8);
  const [posterForegroundScale, setPosterForegroundScale] = useState(100);
  const [posterForegroundFit, setPosterForegroundFit] = useState<"contain" | "cover">("contain");
  const [posterForegroundOnTop, setPosterForegroundOnTop] = useState(true);
  const [posterTextPositionX, setPosterTextPositionX] = useState(54);
  const [posterTextPositionY, setPosterTextPositionY] = useState(5);
  const [posterComposition, setPosterComposition] = useState<PosterComposition>("classic");
  const [posterTopHeading, setPosterTopHeading] = useState(initialPosterCopy.topHeading);
  const [posterSupportingMessage, setPosterSupportingMessage] = useState(initialPosterCopy.supportingMessage);
  const [posterDateBadge, setPosterDateBadge] = useState("");
  const [posterShowDateBadge, setPosterShowDateBadge] = useState(true);
  const [posterCelebrationIntensity, setPosterCelebrationIntensity] = useState<CelebrationIntensity>("festive");
  const [themeId, setThemeId] = useState("rose");
  const [previewOpened, setPreviewOpened] = useState(false);
  const [processingMemoryId, setProcessingMemoryId] = useState<string | null>(null);
  const [backgroundRemovalFeedback, setBackgroundRemovalFeedback] = useState<BackgroundRemovalFeedback | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const objectUrls = useRef(new Set<string>());
  const selectedPhoto = memories.find((item) => item.id === backgroundMemoryId) || memories[0] || null;
  const selectedForegroundPhoto = memories.find((item) => item.id === foregroundMemoryId) || selectedPhoto;
  const selectedPosterBackgroundPhoto = memories.find((item) => item.id === posterBackgroundMemoryId) || selectedPhoto;
  const selectedForegroundPhotoId = selectedForegroundPhoto?.id ?? null;
  const selectedForegroundPhotoPreview = selectedForegroundPhoto?.preview ?? null;
  const selectedForegroundCutoutPreview = selectedForegroundPhoto?.cutoutPreview ?? null;
  const posterForegroundIsCutout = Boolean(
    selectedForegroundPhoto &&
    (selectedForegroundPhoto.cutoutPreview || transparentPhotoIds.has(selectedForegroundPhoto.id))
  );
  const isBirthdayOccasion = occasion.trim().toLowerCase() === "birthday";
  const birthdayDayValue = recipientBirthdayDay ? Number(recipientBirthdayDay) : null;
  const birthdayMonthValue = recipientBirthdayMonth ? Number(recipientBirthdayMonth) : null;
  const birthdayDateBadge = isBirthdayOccasion
    ? formatBirthdayBadge(birthdayDayValue, birthdayMonthValue) || ""
    : "";
  const effectivePosterDateBadge = posterDateBadge.trim() || birthdayDateBadge;
  const [previewStage, setPreviewStage] = useState<2 | 3>(2);

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedForegroundPhotoId || !selectedForegroundPhotoPreview || selectedForegroundCutoutPreview) return;

    void detectImageTransparency(selectedForegroundPhotoPreview).then((hasTransparency) => {
      if (!active || !hasTransparency) return;
      setTransparentPhotoIds((current) => {
        if (current.has(selectedForegroundPhotoId)) return current;
        const next = new Set(current);
        next.add(selectedForegroundPhotoId);
        return next;
      });
    });
    return () => { active = false; };
  }, [selectedForegroundPhotoId, selectedForegroundPhotoPreview, selectedForegroundCutoutPreview]);

  function openPreviewReveal() {
    setPreviewOpened(true);
    setPreviewStage(2);
  }

  function changeOccasion(nextOccasion: string) {
    const previousDefaults = getPosterCopyDefaults(occasion);
    const nextDefaults = getPosterCopyDefaults(nextOccasion);
    if (posterTopHeading === previousDefaults.topHeading) setPosterTopHeading(nextDefaults.topHeading);
    if (posterSupportingMessage === previousDefaults.supportingMessage) setPosterSupportingMessage(nextDefaults.supportingMessage);
    setOccasion(nextOccasion);
  }

  function changeBirthdayMonth(value: string) {
    setRecipientBirthdayMonth(value);
    const maximumDay = getMaximumBirthdayDay(value ? Number(value) : null);
    if (recipientBirthdayDay && Number(recipientBirthdayDay) > maximumDay) {
      setRecipientBirthdayDay("");
    }
  }

  function applyPosterComposition(composition: Exclude<PosterComposition, "custom">) {
    setPosterComposition(composition);
    setPosterForegroundOnTop(true);

    if (composition === "classic") {
      setPosterForegroundX(0);
      setPosterForegroundY(8);
      setPosterForegroundScale(100);
      setPosterForegroundFit("contain");
      setPosterBackgroundOpacity(55);
      setPosterTextPositionX(54);
      setPosterTextPositionY(5);
      return;
    }

    if (composition === "mirror") {
      setPosterForegroundX(42);
      setPosterForegroundY(8);
      setPosterForegroundScale(100);
      setPosterForegroundFit("contain");
      setPosterBackgroundOpacity(48);
      setPosterTextPositionX(5);
      setPosterTextPositionY(5);
      return;
    }

    setPosterForegroundX(0);
    setPosterForegroundY(2);
    setPosterForegroundScale(115);
    setPosterForegroundFit("contain");
    setPosterBackgroundOpacity(42);
    setPosterTextPositionX(52);
    setPosterTextPositionY(3);
  }

  function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    const files = Array.from(event.target.files || []);
    if (memories.length + files.length > maxPhotoCount) {
      setError(`You can add up to ${maxPhotoCount} photos. Remove a photo before adding more.`);
      event.target.value = "";
      return;
    }
    const accepted: MemoryDraft[] = [];
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setError(`${file.name} isn’t a supported image. Choose a JPEG, PNG, or WebP file.`);
        continue;
      }
      if (file.size > maxFileSize) {
        setError(`${file.name} is larger than 5 MB.`);
        continue;
      }
      const preview = URL.createObjectURL(file);
      objectUrls.current.add(preview);
      accepted.push({
        id: crypto.randomUUID(),
        file,
        preview,
        caption: "",
        cutoutFile: null,
        cutoutPreview: null,
        allowBackgroundRemoval: false,
        useInFilmstrip: false,
      });
    }
    if (accepted.length) setMemories((current) => [...current, ...accepted]);
    event.target.value = "";
  }

  function removeMemory(id: string) {
    const removed = memories.find((item) => item.id === id);
    if (removed) {
      URL.revokeObjectURL(removed.preview);
      objectUrls.current.delete(removed.preview);
      if (removed.cutoutPreview) {
        URL.revokeObjectURL(removed.cutoutPreview);
        objectUrls.current.delete(removed.cutoutPreview);
      }
    }
    setMemories((current) => current.filter((item) => item.id !== id));
    if (backgroundMemoryId === id) setBackgroundMemoryId("");
    if (posterBackgroundMemoryId === id) setPosterBackgroundMemoryId("");
    if (foregroundMemoryId === id) setForegroundMemoryId("");
    if (backgroundRemovalFeedback?.memoryId === id) setBackgroundRemovalFeedback(null);
  }

  function undoBackgroundRemoval(id: string) {
    const memory = memories.find((item) => item.id === id);
    if (memory?.cutoutPreview) {
      URL.revokeObjectURL(memory.cutoutPreview);
      objectUrls.current.delete(memory.cutoutPreview);
    }
    setMemories((current) => current.map((item) => item.id === id
      ? { ...item, cutoutFile: null, cutoutPreview: null }
      : item));
    setBackgroundRemovalFeedback(null);
  }

  async function removeBackground(id: string) {
    if (processingMemoryId) return;
    const memory = memories.find((item) => item.id === id);
    if (!memory) return;
    if (!memory.allowBackgroundRemoval) {
      setBackgroundRemovalFeedback({
        memoryId: id,
        kind: "error",
        message: "Confirm that you want to send this photo to Leonardo AI before continuing.",
      });
      return;
    }

    setBackgroundRemovalFeedback(null);
    setProcessingMemoryId(id);
    try {
      const formData = new FormData();
      formData.append("photo", memory.file);
      formData.append("consent", "true");
      const response = await fetch("/api/remove-background", { method: "POST", body: formData });
      if (!response.ok) {
        const responseBody: unknown = await response.json().catch(() => null);
        const responseMessage = typeof responseBody === "object" && responseBody !== null &&
          "error" in responseBody && typeof responseBody.error === "string"
          ? responseBody.error
          : "Background removal failed. Please try again.";
        throw new Error(responseMessage);
      }

      const blob = await response.blob();
      if (blob.type !== "image/png" || blob.size === 0 || blob.size > maxFileSize) {
        throw new Error("The transparent PNG result is empty or larger than 5 MB.");
      }

      const cutoutFile = new File([blob], `${memory.file.name.replace(/\.[^.]+$/, "")}-cutout.png`, { type: "image/png" });
      const cutoutPreview = URL.createObjectURL(cutoutFile);
      objectUrls.current.add(cutoutPreview);
      const previousCutout = memory.cutoutPreview;
      if (previousCutout) {
        URL.revokeObjectURL(previousCutout);
        objectUrls.current.delete(previousCutout);
      }
      setMemories((current) => current.map((item) => item.id === id
        ? { ...item, cutoutFile, cutoutPreview }
        : item));
      setBackgroundRemovalFeedback({ memoryId: id, kind: "success", message: "Cutout ready. The original photo is unchanged." });
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "Background removal failed unexpectedly.";
      console.error("Background removal failed:", cause);
      setBackgroundRemovalFeedback({ memoryId: id, kind: "error", message: reason });
    } finally {
      setProcessingMemoryId(null);
    }
  }

  async function createSurprise() {
    if (saving) return;
    setError("");
    if (processingMemoryId) {
      setError("Wait for background removal to finish before creating your surprise.");
      return;
    }
    if (!occasion || !recipientName.trim() || !message.trim()) {
      setError("Add an occasion, recipient name, and message before creating the surprise.");
      setStep(1);
      return;
    }
    if (isBirthdayOccasion && !isValidBirthday(birthdayDayValue, birthdayMonthValue)) {
      setError("Choose a valid birthday day and month, or leave both blank.");
      setStep(1);
      return;
    }
    if (!supabaseConfigured) {
      setError("Supabase isn’t configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local.");
      return;
    }

    setSaving(true);
    const surpriseId = crypto.randomUUID();
    const uploadedPaths: string[] = [];
    let surpriseInserted = false;
    try {
      const uploaded = new Map<string, string>();
      for (const memory of memories) {
        const extension = memory.file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
        const path = `memories/${surpriseId}/${memory.id}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("surprise-photos").upload(path, memory.file, {
          cacheControl: "3600", upsert: false, contentType: memory.file.type,
        });
        if (uploadError) throw new Error(`Could not upload “${memory.file.name}”: ${uploadError.message}`);
        uploadedPaths.push(path);
        const { data } = supabase.storage.from("surprise-photos").getPublicUrl(path);
        uploaded.set(memory.id, data.publicUrl);
      }

      let foregroundImageUrl = selectedForegroundPhoto ? uploaded.get(selectedForegroundPhoto.id) || null : null;
      if (selectedForegroundPhoto?.cutoutFile) {
        const path = `memories/${surpriseId}/${selectedForegroundPhoto.id}-poster-cutout.png`;
        const { error: uploadError } = await supabase.storage.from("surprise-photos").upload(path, selectedForegroundPhoto.cutoutFile, {
          cacheControl: "3600", upsert: false, contentType: "image/png",
        });
        if (uploadError) throw new Error(`Could not upload the transparent foreground photo: ${uploadError.message}`);
        uploadedPaths.push(path);
        const { data } = supabase.storage.from("surprise-photos").getPublicUrl(path);
        foregroundImageUrl = data.publicUrl;
      }

      const { error: saveError } = await supabase.from("surprises").insert({
        id: surpriseId,
        occasion,
        recipient_name: recipientName.trim() || null,
        recipient_birthday_day: isBirthdayOccasion ? birthdayDayValue : null,
        recipient_birthday_month: isBirthdayOccasion ? birthdayMonthValue : null,
        sender_name: senderName.trim() || null,
        message: message.trim(),
        music_url: null,
        theme: themeId,
        background_image_url: selectedPhoto ? uploaded.get(selectedPhoto.id) || null : null,
        poster_background_image_url: selectedPosterBackgroundPhoto ? uploaded.get(selectedPosterBackgroundPhoto.id) || null : null,
        poster_foreground_image_url: foregroundImageUrl,
        poster_foreground_is_cutout: posterForegroundIsCutout,
        poster_top_heading: posterTopHeading.trim(),
        poster_supporting_message: posterSupportingMessage.trim(),
        poster_date_badge: posterDateBadge.trim() || null,
        poster_show_date_badge: posterShowDateBadge,
        poster_celebration_intensity: posterCelebrationIntensity,
        poster_background_position_x: posterBackgroundX,
        poster_background_position_y: posterBackgroundY,
        poster_background_opacity: posterBackgroundOpacity,
        poster_foreground_position_x: posterForegroundX,
        poster_foreground_position_y: posterForegroundY,
        poster_foreground_scale: posterForegroundScale,
        poster_foreground_fit: posterForegroundFit,
        poster_foreground_on_top: posterForegroundOnTop,
        poster_text_position_x: posterTextPositionX,
        poster_text_position_y: posterTextPositionY,
      });
      if (saveError) throw new Error(`Could not save the surprise: ${saveError.message}`);
      surpriseInserted = true;

      if (memories.length) {
        const rows = memories.map((memory) => ({
          surprise_id: surpriseId,
          image_url: uploaded.get(memory.id),
          caption: memory.caption.trim() || null,
          use_in_filmstrip: memory.useInFilmstrip,
        }));
        const { error: memoryError } = await supabase.from("memories").insert(rows);
        if (memoryError) throw new Error(`Could not save the photo captions: ${memoryError.message}`);
      }

      const link = `${window.location.origin}/surprise/${surpriseId}`;
      setShareLink(link);
      setStep(4);
      memories.forEach((memory) => {
        URL.revokeObjectURL(memory.preview);
        objectUrls.current.delete(memory.preview);
        if (memory.cutoutPreview) {
          URL.revokeObjectURL(memory.cutoutPreview);
          objectUrls.current.delete(memory.cutoutPreview);
        }
      });
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : "An unexpected error occurred.";
      const cleanupErrors: string[] = [];
      if (surpriseInserted) {
        const { error: deleteMemoryError } = await supabase.from("memories").delete().eq("surprise_id", surpriseId);
        if (deleteMemoryError) cleanupErrors.push("saved photo records could not be removed");
        const { error: deleteSurpriseError } = await supabase.from("surprises").delete().eq("id", surpriseId);
        if (deleteSurpriseError) cleanupErrors.push("the surprise record could not be removed");
      }
      if (uploadedPaths.length) {
        const { error: removeFilesError } = await supabase.storage.from("surprise-photos").remove(uploadedPaths);
        if (removeFilesError) cleanupErrors.push("some uploaded photo files could not be removed");
      }
      setError(cleanupErrors.length
        ? `${reason} Cleanup could not remove ${cleanupErrors.join(", ")}. Some partial data may remain; contact support with this message.`
        : surpriseInserted || uploadedPaths.length
          ? `${reason} The partial uploads and records were removed.`
          : `${reason} No partial uploads or surprise records were created.`);
    } finally {
      setSaving(false);
    }
  }

  async function copyShareLink() {
    setNotice("");
    try {
      await navigator.clipboard.writeText(shareLink);
      setNotice("Link copied. It’s ready to share.");
    } catch {
      const field = document.createElement("textarea");
      field.value = shareLink;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      setNotice(copied ? "Link copied. It’s ready to share." : "Copy didn’t work. Select and copy the link above.");
    }
  }

  function updateCaption(id: string, caption: string) {
    setMemories((current) => current.map((item) => item.id === id ? { ...item, caption } : item));
  }

  function continueFromDetails() {
    if (!recipientName.trim() || !message.trim()) {
      setError("Please add the recipient’s name and your message to continue.");
      return;
    }
    if (isBirthdayOccasion && !isValidBirthday(birthdayDayValue, birthdayMonthValue)) {
      setError("Choose a valid birthday day and month, or leave both blank.");
      return;
    }
    setError("");
    setStep(2);
  }

  return (
    <main className="min-h-screen bg-[#fffaf5] px-4 py-8 text-[#2d211c] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Momento<span className="text-[#d97745]">.</span></Link>
          <p className="mt-2 text-[#7c6d65]">Create something they’ll remember.</p>
          {step < 4 && <ol aria-label="Creation steps" className="mx-auto mt-7 flex max-w-md items-center justify-center gap-3 text-sm">
            {[1, 2, 3].map((item) => <li key={item} aria-current={step === item ? "step" : undefined} className={`flex h-9 w-9 items-center justify-center rounded-full font-bold ${step >= item ? "bg-[#d97745] text-white" : "bg-[#eaded5] text-[#8b7d74]"}`}>{item}</li>)}
          </ol>}
        </header>

        {error && <p role="alert" className="mb-5 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-red-900">{error}</p>}

        {step === 1 && <section className="rounded-3xl border border-[#eaded5] bg-white p-6 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#d97745]">Step 1 · The essentials</p>
          <h1 className="mt-2 text-3xl font-bold">Who is this moment for?</h1>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="occasion" className="mb-2 block font-semibold">Occasion <span aria-hidden="true">*</span></label><select id="occasion" value={occasion} onChange={(event) => changeOccasion(event.target.value)} required className="w-full rounded-xl border border-[#d9c9bf] bg-white px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">{occasions.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div><label htmlFor="recipient" className="mb-2 block font-semibold">Recipient name <span aria-hidden="true">*</span></label><input id="recipient" required maxLength={100} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Their name" className="w-full rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /></div>
            {isBirthdayOccasion && <fieldset className="sm:col-span-2 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4">
              <legend className="px-2 font-semibold">Recipient birthday <span className="font-normal text-[#7c6d65]">(optional)</span></legend>
              <p className="text-sm text-[#7c6d65]">Add a day and month for the poster date. No birth year is collected.</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="recipient-birthday-day" className="mb-2 block text-sm font-medium">Day</label>
                  <select id="recipient-birthday-day" value={recipientBirthdayDay} onChange={(event) => setRecipientBirthdayDay(event.target.value)} className="w-full rounded-xl border border-[#d9c9bf] bg-white px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">
                    <option value="">Select a day</option>
                    {Array.from({ length: getMaximumBirthdayDay(birthdayMonthValue) }, (_, index) => index + 1).map((day) => <option key={day} value={day}>{String(day).padStart(2, "0")}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="recipient-birthday-month" className="mb-2 block text-sm font-medium">Month</label>
                  <select id="recipient-birthday-month" value={recipientBirthdayMonth} onChange={(event) => changeBirthdayMonth(event.target.value)} className="w-full rounded-xl border border-[#d9c9bf] bg-white px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">
                    <option value="">Select a month</option>
                    {birthdayMonths.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
                  </select>
                </div>
              </div>
            </fieldset>}
            <div className="sm:col-span-2"><label htmlFor="sender" className="mb-2 block font-semibold">Your name <span className="font-normal text-[#7c6d65]">(optional)</span></label><input id="sender" maxLength={100} value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="Who is sending this?" className="w-full rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /></div>
            <div className="sm:col-span-2"><label htmlFor="message" className="mb-2 block font-semibold">Your message <span aria-hidden="true">*</span></label><textarea id="message" required minLength={1} maxLength={5000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write something personal…" className="w-full resize-y rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /><p className="mt-1 text-right text-xs text-[#7c6d65]">{message.length}/5000</p></div>
          </div>
          <button type="button" onClick={continueFromDetails} className="mt-7 w-full rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white hover:bg-[#c76636] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#d97745]">Continue</button>
        </section>}

        {step === 2 && <section className="rounded-3xl border border-[#eaded5] bg-white p-6 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#d97745]">Step 2 · Make it yours</p>
          <h1 className="mt-2 text-3xl font-bold">Photos and a theme</h1>
          <p className="mt-2 text-[#7c6d65]">Both are optional. Photos must be JPEG, PNG, or WebP and 5 MB or smaller (up to 10 photos). PNG transparency is preserved.</p>
          <label htmlFor="photos" className="mt-6 block cursor-pointer rounded-2xl border-2 border-dashed border-[#dfcfc5] bg-[#fffaf5] px-6 py-8 text-center font-semibold hover:border-[#d97745]">Choose photos<input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotoUpload} className="sr-only" /></label>
          {memories.length > 0 && <div className="mt-5 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4">
            <p className="font-semibold text-[#4b302d]">Build the moving photo filmstrip</p>
            <p className="mt-1 text-sm leading-6 text-[#6f5b54]">Choose which photos should travel along the two continuous diagonal filmstrips on the opening screen and personal-note screen. For privacy, select only photos without identifiable faces. Momento does not automatically detect faces.</p>
            <p className="mt-2 text-xs font-semibold text-[#7c3e2e]" aria-live="polite">{memories.filter((memory) => memory.useInFilmstrip).length} of {memories.length} photos selected for the filmstrip</p>
          </div>}
          {memories.length > 0 && <div className="mt-5 space-y-4">{memories.map((memory, index) => <div key={memory.id} className="flex flex-col gap-4 rounded-2xl border border-[#eaded5] p-4 sm:flex-row">
            <div className="flex shrink-0 gap-3">
              <figure>
                <div className="photo-transparency-preview h-28 w-28 overflow-hidden rounded-xl border border-[#dfcfc5]">
                  <img src={memory.preview} alt={`Original photo ${index + 1}`} decoding="async" className="h-full w-full object-contain" />
                </div>
                <figcaption className="mt-1 text-center text-xs text-[#7c6d65]">Original</figcaption>
              </figure>
              {memory.cutoutPreview && <figure>
                <div className="photo-transparency-preview h-28 w-28 overflow-hidden rounded-xl border border-[#d97745]">
                  <img src={memory.cutoutPreview} alt={`Background-removed photo ${index + 1}`} decoding="async" className="h-full w-full object-contain" />
                </div>
                <figcaption className="mt-1 text-center text-xs text-[#7c6d65]">Transparent cutout</figcaption>
              </figure>}
            </div>
            <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><strong>Photo {index + 1}</strong><button type="button" disabled={processingMemoryId === memory.id} onClick={() => removeMemory(memory.id)} className="rounded px-2 py-1 text-sm font-semibold text-red-700 underline disabled:cursor-wait disabled:opacity-50 focus-visible:outline focus-visible:outline-2">Remove</button></div>
              <label htmlFor={`caption-${memory.id}`} className="mt-3 block text-sm font-medium">Caption (optional)</label><input id={`caption-${memory.id}`} maxLength={300} value={memory.caption} onChange={(event) => updateCaption(memory.id, event.target.value)} placeholder="Add a caption" className="mt-1 w-full rounded-lg border border-[#d9c9bf] px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" />
              <fieldset className="mt-3 grid gap-2 rounded-xl border border-[#eaded5] p-3 text-sm">
                <legend className="px-1 font-semibold">Photo role</legend>
                <label className="inline-flex items-center gap-2"><input type="radio" name="greeting-photo" checked={(backgroundMemoryId || memories[0]?.id) === memory.id} onChange={() => setBackgroundMemoryId(memory.id)} className="accent-[#d97745]" /> Greeting background</label>
                <label className="inline-flex items-center gap-2"><input type="radio" name="poster-background-photo" checked={(posterBackgroundMemoryId || backgroundMemoryId || memories[0]?.id) === memory.id} onChange={() => setPosterBackgroundMemoryId(memory.id)} className="accent-[#d97745]" /> Faded poster background</label>
                <label className="inline-flex items-center gap-2"><input type="radio" name="foreground-photo" checked={(foregroundMemoryId || posterBackgroundMemoryId || backgroundMemoryId || memories[0]?.id) === memory.id} onChange={() => setForegroundMemoryId(memory.id)} className="accent-[#d97745]" /> Main poster subject (foreground)</label>
                <label className="inline-flex items-start gap-2"><input type="checkbox" checked={memory.useInFilmstrip} onChange={(event) => setMemories((current) => current.map((item) => item.id === memory.id ? { ...item, useInFilmstrip: event.target.checked } : item))} className="mt-1 accent-[#d97745]" /><span><strong>Include this photo in the diagonal filmstrip</strong><br /><span className="text-[#7c6d65]">Choose this only if the photo contains no identifiable faces.</span></span></label>
              </fieldset>
              {!memory.cutoutFile ? (
                <div className="mt-4 rounded-xl border border-[#eaded5] bg-[#fffaf5] p-3">
                  <p className="text-sm leading-6 text-[#594a42]">To get the overlapping portrait effect from your reference poster, use a full-body photo as the main subject. It needs a transparent background so the person can sit naturally in front of the faded background photo. Upload a transparent PNG, or use the AI cutout below after giving consent (a server-side Leonardo API key is required).</p>
                  <label htmlFor={`remove-bg-consent-${memory.id}`} className="mt-3 flex items-start gap-2 text-sm">
                    <input
                      id={`remove-bg-consent-${memory.id}`}
                      type="checkbox"
                      checked={memory.allowBackgroundRemoval}
                      disabled={processingMemoryId === memory.id}
                      onChange={(event) => setMemories((current) => current.map((item) => item.id === memory.id
                        ? { ...item, allowBackgroundRemoval: event.target.checked }
                        : item))}
                      className="mt-1 accent-[#d97745]"
                    />
                    <span>I agree to send this photo to Leonardo AI to remove its background.</span>
                  </label>
                  <p className="mt-2 text-xs text-[#7c6d65]">
                    <a href="https://docs.leonardo.ai/docs/remove-bg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Review Leonardo’s Remove BG API details</a>. The original stays unchanged.
                  </p>
                  <button
                    type="button"
                    disabled={!memory.allowBackgroundRemoval || processingMemoryId !== null}
                    onClick={() => void removeBackground(memory.id)}
                    className="mt-3 rounded-full border border-[#b77658] px-4 py-2 text-sm font-semibold text-[#7c3e2e] hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]"
                  >
                    {processingMemoryId === memory.id ? "Removing background…" : "Remove background with AI"}
                  </button>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3">
                  <p className="text-sm text-green-900">Compare the original and transparent cutout above. The cutout is used for the poster foreground.</p>
                  <button type="button" onClick={() => undoBackgroundRemoval(memory.id)} className="mt-2 rounded-full border border-green-800 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-white focus-visible:outline focus-visible:outline-2">Undo background removal</button>
                </div>
              )}
              {backgroundRemovalFeedback?.memoryId === memory.id && (
                <p role={backgroundRemovalFeedback.kind === "error" ? "alert" : "status"} className={`mt-2 text-sm ${backgroundRemovalFeedback.kind === "error" ? "text-red-800" : "text-green-800"}`}>
                  {backgroundRemovalFeedback.message}
                </p>
              )}
            </div>
          </div>)}</div>}
          <fieldset className="mt-6 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4 sm:p-5">
            <legend className="px-2 font-semibold">Poster lettering and details</legend>
            <p className="text-sm text-[#7c6d65]">This short poster copy is separate from the personal note in stage three. All wording is editable.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="poster-top-heading" className="block text-sm font-medium">Decorative top heading</label>
                <input id="poster-top-heading" maxLength={100} value={posterTopHeading} onChange={(event) => setPosterTopHeading(event.target.value)} className="mt-1 w-full rounded-lg border border-[#d9c9bf] bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" />
              </div>
              <div>
                <label htmlFor="poster-date-badge" className="block text-sm font-medium">Date text override (optional)</label>
                <input id="poster-date-badge" maxLength={30} value={posterDateBadge} onChange={(event) => setPosterDateBadge(event.target.value)} placeholder={birthdayDateBadge || "e.g. 08 FEB"} className="mt-1 w-full rounded-lg border border-[#d9c9bf] bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" />
                <p className="mt-1 text-xs text-[#7c6d65]">Leave blank to use the birthday above.</p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="poster-supporting-message" className="block text-sm font-medium">Short supporting message</label>
                <textarea id="poster-supporting-message" maxLength={300} rows={2} value={posterSupportingMessage} onChange={(event) => setPosterSupportingMessage(event.target.value)} className="mt-1 w-full resize-y rounded-lg border border-[#d9c9bf] bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" />
              </div>
              <label className="inline-flex items-start gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={posterShowDateBadge} onChange={(event) => setPosterShowDateBadge(event.target.checked)} className="mt-1 accent-[#d97745]" />
                <span>Show the date decoration when date text is available.</span>
              </label>
            </div>
          </fieldset>
          <fieldset className="mt-6 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4 sm:p-5">
            <legend className="px-2 font-semibold">Celebration intensity</legend>
            <p className="text-sm text-[#7c6d65]">Choose how lively the reveal should feel. Motion preferences are always respected.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {celebrationIntensityOptions.map((option) => (
                <label key={option.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${posterCelebrationIntensity === option.value ? "border-[#d97745] bg-white ring-2 ring-[#d97745]/20" : "border-[#eaded5] bg-white/70"}`}>
                  <input type="radio" name="celebration-intensity" value={option.value} checked={posterCelebrationIntensity === option.value} onChange={() => setPosterCelebrationIntensity(option.value)} className="mt-1 accent-[#d97745]" />
                  <span><span className="block font-semibold">{option.label}</span><span className="mt-1 block text-sm text-[#7c6d65]">{option.description}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          {memories.length > 0 && <fieldset className="mt-6 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4 sm:p-5">
            <legend className="px-2 font-semibold">Choose a poster composition</legend>
            <p className="text-sm text-[#7c6d65]">Choose the arrangement first. You can fine-tune every position below. The same arrangement is saved for the recipient.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {([
                { value: "classic", title: "Classic poster", description: "Portrait left, greeting at the lower right." },
                { value: "mirror", title: "Mirrored poster", description: "Portrait right, greeting at the lower left." },
                { value: "photo-led", title: "Portrait-led", description: "A larger portrait with a softer backdrop." },
              ] as const).map((option) => {
                const mirror = option.value === "mirror";
                const foregroundSource = selectedForegroundPhoto?.cutoutPreview || selectedForegroundPhoto?.preview;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={posterComposition === option.value}
                    onClick={() => applyPosterComposition(option.value)}
                    className={`rounded-2xl border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d97745] ${posterComposition === option.value ? "border-[#d97745] bg-white ring-2 ring-[#d97745]/20 shadow-md" : "border-[#eaded5] bg-white/60 hover:bg-white"}`}
                  >
                    <span className="relative mx-auto block aspect-[4/5] w-full max-w-[150px] overflow-hidden rounded-xl bg-gradient-to-br from-[#f7e5dc] via-[#ecd1cf] to-[#f3e6d1] shadow-inner">
                      {selectedPosterBackgroundPhoto?.preview && (
                        <img
                          src={selectedPosterBackgroundPhoto.preview}
                          alt=""
                          draggable={false}
                          className="absolute inset-0 h-full w-full object-cover"
                          style={{ opacity: option.value === "photo-led" ? 0.38 : 0.58, objectPosition: "center 35%" }}
                        />
                      )}
                      <span className={`absolute inset-0 ${option.value === "photo-led" ? "bg-gradient-to-t from-[#f5e6dc]/95 via-[#f5e6dc]/15 to-white/5" : "bg-gradient-to-t from-[#f5e6dc]/95 via-[#f5e6dc]/10 to-white/10"}`} />
                      {foregroundSource && (
                        <img
                          src={foregroundSource}
                          alt=""
                          draggable={false}
                          className={`absolute bottom-0 z-10 h-[91%] object-contain object-bottom ${option.value === "photo-led" ? "w-[78%]" : "w-[66%]"} ${mirror ? "right-[-4%]" : "left-[-4%]"}`}
                          style={{
                            maskImage: mirror
                              ? "linear-gradient(90deg, transparent 0%, black 34%, black 100%)"
                              : "linear-gradient(90deg, black 0%, black 66%, transparent 100%)",
                            WebkitMaskImage: mirror
                              ? "linear-gradient(90deg, transparent 0%, black 34%, black 100%)"
                              : "linear-gradient(90deg, black 0%, black 66%, transparent 100%)",
                          }}
                        />
                      )}
                      <span className={`absolute bottom-[8%] z-20 w-[55%] ${mirror ? "left-[5%] text-left" : "right-[5%] text-left"}`}>
                        <span className="block text-[6px] font-semibold uppercase tracking-[.22em] text-[#7b3944]">{occasion}</span>
                        <span className="mt-1 block text-[clamp(12px,2.4vw,19px)] font-black leading-[.88] tracking-[-.06em] text-[#681d2a]">
                          {occasion.trim().toLowerCase() === "birthday" ? <>Happy<br />Birthday</> : occasion}
                        </span>
                        <span className="mt-1 block break-words font-serif text-[clamp(10px,1.8vw,15px)] italic leading-none text-[#7b3944]">{recipientName.trim() || "Their name"}</span>
                      </span>
                    </span>
                    <span className="mt-3 block font-semibold">{option.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[#7c6d65]">{option.description}</span>
                  </button>
                );
              })}
            </div>
            {posterComposition === "custom" && <p className="mt-3 text-sm font-medium text-[#9a4d2c]">Custom arrangement — your manual adjustments are active.</p>}
          </fieldset>}
          {memories.length > 0 && <fieldset className="mt-6 rounded-2xl border border-[#eaded5] bg-[#fffaf5] p-4 sm:p-5">
            <legend className="px-2 font-semibold">Poster photo placement</legend>
            <p className="text-sm text-[#7c6d65]">Fine-tune the faded portrait and foreground photo. Changes appear in your preview.</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="font-semibold">Faded portrait crop</h3>
                <label htmlFor="poster-background-x" className="mt-3 flex justify-between gap-3 text-sm"><span>Horizontal crop</span><span>{posterBackgroundX}%</span></label>
                <input id="poster-background-x" type="range" min="0" max="100" value={posterBackgroundX} onChange={(event) => { setPosterComposition("custom"); setPosterBackgroundX(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-background-y" className="mt-3 flex justify-between gap-3 text-sm"><span>Vertical crop</span><span>{posterBackgroundY}%</span></label>
                <input id="poster-background-y" type="range" min="0" max="100" value={posterBackgroundY} onChange={(event) => { setPosterComposition("custom"); setPosterBackgroundY(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-background-opacity" className="mt-3 flex justify-between gap-3 text-sm"><span>Portrait opacity</span><span>{posterBackgroundOpacity}%</span></label>
                <input id="poster-background-opacity" type="range" min="25" max="75" value={posterBackgroundOpacity} onChange={(event) => { setPosterComposition("custom"); setPosterBackgroundOpacity(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
              </div>
              <div>
                <h3 className="font-semibold">Foreground portrait</h3>
                <label htmlFor="poster-foreground-x" className="mt-3 flex justify-between gap-3 text-sm"><span>Horizontal position</span><span>{posterForegroundX}%</span></label>
                <input id="poster-foreground-x" type="range" min="0" max="42" value={posterForegroundX} onChange={(event) => { setPosterComposition("custom"); setPosterForegroundX(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-foreground-y" className="mt-3 flex justify-between gap-3 text-sm"><span>Vertical position</span><span>{posterForegroundY}%</span></label>
                <input id="poster-foreground-y" type="range" min="0" max="18" value={posterForegroundY} onChange={(event) => { setPosterComposition("custom"); setPosterForegroundY(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-foreground-scale" className="mt-3 flex justify-between gap-3 text-sm"><span>Photo size</span><span>{posterForegroundScale}%</span></label>
                <input id="poster-foreground-scale" type="range" min="80" max="120" value={posterForegroundScale} onChange={(event) => { setPosterComposition("custom"); setPosterForegroundScale(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-foreground-fit" className="mt-3 block text-sm">Cropping</label>
                <select id="poster-foreground-fit" value={posterForegroundFit} onChange={(event) => { setPosterComposition("custom"); setPosterForegroundFit(event.target.value === "cover" ? "cover" : "contain"); }} className="mt-1 w-full rounded-lg border border-[#d9c9bf] bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">
                  <option value="contain">Show full photo</option>
                  <option value="cover">Fill frame (crop edges)</option>
                </select>
                <label htmlFor="poster-layer-order" className="mt-3 block text-sm">Photo layer order</label>
                <select id="poster-layer-order" value={posterForegroundOnTop ? "foreground" : "background"} onChange={(event) => { setPosterComposition("custom"); setPosterForegroundOnTop(event.target.value === "foreground"); }} className="mt-1 w-full rounded-lg border border-[#d9c9bf] bg-white px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">
                  <option value="foreground">Foreground in front</option>
                  <option value="background">Faded portrait in front</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <h3 className="font-semibold">Text placement</h3>
                <label htmlFor="poster-text-x" className="mt-3 flex justify-between gap-3 text-sm"><span>Horizontal position</span><span>{posterTextPositionX}%</span></label>
                <input id="poster-text-x" type="range" min="5" max="58" value={posterTextPositionX} onChange={(event) => { setPosterComposition("custom"); setPosterTextPositionX(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
                <label htmlFor="poster-text-y" className="mt-3 flex justify-between gap-3 text-sm"><span>Distance from bottom</span><span>{posterTextPositionY}%</span></label>
                <input id="poster-text-y" type="range" min="3" max="32" value={posterTextPositionY} onChange={(event) => { setPosterComposition("custom"); setPosterTextPositionY(Number(event.target.value)); }} className="mt-1 w-full accent-[#d97745]" />
              </div>
            </div>
          </fieldset>}
          <h2 className="mt-8 text-lg font-bold">Choose a theme</h2><p className="mt-1 text-sm text-[#7c6d65]">The same colors appear in the recipient’s surprise.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">{themes.map((item) => <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${themeId === item.id ? "border-[#d97745] ring-2 ring-[#d97745]/20" : "border-[#eaded5]"}`}><input type="radio" name="theme" value={item.id} checked={themeId === item.id} onChange={() => setThemeId(item.id)} className="accent-[#d97745]" /><span className={`h-10 flex-1 rounded-lg bg-gradient-to-r ${item.className}`} /><span className="font-semibold">{item.name}</span></label>)}</div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><button type="button" disabled={processingMemoryId !== null} onClick={() => setStep(1)} className="flex-1 rounded-full border border-[#d9c9bf] px-6 py-4 font-semibold hover:bg-[#fffaf5] disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2">Back</button><button type="button" disabled={processingMemoryId !== null} onClick={() => { setPreviewOpened(false); setStep(3); }} className="flex-1 rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white hover:bg-[#c76636] disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2">Preview surprise</button></div>
        </section>}

        {step === 3 && <section>
          <div className="mb-5 text-center"><p className="text-sm font-semibold uppercase tracking-widest text-[#d97745]">Step 3 · Preview</p><h1 className="mx-auto mt-2 max-w-3xl break-words text-3xl font-bold">Your {occasion.toLowerCase()} surprise for {recipientName.trim()}</h1><p className="mt-2 text-[#7c6d65]">Preview both the greeting and the revealed message.</p></div>
          {memories.length > 0 && !memories.some((memory) => memory.useInFilmstrip) && (
            <p role="status" className="mb-4 rounded-xl border border-[#eaded5] bg-[#fffaf5] px-4 py-3 text-sm leading-6 text-[#6f5149]">
              Your photos are uploaded, but none are selected for the moving filmstrip yet. Return to Step 2 and include at least one photo without identifiable faces to show the diagonal filmstrip on the opening and note screens.
            </p>
          )}
          {!previewOpened ? (
            <RecipientCover
              occasion={occasion}
              recipientName={recipientName.trim() || "there"}
              backgroundImageUrl={selectedPhoto?.preview || null}
              foregroundImageUrl={selectedForegroundPhoto?.cutoutPreview || selectedForegroundPhoto?.preview || null}
              foregroundIsCutout={posterForegroundIsCutout}
              foregroundPositionX={posterForegroundX}
              foregroundPositionY={posterForegroundY}
              foregroundScale={posterForegroundScale}
              foregroundFit={posterForegroundFit}
              celebrationIntensity={posterCelebrationIntensity}
              photos={memories.map((memory) => ({ id: memory.id, image_url: memory.preview, caption: memory.caption, use_in_filmstrip: memory.useInFilmstrip }))}
              onOpen={openPreviewReveal}
            />
          ) : <div className="relative isolate overflow-hidden rounded-[2rem]">
            <SurpriseReveal
              occasion={occasion}
              recipientName={recipientName.trim() || "there"}
              senderName={senderName}
              message={message}
              theme={themeId}
              imageUrl={selectedPosterBackgroundPhoto?.preview || selectedPhoto?.preview || null}
              foregroundImageUrl={selectedForegroundPhoto?.cutoutPreview || selectedForegroundPhoto?.preview || null}
              posterForegroundIsCutout={posterForegroundIsCutout}
              posterTopHeading={posterTopHeading}
              posterSupportingMessage={posterSupportingMessage}
              posterDateBadge={posterShowDateBadge ? effectivePosterDateBadge : ""}
              celebrationIntensity={posterCelebrationIntensity}
              posterBackgroundPositionX={posterBackgroundX}
              posterBackgroundPositionY={posterBackgroundY}
              posterBackgroundOpacity={posterBackgroundOpacity}
              posterForegroundPositionX={posterForegroundX}
              posterForegroundPositionY={posterForegroundY}
              posterForegroundScale={posterForegroundScale}
              posterForegroundFit={posterForegroundFit}
              posterForegroundOnTop={posterForegroundOnTop}
              posterTextPositionX={posterTextPositionX}
              posterTextPositionY={posterTextPositionY}
              posterEditorMode={previewStage === 2}
              onForegroundPositionChange={(x, y) => { setPosterComposition("custom"); setPosterForegroundX(x); setPosterForegroundY(y); }}
              onTextPositionChange={(x, y) => { setPosterComposition("custom"); setPosterTextPositionX(x); setPosterTextPositionY(y); }}
              imageAlt={`Photo selected for ${recipientName.trim() || "the recipient"}`}
              memories={memories.map((memory) => ({ id: memory.id, image_url: memory.preview, caption: memory.caption, use_in_filmstrip: memory.useInFilmstrip }))}
              stage={previewStage}
              onStageChange={setPreviewStage}
              onShowGreeting={() => { setPreviewOpened(false); setPreviewStage(2); }}
            />
          </div>}
          {selectedForegroundPhoto && !posterForegroundIsCutout && (
            <p className="mt-3 rounded-xl border border-[#eaded5] bg-white/75 px-4 py-3 text-sm leading-6 text-[#6f5149]">
              For the exact overlapping portrait effect in your reference poster, the foreground photo needs a transparent background. In Step 2, use “Remove background with AI” (with your consent and a configured Leonardo API key), or upload a transparent PNG. Until then, Momento blends the original photo into the layout rather than pretending it is a cutout.
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" disabled={saving} onClick={() => setStep(2)} className="rounded-full border border-[#d9c9bf] px-6 py-4 font-semibold disabled:opacity-60">Edit photos/theme</button><button type="button" disabled={saving} onClick={() => void createSurprise()} className="flex-1 rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white disabled:cursor-wait disabled:opacity-70">{saving ? "Saving your surprise…" : "Create my surprise"}</button></div>
          <p className="mt-4 text-center text-sm text-[#7c6d65]">Your photos and theme are optional. Your message and recipient name are required.</p>
        </section>}

        {step === 4 && <section className="rounded-3xl border border-[#eaded5] bg-white p-6 text-center shadow-sm sm:p-10"><div aria-hidden="true" className="text-5xl">✨</div><h1 className="mt-4 text-3xl font-bold">Your {occasion.toLowerCase()} surprise is ready</h1><p className="mt-3 text-[#6f625b]">Share this private link with {recipientName.trim() || "your recipient"}. Anyone with the link can view the surprise.</p><label htmlFor="share-link" className="sr-only">Your surprise link</label><input id="share-link" readOnly value={shareLink} onFocus={(event) => event.currentTarget.select()} className="mt-6 w-full rounded-xl border border-[#d9c9bf] bg-[#fffaf5] px-4 py-3 text-sm" /><button type="button" onClick={() => void copyShareLink()} className="mt-4 rounded-full bg-[#d97745] px-7 py-3 font-semibold text-white hover:bg-[#c76636] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2">Copy link</button>{notice && <p role="status" className="mt-3 font-medium text-green-800">{notice}</p>}<p className="mt-6"><Link href={`/surprise/${shareLink.split("/").pop()}`} className="font-semibold text-[#a94f2d] underline underline-offset-4">Open the recipient preview</Link></p></section>}
      </div>
    </main>
  );
}
