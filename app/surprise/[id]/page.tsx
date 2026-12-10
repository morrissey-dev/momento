"use client";

/* eslint-disable @next/next/no-img-element -- User-selected public Supabase URLs are intentionally rendered directly without a remote image allowlist. */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import SurpriseReveal from "@/components/SurpriseReveal";
import CelebrationEffects from "@/components/poster/CelebrationEffects";
import { formatBirthdayBadge } from "@/lib/birthday";
import { supabase } from "@/lib/supabase";

type Surprise = {
  id: string;
  occasion: string;
  recipient_name: string | null;
  recipient_birthday_day?: number | null;
  recipient_birthday_month?: number | null;
  sender_name: string | null;
  message: string | null;
  music_url: string | null;
  theme: string | null;
  background_image_url: string | null;
  poster_foreground_image_url: string | null;
  poster_top_heading?: string | null;
  poster_supporting_message?: string | null;
  poster_date_badge?: string | null;
  poster_show_date_badge?: boolean | null;
  poster_celebration_intensity?: string | null;
  poster_background_position_x?: number | null;
  poster_background_position_y?: number | null;
  poster_background_opacity?: number | null;
  poster_foreground_position_x?: number | null;
  poster_foreground_position_y?: number | null;
  poster_foreground_scale?: number | null;
  poster_foreground_fit?: "contain" | "cover" | null;
  poster_foreground_on_top?: boolean | null;
  poster_text_position_x?: number | null;
  poster_text_position_y?: number | null;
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
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [posterHasAppeared, setPosterHasAppeared] = useState(false);
  const [posterBurstActive, setPosterBurstActive] = useState(false);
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
    if (!posterBurstActive) return;
    const timeout = window.setTimeout(() => setPosterBurstActive(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [posterBurstActive]);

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
  const generatedBirthdayBadge = isBirthday
    ? formatBirthdayBadge(surprise.recipient_birthday_day ?? null, surprise.recipient_birthday_month ?? null) || ""
    : "";
  const posterDateText = surprise.poster_date_badge?.trim() || generatedBirthdayBadge;
  const posterDateBadge = surprise.poster_show_date_badge === false ? "" : posterDateText;
  const celebrationIntensity = surprise.poster_celebration_intensity || "festive";

  function openSurprise() {
    if (opened) return;
    setOpened(true);
    setStage(2);
    if (!posterHasAppeared) {
      setPosterHasAppeared(true);
      setPosterBurstActive(true);
    }
  }

  return (
      <main className="relative min-h-screen overflow-x-hidden bg-[#f8eee7] text-stone-900">
      {!opened ? (
        <section className="relative isolate mx-auto flex min-h-screen max-w-6xl items-center justify-center px-5 py-12 sm:px-8">
          {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />}
          <div className="absolute inset-0 bg-black/65" />
          <CelebrationEffects occasion={occasion} intensity={celebrationIntensity} burstActive={false} mode="ambient" />
          <div className="surprise-greeting relative z-10 w-full max-w-2xl rounded-[2rem] border border-white/20 bg-black/35 px-6 py-12 text-center shadow-2xl backdrop-blur-sm sm:px-12">
            <p className={`text-sm font-semibold uppercase tracking-[0.25em] ${theme.accent}`}>{occasion}</p>
            <h1 className="surprise-greeting__heading mt-5 text-4xl font-semibold leading-tight sm:text-6xl">{isBirthday ? `Hello, ${name}. It’s your birthday!` : `Hello, ${name}. We have a ${occasion.toLowerCase()} surprise for you!`}</h1>
            <p className="mt-5 text-lg text-white/85">Someone made a little moment just for you.</p>
            <button type="button" onClick={openSurprise} className="mt-9 rounded-full bg-white px-7 py-4 font-semibold text-stone-900 shadow-lg transition hover:scale-[1.02] hover:bg-white/90 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white">Click to see your surprise</button>
          </div>
        </section>
      ) : (
        <SurpriseReveal
          occasion={occasion}
          recipientName={name}
          senderName={surprise.sender_name || ""}
          message={surprise.message || ""}
          theme={surprise.theme || "rose"}
          imageUrl={image}
          foregroundImageUrl={surprise.poster_foreground_image_url || null}
          posterTopHeading={surprise.poster_top_heading}
          posterSupportingMessage={surprise.poster_supporting_message}
          posterDateBadge={posterDateBadge}
          celebrationIntensity={celebrationIntensity}
          posterBackgroundPositionX={surprise.poster_background_position_x}
          posterBackgroundPositionY={surprise.poster_background_position_y}
          posterBackgroundOpacity={surprise.poster_background_opacity}
          posterForegroundPositionX={surprise.poster_foreground_position_x}
          posterForegroundPositionY={surprise.poster_foreground_position_y}
          posterForegroundScale={surprise.poster_foreground_scale}
          posterForegroundFit={surprise.poster_foreground_fit}
          posterForegroundOnTop={surprise.poster_foreground_on_top}
          posterTextPositionX={surprise.poster_text_position_x}
          posterTextPositionY={surprise.poster_text_position_y}
          posterBurstActive={posterBurstActive}
          imageAlt={`Photo chosen for ${name}`}
          foregroundImageAlt={`Foreground photo chosen for ${name}`}
          memories={memories}
          stage={stage === 1 ? 2 : stage}
          onStageChange={(nextStage) => {
            if (nextStage === 3) setPosterBurstActive(false);
            setStage(nextStage);
          }}
          onShowGreeting={() => { setPosterBurstActive(false); setOpened(false); setStage(1); }}
          musicUrl={musicUrl}
        />
      )}
    </main>
  );
}
