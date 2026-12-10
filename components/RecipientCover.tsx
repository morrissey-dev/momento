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
  const greeting = isBirthday
    ? `Hello ${recipientName}, it’s your birthday!`
    : `Hello ${recipientName}, a special ${lowerOccasion === "just because" ? "moment" : lowerOccasion} is waiting for you!`;

  return (
    <section className="recipient-cover relative isolate mx-auto flex min-h-[min(860px,100svh)] w-full max-w-[1180px] overflow-hidden bg-[#efd8d3] text-[#3d1721]" aria-label="Recipient surprise opening">
      {backgroundImageUrl ? (
        <img
          src={backgroundImageUrl}
          alt=""
          decoding="async"
          className="recipient-cover__background absolute right-0 top-0 z-0 h-full w-[78%] object-cover"
          style={{ objectPosition: "62% 38%" }}
        />
      ) : (
        <div className="recipient-cover__illustration absolute inset-0" aria-hidden="true" />
      )}
      {photos.some((photo) => photo.use_in_filmstrip === true) && (
        <RecipientPhotoFilmstrip photos={photos} className="recipient-cover__filmstrip" />
      )}
      <div className="recipient-cover__veil absolute inset-0 z-[2] bg-[linear-gradient(90deg,rgba(248,237,229,.96)_0%,rgba(248,237,229,.78)_34%,rgba(248,237,229,.08)_72%,rgba(248,237,229,.18)_100%),linear-gradient(180deg,rgba(255,248,243,.08),rgba(69,35,43,.12))]" />

      {foregroundImageUrl && (
        <figure
          className={`recipient-cover__foreground absolute bottom-0 left-0 z-20 h-[82%] w-[58%] ${foregroundIsCutout ? "" : "rounded-t-[12rem] border-[8px] border-[#fff8f1]/55 bg-[#c99695]/12 p-3 shadow-[0_24px_70px_rgba(61,23,33,.18)]"}`}
          style={{
            marginLeft: `${foregroundPositionX}%`,
            marginBottom: `${foregroundPositionY * 0.35}%`,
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
        <div className="ml-auto w-full max-w-[43rem] rounded-none pb-4 text-right sm:pb-0">
          <p className="recipient-cover__eyebrow text-[clamp(.65rem,1.2vw,.82rem)] font-bold uppercase tracking-[.38em] text-[#7a3542]">
            {occasion}
          </p>
          <h1 className="recipient-cover__heading mt-5 max-w-[12ch] ml-auto font-serif text-[clamp(2.5rem,8vw,6.5rem)] leading-[.88] tracking-[-.055em] text-[#4b1724]">
            {greeting}
          </h1>
          <p className="recipient-cover__support mt-5 ml-auto max-w-[29rem] text-base leading-7 text-[#5d4146] sm:text-lg">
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
