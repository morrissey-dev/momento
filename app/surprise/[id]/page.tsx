"use client";

/* eslint-disable @next/next/no-img-element -- User-selected public Supabase URLs are intentionally rendered directly without a remote image allowlist. */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Surprise = {
  id: string;
  occasion: string;
  recipient_name: string | null;
  sender_name: string | null;
  message: string | null;
  music_url: string | null;
  theme: string | null;
  background_image_url: string | null;
};

type Memory = { id: string; image_url: string; caption: string | null };
type SurprisePayload = { surprise: Surprise; memories: Memory[] };

const themes: Record<string, { background: string; accent: string }> = {
  rose: { background: "from-rose-950 via-rose-900 to-stone-950", accent: "text-rose-200" },
  sunset: { background: "from-orange-950 via-amber-900 to-rose-950", accent: "text-amber-200" },
  lavender: { background: "from-violet-950 via-purple-900 to-slate-950", accent: "text-violet-200" },
  midnight: { background: "from-slate-950 via-slate-900 to-indigo-950", accent: "text-sky-200" },
  golden: { background: "from-amber-950 via-yellow-900 to-stone-950", accent: "text-yellow-200" },
};

const celebrationEmojis = ["🎂", "🎉", "🍰", "🥳"];
const decorations = Array.from({ length: 24 }, (_, index) => ({
  emoji: celebrationEmojis[index % celebrationEmojis.length],
  left: `${(index * 41 + 5) % 92}%`,
  delay: `${(index % 7) * 0.2}s`,
  duration: `${8.5 + (index % 4) * 0.1}s`,
}));

function occasionLabel(occasion: string) {
  return occasion.trim() || "special occasion";
}

function safeMusicUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" &&
      (host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com") || host === "open.spotify.com")
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export default function SurprisePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [payload, setPayload] = useState<SurprisePayload | null>(null);
  const [opened, setOpened] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestNumber, setRequestNumber] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.resolve(supabase.rpc("get_public_surprise", { surprise_id: id })).then(({ data, error: loadError }) => {
      if (!active) return;
      if (loadError) {
        console.error("Surprise loading error:", loadError);
        setError("We couldn’t load this surprise right now. Please try again in a moment.");
        setLoading(false);
        return;
      }
      const result = data as SurprisePayload | null;
      if (!result?.surprise) {
        setError("This surprise could not be found. Check the link and try again.");
        setLoading(false);
        return;
      }
      setPayload({ surprise: result.surprise, memories: Array.isArray(result.memories) ? result.memories : [] });
      setLoading(false);
    }).catch((loadError: unknown) => {
      if (!active) return;
      console.error("Surprise loading error:", loadError);
      setError("We couldn’t load this surprise right now. Please try again in a moment.");
      setLoading(false);
    });
    return () => { active = false; };
  }, [id, requestNumber]);

  useEffect(() => {
    if (!celebrating) return;
    const timer = window.setTimeout(() => setCelebrating(false), 10_000);
    return () => window.clearTimeout(timer);
  }, [celebrating]);

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-950 px-6 text-white" aria-busy="true"><p role="status">Loading your surprise…</p></main>;
  }

  if (error || !payload) {
    return <main className="flex min-h-screen items-center justify-center bg-stone-950 px-6 text-center text-white"><section aria-labelledby="not-found-title"><h1 id="not-found-title" className="text-3xl font-semibold">Surprise unavailable</h1><p className="mt-3 text-white/75">{error || "This surprise may no longer exist."}</p><button type="button" onClick={() => { setLoading(true); setError(""); setRequestNumber((attempt) => attempt + 1); }} className="mt-6 rounded-full border border-white/40 px-6 py-3 font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Try again</button><p className="mt-5"><Link className="underline underline-offset-4" href="/">Back to Momento</Link></p></section></main>;
  }

  const { surprise, memories } = payload;
  const name = surprise.recipient_name?.trim() || "there";
  const occasion = occasionLabel(surprise.occasion);
  const isBirthday = occasion.toLowerCase() === "birthday";
  const theme = themes[surprise.theme || ""] || themes.rose;
  const image = surprise.background_image_url || memories[0]?.image_url || null;
  const musicUrl = safeMusicUrl(surprise.music_url);
  const greeting = isBirthday ? `Happy birthday, ${name}!` : `A special ${occasion.toLowerCase()} surprise for ${name}`;
  const backgroundMemory = memories.find((memory) => memory.image_url === image);

  function openSurprise() {
    if (opened) return;
    setOpened(true);
    if (isBirthday && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setCelebrating(true);
  }

  return (
      <main className={`relative min-h-screen overflow-x-hidden bg-gradient-to-br ${theme.background} text-white`}>
      {celebrating && <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        {decorations.map((item, index) => <span key={index} className="moment-fall absolute -top-16 select-none text-3xl sm:text-5xl" style={{ left: item.left, animationDelay: item.delay, animationDuration: item.duration }}>{item.emoji}</span>)}
      </div>}

      {!opened ? (
        <section className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-5 py-12 sm:px-8">
          {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />}
          <div className="absolute inset-0 bg-black/65" />
          <div className="relative z-10 w-full max-w-2xl rounded-[2rem] border border-white/20 bg-black/35 px-6 py-12 text-center shadow-2xl backdrop-blur-sm sm:px-12">
            <p className={`text-sm font-semibold uppercase tracking-[0.25em] ${theme.accent}`}>{occasion}</p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">{isBirthday ? `Hello, ${name}. It’s your birthday!` : `Hello, ${name}. We have a ${occasion.toLowerCase()} surprise for you!`}</h1>
            <p className="mt-5 text-lg text-white/85">Someone made a little moment just for you.</p>
            <button type="button" onClick={openSurprise} className="mt-9 rounded-full bg-white px-7 py-4 font-semibold text-stone-900 shadow-lg transition hover:scale-[1.02] hover:bg-white/90 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white">Click to see your surprise</button>
          </div>
        </section>
      ) : (
        <div className="moment-reveal relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
          <section aria-labelledby="greeting-title" className="relative isolate overflow-hidden rounded-[2rem] border border-white/15 bg-black/25 shadow-2xl">
            {image && <img src={image} alt="A photo chosen for this surprise" className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/35" />
            <div className="grid min-h-[70vh] items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-0 lg:p-14">
              <div className="relative z-10 rounded-3xl border border-white/20 bg-black/65 p-6 text-center shadow-2xl backdrop-blur-sm sm:p-8 lg:-mr-12 lg:text-left lg:pr-16">
                <p className={`text-sm font-semibold uppercase tracking-[0.25em] ${theme.accent}`}>{occasion}</p>
                <h1 id="greeting-title" className="mt-4 text-5xl font-bold leading-tight drop-shadow-lg sm:text-6xl">{greeting}</h1>
                <p className="mt-5 text-lg text-white/90">A moment made especially for you.</p>
              </div>
              {image && <figure className="relative z-20 mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/40 bg-black/80 shadow-2xl">
                {/* User supplied images and their public Supabase URLs are intentionally rendered without Next image optimization configuration. */}
                <img src={image} alt={`${name}, in a photo chosen for this surprise`} className="max-h-[62vh] min-h-64 w-full object-contain" />
                {backgroundMemory?.caption && <figcaption className="bg-black/60 px-4 py-3 text-center text-sm text-white">{backgroundMemory.caption}</figcaption>}
              </figure>}
            </div>
          </section>

          <section aria-labelledby="message-title" className="mx-auto mt-8 max-w-3xl rounded-3xl border border-white/15 bg-black/25 p-6 text-center shadow-xl backdrop-blur sm:p-10">
            <h2 id="message-title" className="text-3xl font-semibold">A message for you</h2>
            <p className="mt-6 whitespace-pre-wrap text-lg leading-8 text-white/90">{surprise.message?.trim() || "A special message was created just for you."}</p>
            {surprise.sender_name?.trim() && <p className="mt-7 text-white/75">With love, <span className="font-semibold text-white">{surprise.sender_name.trim()}</span></p>}
            {musicUrl && <a href={musicUrl} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex rounded-full border border-white/40 px-5 py-3 font-semibold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Open your music link <span className="sr-only"> (opens in a new tab)</span></a>}
          </section>

          {memories.length > 0 && <section aria-labelledby="memories-title" className="mt-10">
            <h2 id="memories-title" className="text-center text-3xl font-semibold">Little moments together</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {memories.map((memory, index) => <figure key={memory.id} className="overflow-hidden rounded-2xl border border-white/15 bg-black/25 shadow-lg">
                <img src={memory.image_url} alt={memory.caption?.trim() || `Memory ${index + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
                {memory.caption?.trim() && <figcaption className="px-4 py-3 text-sm text-white/85">{memory.caption.trim()}</figcaption>}
              </figure>)}
            </div>
          </section>}
        </div>
      )}
    </main>
  );
}
