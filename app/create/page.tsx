"use client";

/* eslint-disable @next/next/no-img-element -- Local blob previews and arbitrary Supabase image URLs cannot use Next's static remote image configuration. */

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type MemoryDraft = { id: string; file: File; preview: string; caption: string };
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
const celebrationEmojis = ["🎂", "🎉", "🍰", "🥳"];
const previewDecorations = Array.from({ length: 24 }, (_, index) => ({
  emoji: celebrationEmojis[index % celebrationEmojis.length],
  left: `${(index * 41 + 5) % 92}%`,
  delay: `${(index % 7) * 0.2}s`,
  duration: `${8.5 + (index % 4) * 0.1}s`,
}));

export default function CreatePage() {
  const [step, setStep] = useState(1);
  const [occasion, setOccasion] = useState("Birthday");
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [memories, setMemories] = useState<MemoryDraft[]>([]);
  const [backgroundMemoryId, setBackgroundMemoryId] = useState("");
  const [themeId, setThemeId] = useState("rose");
  const [previewOpened, setPreviewOpened] = useState(false);
  const [previewCelebrating, setPreviewCelebrating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const objectUrls = useRef(new Set<string>());
  const selectedTheme = themes.find((item) => item.id === themeId) || themes[0];
  const selectedPhoto = memories.find((item) => item.id === backgroundMemoryId) || memories[0] || null;

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrls.current.clear();
  }, []);

  useEffect(() => {
    if (!previewCelebrating) return;
    const timer = window.setTimeout(() => setPreviewCelebrating(false), 10_000);
    return () => window.clearTimeout(timer);
  }, [previewCelebrating]);

  function openPreviewReveal() {
    setPreviewOpened(true);
    if (occasion.toLowerCase() === "birthday" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPreviewCelebrating(true);
    }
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
      accepted.push({ id: crypto.randomUUID(), file, preview, caption: "" });
    }
    if (accepted.length) setMemories((current) => [...current, ...accepted]);
    event.target.value = "";
  }

  function removeMemory(id: string) {
    const removed = memories.find((item) => item.id === id);
    if (removed) {
      URL.revokeObjectURL(removed.preview);
      objectUrls.current.delete(removed.preview);
    }
    setMemories((current) => current.filter((item) => item.id !== id));
    if (backgroundMemoryId === id) setBackgroundMemoryId("");
  }

  async function createSurprise() {
    if (saving) return;
    setError("");
    if (!occasion || !recipientName.trim() || !message.trim()) {
      setError("Add an occasion, recipient name, and message before creating the surprise.");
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

      const { error: saveError } = await supabase.from("surprises").insert({
        id: surpriseId,
        occasion,
        recipient_name: recipientName.trim() || null,
        sender_name: senderName.trim() || null,
        message: message.trim(),
        music_url: null,
        theme: themeId,
        background_image_url: selectedPhoto ? uploaded.get(selectedPhoto.id) || null : null,
      });
      if (saveError) throw new Error(`Could not save the surprise: ${saveError.message}`);
      surpriseInserted = true;

      if (memories.length) {
        const rows = memories.map((memory) => ({
          surprise_id: surpriseId,
          image_url: uploaded.get(memory.id),
          caption: memory.caption.trim() || null,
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
            <div><label htmlFor="occasion" className="mb-2 block font-semibold">Occasion <span aria-hidden="true">*</span></label><select id="occasion" value={occasion} onChange={(event) => setOccasion(event.target.value)} required className="w-full rounded-xl border border-[#d9c9bf] bg-white px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]">{occasions.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div><label htmlFor="recipient" className="mb-2 block font-semibold">Recipient name <span aria-hidden="true">*</span></label><input id="recipient" required maxLength={100} value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Their name" className="w-full rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /></div>
            <div className="sm:col-span-2"><label htmlFor="sender" className="mb-2 block font-semibold">Your name <span className="font-normal text-[#7c6d65]">(optional)</span></label><input id="sender" maxLength={100} value={senderName} onChange={(event) => setSenderName(event.target.value)} placeholder="Who is sending this?" className="w-full rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /></div>
            <div className="sm:col-span-2"><label htmlFor="message" className="mb-2 block font-semibold">Your message <span aria-hidden="true">*</span></label><textarea id="message" required minLength={1} maxLength={5000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write something personal…" className="w-full resize-y rounded-xl border border-[#d9c9bf] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" /><p className="mt-1 text-right text-xs text-[#7c6d65]">{message.length}/5000</p></div>
          </div>
          <button type="button" onClick={() => { if (!recipientName.trim() || !message.trim()) { setError("Please add the recipient’s name and your message to continue."); return; } setError(""); setStep(2); }} className="mt-7 w-full rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white hover:bg-[#c76636] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#d97745]">Continue</button>
        </section>}

        {step === 2 && <section className="rounded-3xl border border-[#eaded5] bg-white p-6 shadow-sm sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#d97745]">Step 2 · Make it yours</p>
          <h1 className="mt-2 text-3xl font-bold">Photos and a theme</h1>
          <p className="mt-2 text-[#7c6d65]">Both are optional. Photos must be JPEG, PNG, or WebP and 5 MB or smaller (up to 10 photos).</p>
          <label htmlFor="photos" className="mt-6 block cursor-pointer rounded-2xl border-2 border-dashed border-[#dfcfc5] bg-[#fffaf5] px-6 py-8 text-center font-semibold hover:border-[#d97745]">Choose photos<input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotoUpload} className="sr-only" /></label>
          {memories.length > 0 && <div className="mt-5 space-y-4">{memories.map((memory, index) => <div key={memory.id} className="flex flex-col gap-4 rounded-2xl border border-[#eaded5] p-4 sm:flex-row">
            {/* Local object URL preview; remote image optimization is not applicable. */}
            <img src={memory.preview} alt={`Selected photo ${index + 1}`} className="h-28 w-28 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><strong>Photo {index + 1}</strong><button type="button" onClick={() => removeMemory(memory.id)} className="rounded px-2 py-1 text-sm font-semibold text-red-700 underline focus-visible:outline focus-visible:outline-2">Remove</button></div>
              <label htmlFor={`caption-${memory.id}`} className="mt-3 block text-sm font-medium">Caption (optional)</label><input id={`caption-${memory.id}`} maxLength={300} value={memory.caption} onChange={(event) => updateCaption(memory.id, event.target.value)} placeholder="Add a caption" className="mt-1 w-full rounded-lg border border-[#d9c9bf] px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d97745]" />
              <label className="mt-3 inline-flex items-center gap-2 text-sm"><input type="radio" name="background-photo" checked={(backgroundMemoryId || memories[0]?.id) === memory.id} onChange={() => setBackgroundMemoryId(memory.id)} className="accent-[#d97745]" /> Use as greeting photo</label>
            </div>
          </div>)}</div>}
          <h2 className="mt-8 text-lg font-bold">Choose a theme</h2><p className="mt-1 text-sm text-[#7c6d65]">The same colors appear in the recipient’s surprise.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">{themes.map((item) => <label key={item.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${themeId === item.id ? "border-[#d97745] ring-2 ring-[#d97745]/20" : "border-[#eaded5]"}`}><input type="radio" name="theme" value={item.id} checked={themeId === item.id} onChange={() => setThemeId(item.id)} className="accent-[#d97745]" /><span className={`h-10 flex-1 rounded-lg bg-gradient-to-r ${item.className}`} /><span className="font-semibold">{item.name}</span></label>)}</div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setStep(1)} className="flex-1 rounded-full border border-[#d9c9bf] px-6 py-4 font-semibold hover:bg-[#fffaf5] focus-visible:outline focus-visible:outline-2">Back</button><button type="button" onClick={() => { setPreviewOpened(false); setStep(3); }} className="flex-1 rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white hover:bg-[#c76636] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2">Preview surprise</button></div>
        </section>}

        {step === 3 && <section>
          <div className="mb-5 text-center"><p className="text-sm font-semibold uppercase tracking-widest text-[#d97745]">Step 3 · Preview</p><h1 className="mt-2 text-3xl font-bold">Your {occasion.toLowerCase()} surprise for {recipientName.trim()}</h1><p className="mt-2 text-[#7c6d65]">Preview both the greeting and the revealed message.</p></div>
          <div className={`relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br ${selectedTheme.className} text-white shadow-xl`}>
            {previewCelebrating && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
              {previewDecorations.map((item, index) => <span key={index} className="moment-fall absolute -top-16 select-none text-3xl sm:text-5xl" style={{ left: item.left, animationDelay: item.delay, animationDuration: item.duration }}>{item.emoji}</span>)}
            </div>}
            {selectedPhoto && <img src={selectedPhoto.preview} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />}
            <div className="absolute inset-0 -z-10 bg-black/55" />
            <div className="flex min-h-[420px] flex-col items-center justify-center px-5 py-12 text-center sm:min-h-[520px] sm:px-12">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/75">{occasion}</p>
              {!previewOpened ? <><h2 className="mt-5 text-4xl font-bold leading-tight sm:text-6xl">{occasion.toLowerCase() === "birthday" ? `Hello, ${recipientName.trim()}. It’s your birthday!` : `Hello, ${recipientName.trim()}. We have a ${occasion.toLowerCase()} surprise for you!`}</h2><button type="button" onClick={openPreviewReveal} className="mt-8 rounded-full bg-white px-7 py-4 font-semibold text-stone-900 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2">Click to see your surprise</button></> : <><div className={`grid w-full max-w-4xl items-center gap-6 sm:gap-8 ${selectedPhoto ? "sm:grid-cols-[1.1fr_0.9fr]" : "grid-cols-1"}`}><div className={`relative z-10 rounded-3xl border border-white/20 bg-black/65 p-5 shadow-2xl backdrop-blur-sm sm:p-7 ${selectedPhoto ? "sm:-mr-10 sm:pr-12" : ""}`}><p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/75">{occasion}</p><h2 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">{occasion.toLowerCase() === "birthday" ? `Happy birthday, ${recipientName.trim()}!` : `A special ${occasion.toLowerCase()} surprise for ${recipientName.trim()}`}</h2></div>{selectedPhoto && <img src={selectedPhoto.preview} alt="Photo selected for the greeting" className="relative z-20 mx-auto max-h-72 w-full rounded-2xl border border-white/40 bg-black/80 object-contain shadow-xl" />}</div><p className="mt-6 max-w-2xl whitespace-pre-wrap text-lg leading-8 text-white/95">{message.trim()}</p>{senderName.trim() && <p className="mt-4 text-white/80">With love, {senderName.trim()}</p>}<button type="button" onClick={() => setPreviewOpened(false)} className="mt-7 rounded-full border border-white/50 px-5 py-3 font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2">Show greeting again</button></>}
            </div>
          </div>
          {memories.length > 0 && <section className="mt-6 rounded-2xl bg-white p-5"><h2 className="font-bold">Memory photos</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{memories.map((memory, index) => <figure key={memory.id}><img src={memory.preview} alt={memory.caption || `Memory ${index + 1}`} className="aspect-square w-full rounded-xl object-cover" />{memory.caption && <figcaption className="mt-1 text-sm text-[#7c6d65]">{memory.caption}</figcaption>}</figure>)}</div></section>}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row"><button type="button" disabled={saving} onClick={() => setStep(2)} className="rounded-full border border-[#d9c9bf] px-6 py-4 font-semibold disabled:opacity-60">Edit photos/theme</button><button type="button" disabled={saving} onClick={() => void createSurprise()} className="flex-1 rounded-full bg-[#d97745] px-6 py-4 font-semibold text-white disabled:cursor-wait disabled:opacity-70">{saving ? "Saving your surprise…" : "Create my surprise"}</button></div>
          <p className="mt-4 text-center text-sm text-[#7c6d65]">Your photos and theme are optional. Your message and recipient name are required.</p>
        </section>}

        {step === 4 && <section className="rounded-3xl border border-[#eaded5] bg-white p-6 text-center shadow-sm sm:p-10"><div aria-hidden="true" className="text-5xl">✨</div><h1 className="mt-4 text-3xl font-bold">Your {occasion.toLowerCase()} surprise is ready</h1><p className="mt-3 text-[#6f625b]">Share this private link with {recipientName.trim() || "your recipient"}. Anyone with the link can view the surprise.</p><label htmlFor="share-link" className="sr-only">Your surprise link</label><input id="share-link" readOnly value={shareLink} onFocus={(event) => event.currentTarget.select()} className="mt-6 w-full rounded-xl border border-[#d9c9bf] bg-[#fffaf5] px-4 py-3 text-sm" /><button type="button" onClick={() => void copyShareLink()} className="mt-4 rounded-full bg-[#d97745] px-7 py-3 font-semibold text-white hover:bg-[#c76636] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2">Copy link</button>{notice && <p role="status" className="mt-3 font-medium text-green-800">{notice}</p>}<p className="mt-6"><Link href={`/surprise/${shareLink.split("/").pop()}`} className="font-semibold text-[#a94f2d] underline underline-offset-4">Open the recipient preview</Link></p></section>}
      </div>
    </main>
  );
}
