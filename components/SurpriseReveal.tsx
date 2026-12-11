"use client";

import { useEffect, useState } from "react";
import CelebrationEffects from "@/components/poster/CelebrationEffects";
import RecipientPhotoFilmstrip from "@/components/RecipientPhotoFilmstrip";
import RecipientPoster from "@/components/poster/RecipientPoster";
import { normalizeCelebrationIntensity } from "@/lib/celebration";
import { detectImageTransparency, mayContainTransparency } from "@/lib/imageTransparency";
import { getPosterCopyDefaults } from "@/lib/posterCopy";
import { getPosterTheme } from "@/lib/posterThemes";

type RevealMemory = { id: string; image_url: string; caption: string | null; use_in_filmstrip?: boolean | null };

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
  posterForegroundIsCutout?: boolean | null;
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
  posterEditorMode?: boolean;
  onForegroundPositionChange?: (x: number, y: number) => void;
  onTextPositionChange?: (x: number, y: number) => void;
  memories: RevealMemory[];
  onShowGreeting?: () => void;
  stage?: 2 | 3;
  posterBurstActive?: boolean;
  onStageChange?: (stage: 2 | 3) => void;
  musicUrl?: string | null;
};

export default function SurpriseReveal({
  occasion,
  theme,
  recipientName,
  senderName,
  message,
  imageUrl,
  imageAlt,
  foregroundImageUrl,
  foregroundImageAlt,
  posterForegroundIsCutout,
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
  posterEditorMode = false,
  onForegroundPositionChange,
  onTextPositionChange,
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
  const [detectedForegroundIsCutout, setDetectedForegroundIsCutout] = useState(posterForegroundIsCutout === true);
  const intensity = normalizeCelebrationIntensity(celebrationIntensity);
  const posterTheme = getPosterTheme(theme);
  const readableName = recipientName.trim() || "there";
  const posterBackground = imageUrl || memories[0]?.image_url || null;
  const posterForeground = foregroundImageUrl || null;
  const foregroundIsCutout = posterForegroundIsCutout === true || detectedForegroundIsCutout;
  const foregroundFit = posterForegroundFit === "cover" ? "cover" : "contain";
  const lowerOccasion = occasion.trim().toLowerCase();
  const defaultPosterCopy = getPosterCopyDefaults(occasion);
  const posterTopLine = (posterTopHeading == null ? defaultPosterCopy.topHeading : posterTopHeading) || "";
  const posterSupport = (posterSupportingMessage == null ? defaultPosterCopy.supportingMessage : posterSupportingMessage) || "";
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

  useEffect(() => {
    let active = true;
    if (posterForegroundIsCutout === true) return;
    if (!foregroundImageUrl || !mayContainTransparency(foregroundImageUrl)) return;
    void detectImageTransparency(foregroundImageUrl).then((hasTransparency) => {
      if (active) setDetectedForegroundIsCutout(hasTransparency);
    });
    return () => { active = false; };
  }, [foregroundImageUrl, posterForegroundIsCutout]);

  if (stage === 3) {
    return (
      <section className="recipient-note relative isolate min-h-[calc(100vh-3rem)] overflow-hidden rounded-[2rem] sm:min-h-[calc(100vh-5rem)]">
        <RecipientPhotoFilmstrip photos={memories} />
        <CelebrationEffects occasion={occasion} intensity={intensity} burstActive={finaleBurstActive} mode="finale" />
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col items-center justify-center px-4 py-10 sm:min-h-[calc(100vh-5rem)] sm:px-8">
          <article
            className="recipient-note__content w-full max-w-3xl border-y border-[#fffaf2]/70 bg-[linear-gradient(135deg,rgba(72,40,45,.88),rgba(43,30,32,.74))] px-6 py-8 text-[#fffaf3] shadow-[0_30px_100px_rgba(25,14,16,.38)] backdrop-blur-[3px] sm:px-12 sm:py-12"
            style={{
              backgroundImage: posterBackground ? `${posterTheme.noteOverlay},url("${posterBackground}")` : posterTheme.noteBackground,
              backgroundColor: posterTheme.noteSurface,
              backgroundSize: "cover",
              backgroundPosition: "center",
              color: posterTheme.noteText,
              borderColor: `${posterTheme.noteAccent}99`,
            }}
          >
            <p className="text-center text-xs font-bold uppercase tracking-[0.32em]" style={{ color: posterTheme.noteAccent }}>{occasionAccent}</p>
            <h1 className="mt-4 text-center font-serif text-4xl font-bold sm:text-6xl" style={{ color: posterTheme.noteText }}>{noteHeading}</h1>
            <p className="mx-auto mt-3 max-w-lg text-center text-sm font-semibold uppercase tracking-[0.22em]" style={{ color: posterTheme.noteMuted }}>For {readableName}</p>
            <p className="mt-8 whitespace-pre-wrap text-base leading-8 sm:text-lg sm:leading-9" style={{ color: posterTheme.noteText }}>{message.trim() || "A special message was created just for you."}</p>
            {senderName.trim() && <p className="mt-8 text-right font-semibold" style={{ color: posterTheme.noteAccent }}>With love, <span className="ml-1 font-serif text-3xl italic" style={{ color: posterTheme.noteText }}>{senderName.trim()}</span></p>}
            {musicUrl && <a href={musicUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full border border-[#fffaf3]/55 px-5 py-3 text-sm font-semibold text-[#fffaf3] underline-offset-4 hover:bg-[#fffaf3]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fffaf3]">Open your music link<span className="sr-only"> (opens in a new tab)</span></a>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {onStageChange && <button type="button" onClick={() => { setFinaleBurstActive(false); onStageChange(2); }} className="rounded-full border border-stone-400 bg-white/75 px-5 py-3 text-sm font-bold text-stone-800 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-800">Back to the poster</button>}
              {onShowGreeting && <button type="button" onClick={onShowGreeting} className="rounded-full px-5 py-3 text-sm font-semibold text-stone-700 underline underline-offset-4 hover:text-stone-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Back to greeting</button>}
            </div>
          </article>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[736px]">
      <RecipientPoster
        occasion={occasion}
        theme={theme}
        editorMode={posterEditorMode}
        onForegroundPositionChange={onForegroundPositionChange}
        onTextPositionChange={onTextPositionChange}
        celebrationIntensity={intensity}
        heading={occasionHeading}
        recipientName={readableName}
        topHeading={posterTopLine}
        supportingMessage={posterSupport}
        dateBadge={posterDateBadge || ""}
        backgroundImageUrl={posterBackground}
        foregroundImageUrl={posterForeground}
        foregroundImageAlt={foregroundImageAlt || imageAlt || `Photo chosen for ${readableName}`}
        foregroundIsCutout={foregroundIsCutout}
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
