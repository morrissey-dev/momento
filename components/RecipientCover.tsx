"use client";

/* eslint-disable @next/next/no-img-element -- Public Supabase URLs and local previews are intentionally rendered directly. */

import CelebrationEffects from "@/components/poster/CelebrationEffects";
import RecipientPhotoFilmstrip from "@/components/RecipientPhotoFilmstrip";

type CoverMemory = { id: string; image_url: string; caption?: string | null; use_in_filmstrip?: boolean | null };

type RecipientCoverProps = {
  occasion: string;
  recipientName: string;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  foregroundIsCutout: boolean;
  foregroundPositionX?: number;
  foregroundPositionY?: number;
  foregroundScale?: number;
  foregroundFit?: "contain" | "cover";
  celebrationIntensity?: string;
  photos: CoverMemory[];
  onOpen: () => void;
};

export default function RecipientCover({
  occasion,
  recipientName,
  backgroundImageUrl,
  foregroundImageUrl,
  foregroundIsCutout,
  foregroundPositionX = 0,
  foregroundPositionY = 8,
  foregroundScale = 100,
  foregroundFit = "contain",
  celebrationIntensity = "festive",
  photos,
  onOpen,
}: RecipientCoverProps) {
  const lowerOccasion = occasion.trim().toLowerCase();
  const isBirthday = lowerOccasion === "birthday";
  const portraitOnRight = foregroundPositionX >= 20;
  const greeting = isBirthday
    ? `Hello ${recipientName}, it’s your birthday!`
    : `Hello ${recipientName}, a special ${lowerOccasion === "just because" ? "moment" : lowerOccasion} is waiting for you!`;

  return (
    <section className="recipient-cover relative isolate mx-auto flex min-h-[100svh] w-full max-w-none overflow-hidden bg-[#efd8d3] text-[#3d1721]" aria-label="Recipient surprise opening">
      {backgroundImageUrl ? (
        <img
          src={backgroundImageUrl}
          alt=""
          decoding="async"
          className={`recipient-cover__background absolute top-0 z-0 h-full w-[78%] object-cover ${portraitOnRight ? "left-0" : "right-0"}`}
          style={{ objectPosition: "62% 38%" }}
        />
      ) : (
        <div className="recipient-cover__illustration absolute inset-0" aria-hidden="true" />
      )}
      {photos.some((photo) => photo.use_in_filmstrip === true) && (
        <RecipientPhotoFilmstrip photos={photos} className="recipient-cover__filmstrip" />
      )}
      <div
        className="recipient-cover__veil absolute inset-0 z-[2]"
        style={{
          backgroundImage: portraitOnRight
            ? "linear-gradient(90deg,rgba(248,237,229,.96) 0%,rgba(248,237,229,.78) 34%,rgba(248,237,229,.08) 72%,rgba(248,237,229,.18) 100%),linear-gradient(180deg,rgba(255,248,243,.08),rgba(69,35,43,.12))"
            : "linear-gradient(270deg,rgba(248,237,229,.96) 0%,rgba(248,237,229,.78) 34%,rgba(248,237,229,.08) 72%,rgba(248,237,229,.18) 100%),linear-gradient(180deg,rgba(255,248,243,.08),rgba(69,35,43,.12))",
        }}
      />

      {foregroundImageUrl && (
        <figure
          className={`recipient-cover__foreground absolute z-20 h-[92%] w-[58%] ${foregroundIsCutout ? "overflow-visible" : "overflow-hidden"}`}
          style={{
            left: `${foregroundPositionX}%`,
            top: `${foregroundPositionY}%`,
            height: `calc(94% - ${foregroundPositionY}%)`,
            ...(foregroundIsCutout ? {} : {
              maskImage: portraitOnRight
                ? "linear-gradient(90deg, transparent 0%, black 28%, black 100%)"
                : "linear-gradient(90deg, black 0%, black 72%, transparent 100%)",
              WebkitMaskImage: portraitOnRight
                ? "linear-gradient(90deg, transparent 0%, black 28%, black 100%)"
                : "linear-gradient(90deg, black 0%, black 72%, transparent 100%)",
            }),
          }}
        >
          <img
            src={foregroundImageUrl}
            alt={foregroundIsCutout ? `Foreground portrait of ${recipientName}` : `Portrait chosen for ${recipientName}`}
            decoding="async"
            className="h-full w-full object-bottom"
            style={{ objectFit: foregroundFit, transform: `scale(${foregroundScale / 100})` }}
          />
        </figure>
      )}

      <CelebrationEffects occasion={occasion} intensity={celebrationIntensity} burstActive={false} mode="ambient" />

      <div className="relative z-30 mx-auto flex w-full max-w-[1180px] items-end px-5 pb-10 sm:items-center sm:px-12 sm:py-16">
        <div className={`${portraitOnRight ? "mr-auto ml-0 text-left" : "ml-auto text-right"} w-full max-w-[43rem] rounded-none pb-4 sm:pb-0`}>
          <p className="recipient-cover__eyebrow text-[clamp(.65rem,1.2vw,.82rem)] font-bold uppercase tracking-[.38em] text-[#7a3542]">
            {occasion}
          </p>
          <h1 className={`recipient-cover__heading mt-5 max-w-[12ch] font-serif ${portraitOnRight ? "mr-auto ml-0" : "ml-auto"} text-[clamp(2.5rem,8vw,6.5rem)] leading-[.88] tracking-[-.055em] text-[#4b1724]`}>
            {greeting}
          </h1>
          <p className={`recipient-cover__support mt-5 ${portraitOnRight ? "mr-auto ml-0 text-left" : "ml-auto text-right"} max-w-[29rem] text-base leading-7 text-[#5d4146] sm:text-lg`}>
            Someone made a little moment just for you.
          </p>
          <button
            type="button"
            onClick={onOpen}
            className="recipient-cover__button mt-8 rounded-full border border-[#6f2938] bg-[#7a2d3c] px-7 py-4 text-sm font-bold uppercase tracking-[.14em] text-[#fffaf4] shadow-[0_14px_38px_rgba(79,31,42,.28)] transition hover:-translate-y-0.5 hover:bg-[#642330] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#7a2d3c]"
          >
            Click here to see your surprise
          </button>
        </div>
      </div>
    </section>
  );
}
