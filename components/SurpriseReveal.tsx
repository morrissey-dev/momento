"use client";

/* eslint-disable @next/next/no-img-element -- Preview uses local object URLs and recipients use public Supabase image URLs. */

import { useEffect, useState } from "react";
import CelebrationEffects from "@/components/poster/CelebrationEffects";
import RecipientPhotoFilmstrip from "@/components/RecipientPhotoFilmstrip";
import RecipientPoster from "@/components/poster/RecipientPoster";
import { normalizeCelebrationIntensity } from "@/lib/celebration";
import { getPosterCopyDefaults } from "@/lib/posterCopy";

type RevealMemory = { id: string; image_url: string; caption: string | null };

function mayContainTransparency(url: string) {
  return url.startsWith("blob:") || /\.(?:png|webp)(?:[?#]|$)/i.test(url);
}

type SurpriseRevealProps = {
  occasion: string;
  recipientName: string;
  senderName: string;
  message: string;
  theme: string;
  imageUrl: string | null;
  imageAlt?: string;
  foregroundImageUrl?: string | null;
  foregroundImageAlt?: string;
  posterTopHeading?: string | null;
  posterSupportingMessage?: string | null;
  posterDateBadge?: string | null;
  celebrationIntensity?: string | null;
  posterBackgroundPositionX?: number | null;
  posterBackgroundPositionY?: number | null;
  posterBackgroundOpacity?: number | null;
  posterForegroundPositionX?: number | null;
  posterForegroundPositionY?: number | null;
  posterForegroundScale?: number | null;
  posterForegroundFit?: "contain" | "cover" | null;
  posterForegroundOnTop?: boolean | null;
  posterTextPositionX?: number | null;
  posterTextPositionY?: number | null;
  memories: RevealMemory[];
  onShowGreeting?: () => void;
  stage?: 2 | 3;
  posterBurstActive?: boolean;
  onStageChange?: (stage: 2 | 3) => void;
  musicUrl?: string | null;
};

const themeStyles: Record<string, { background: string; accent: string }> = {
  rose: { background: "from-rose-50 via-orange-50 to-amber-50", accent: "text-rose-800" },
  sunset: { background: "from-orange-50 via-rose-50 to-amber-50", accent: "text-orange-800" },
  lavender: { background: "from-violet-50 via-rose-50 to-amber-50", accent: "text-violet-800" },
  midnight: { background: "from-slate-100 via-sky-50 to-rose-50", accent: "text-slate-800" },
  golden: { background: "from-amber-50 via-yellow-50 to-orange-50", accent: "text-amber-900" },
};

export default function SurpriseReveal({
  occasion,
  recipientName,
  senderName,
  message,
  theme,
  imageUrl,
  imageAlt,
  foregroundImageUrl,
  foregroundImageAlt,
  posterTopHeading,
  posterSupportingMessage,
  posterDateBadge,
  celebrationIntensity = "festive",
  posterBackgroundPositionX = 68,
  posterBackgroundPositionY = 35,
  posterBackgroundOpacity = 55,
  posterForegroundPositionX = 0,
  posterForegroundPositionY = 8,
  posterForegroundScale = 100,
  posterForegroundFit = "contain",
  posterForegroundOnTop = true,
  posterTextPositionX = 54,
  posterTextPositionY = 5,
  memories,
  onShowGreeting,
  stage = 2,
  posterBurstActive,
  onStageChange,
  musicUrl,
}: SurpriseRevealProps) {
  const [posterBurstPlayed, setPosterBurstPlayed] = useState(false);
  const [posterBurstVisible, setPosterBurstVisible] = useState(false);
  const [finaleBurstActive, setFinaleBurstActive] = useState(false);
  const intensity = normalizeCelebrationIntensity(celebrationIntensity);
  const selectedTheme = themeStyles[theme] || themeStyles.rose;
  const readableName = recipientName.trim() || "there";
  const posterBackground = imageUrl || memories[0]?.image_url || null;
  const posterForeground = foregroundImageUrl && mayContainTransparency(foregroundImageUrl)
    ? foregroundImageUrl
    : null;
  const foregroundFit = posterForegroundFit === "cover" ? "cover" : "contain";
  const lowerOccasion = occasion.trim().toLowerCase();
  const defaultPosterCopy = getPosterCopyDefaults(occasion);
  const posterTopLine = posterTopHeading == null ? defaultPosterCopy.topHeading : posterTopHeading;
  const posterSupport = posterSupportingMessage == null ? defaultPosterCopy.supportingMessage : posterSupportingMessage;
  const occasionHeading =
    lowerOccasion === "birthday"
      ? "Happy Birthday"
      : lowerOccasion === "graduation"
        ? "Congratulations, Graduate"
        : lowerOccasion === "achievement"
          ? "What an Achievement"
          : lowerOccasion === "appreciation"
            ? "With Appreciation"
            : lowerOccasion === "friendship"
              ? "For a Wonderful Friend"
              : lowerOccasion === "farewell"
                ? "Wishing You the Best"
                : lowerOccasion === "congratulations"
                  ? "Congratulations"
                  : "A Little Moment for You";
  const noteHeading =
    lowerOccasion === "farewell" ? "A Farewell Note" : "A Note Just for You";
  const occasionAccent =
    lowerOccasion === "graduation" || lowerOccasion === "achievement"
      ? "✦  ◇  ✦"
      : lowerOccasion === "appreciation"
        ? "❀  ✧  ❀"
        : lowerOccasion === "friendship"
          ? "☀  ✧  ☀"
          : lowerOccasion === "farewell"
            ? "✦  ◇  ✦"
            : lowerOccasion === "birthday"
              ? "✦  ✧  ✦"
              : "✦  ◇  ✦";

  useEffect(() => {
    if (stage !== 2 || posterBurstPlayed || posterBurstActive === false) return;

    const timeout = window.setTimeout(() => {
      setPosterBurstPlayed(true);
      setPosterBurstVisible(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [posterBurstActive, posterBurstPlayed, stage]);

  useEffect(() => {
    if (!posterBurstVisible) return;
    const timeout = window.setTimeout(() => setPosterBurstVisible(false), 1900);
    return () => window.clearTimeout(timeout);
  }, [posterBurstVisible]);

  useEffect(() => {
    if (!finaleBurstActive) return;
    const timeout = window.setTimeout(() => setFinaleBurstActive(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [finaleBurstActive]);

  if (stage === 3) {
    return (
      <section className="recipient-note relative isolate min-h-[calc(100vh-3rem)] overflow-hidden rounded-[2rem] sm:min-h-[calc(100vh-5rem)]">
        <RecipientPhotoFilmstrip photos={memories} />
        <CelebrationEffects occasion={occasion} intensity={intensity} burstActive={finaleBurstActive} mode="finale" />
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] max-w-3xl flex-col items-center justify-center gap-8 px-4 py-10 sm:min-h-[calc(100vh-5rem)] sm:px-8">
          <article className="recipient-note__content w-full rounded-[2rem] border border-white/80 bg-white/92 p-6 shadow-[0_24px_80px_rgba(37,25,20,0.28)] backdrop-blur-xl sm:p-10">
            <p className={`text-center text-xs font-bold uppercase tracking-[0.28em] ${selectedTheme.accent}`}>{occasionAccent}</p>
            <h1 className="mt-4 text-center font-serif text-4xl font-bold text-stone-950 sm:text-5xl">{noteHeading}</h1>
            <p className="mx-auto mt-3 max-w-lg text-center text-sm font-semibold uppercase tracking-[0.22em] text-stone-500">For {readableName}</p>
            <div className="mt-7 rounded-[1.5rem] border border-stone-200/80 bg-[#fffdf9]/90 px-5 py-6 sm:px-8 sm:py-8">
              <p className="whitespace-pre-wrap text-base leading-8 text-stone-800 sm:text-lg sm:leading-9">{message.trim() || "A special message was created just for you."}</p>
              {senderName.trim() && <p className="mt-7 text-right font-semibold text-stone-700">With love, <span className="ml-1 font-serif text-2xl italic text-stone-950">{senderName.trim()}</span></p>}
              {musicUrl && <a href={musicUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex rounded-full border border-stone-400 px-4 py-2 text-sm font-semibold text-stone-800 underline-offset-4 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-800">Open your music link<span className="sr-only"> (opens in a new tab)</span></a>}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {onStageChange && <button type="button" onClick={() => { setFinaleBurstActive(false); onStageChange(2); }} className="rounded-full border border-stone-400 bg-white/75 px-5 py-3 text-sm font-bold text-stone-800 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-800">Back to the poster</button>}
              {onShowGreeting && <button type="button" onClick={onShowGreeting} className="rounded-full px-5 py-3 text-sm font-semibold text-stone-700 underline underline-offset-4 hover:text-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Back to greeting</button>}
            </div>
          </article>
          {memories.length > 0 && (
            <section aria-labelledby="memories-title" className="w-full rounded-[2rem] border border-white/80 bg-white/92 p-5 shadow-[0_24px_80px_rgba(37,25,20,0.2)] backdrop-blur-xl sm:p-8">
              <h2 id="memories-title" className="text-center font-serif text-3xl font-bold text-stone-900">Little moments together</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {memories.map((memory, index) => (
                  <figure key={memory.id} className="overflow-hidden rounded-2xl border border-rose-100 bg-[#fffaf7] shadow-sm">
                    <img
                      src={memory.image_url}
                      alt={memory.caption?.trim() || `Memory ${index + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-full object-cover"
                    />
                    {memory.caption?.trim() && <figcaption className="px-4 py-3 text-sm leading-6 text-stone-700">{memory.caption.trim()}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[736px]">
      <RecipientPoster
        occasion={occasion}
        celebrationIntensity={intensity}
        heading={occasionHeading}
        recipientName={readableName}
        topHeading={posterTopLine}
        supportingMessage={posterSupport}
        dateBadge={posterDateBadge || ""}
        backgroundImageUrl={posterBackground}
        foregroundImageUrl={posterForeground}
        foregroundImageAlt={foregroundImageAlt || imageAlt || `Photo chosen for ${readableName}`}
        backgroundPositionX={posterBackgroundPositionX ?? 68}
        backgroundPositionY={posterBackgroundPositionY ?? 35}
        backgroundOpacity={posterBackgroundOpacity ?? 55}
        foregroundPositionX={posterForegroundPositionX ?? 0}
        foregroundPositionY={posterForegroundPositionY ?? 8}
        foregroundScale={posterForegroundScale ?? 100}
        foregroundFit={foregroundFit}
        foregroundOnTop={posterForegroundOnTop ?? true}
        textPositionX={posterTextPositionX ?? 54}
        textPositionY={posterTextPositionY ?? 5}
        burstActive={posterBurstVisible}
      />
      <nav aria-label="Poster navigation" className="mx-auto flex w-full flex-wrap justify-center gap-3 px-3 py-4 sm:px-0 sm:py-5">
        {onStageChange && (
          <button
            type="button"
            onClick={() => {
              setPosterBurstVisible(false);
              setFinaleBurstActive(true);
              onStageChange(3);
            }}
            className="rounded-full border border-[#71313b]/25 bg-[#fff9f4] px-5 py-3 text-sm font-semibold text-[#5b202c] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#71313b]"
          >
            {occasion.trim().toLowerCase() === "birthday" ? "See your birthday note" : "See your personal note"}
          </button>
        )}
        {onShowGreeting && (
          <button
            type="button"
            onClick={onShowGreeting}
            className="rounded-full px-4 py-3 text-sm font-semibold text-[#5b202c] underline underline-offset-4 hover:text-[#35111a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#71313b]"
          >
            Back to greeting
          </button>
        )}
      </nav>
    </div>
  );
}
