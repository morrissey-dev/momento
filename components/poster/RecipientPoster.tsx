/* eslint-disable @next/next/no-img-element -- Local previews and public Supabase image URLs are rendered directly. */

import CelebrationEffects from "@/components/poster/CelebrationEffects";

type RecipientPosterProps = {
  occasion: string;
  celebrationIntensity: string;
  heading: string;
  recipientName: string;
  topHeading: string;
  supportingMessage: string;
  dateBadge: string;
  backgroundImageUrl: string | null;
  foregroundImageUrl: string | null;
  foregroundImageAlt: string;
  foregroundIsCutout: boolean;
  backgroundPositionX: number;
  backgroundPositionY: number;
  backgroundOpacity: number;
  foregroundPositionX: number;
  foregroundPositionY: number;
  foregroundScale: number;
  foregroundFit: "contain" | "cover";
  foregroundOnTop: boolean;
  textPositionX: number;
  textPositionY: number;
  burstActive: boolean;
};

export default function RecipientPoster({
  occasion,
  celebrationIntensity,
  heading,
  recipientName,
  topHeading,
  supportingMessage,
  dateBadge,
  backgroundImageUrl,
  foregroundImageUrl,
  foregroundImageAlt,
  foregroundIsCutout,
  backgroundPositionX,
  backgroundPositionY,
  backgroundOpacity,
  foregroundPositionX,
  foregroundPositionY,
  foregroundScale,
  foregroundFit,
  foregroundOnTop,
  textPositionX,
  textPositionY,
  burstActive,
}: RecipientPosterProps) {
  const isBirthday = occasion.trim().toLowerCase() === "birthday";
  const nameScale = Math.min(1, 24 / Math.max(24, recipientName.length));
  const nameMinRem = Math.max(1.05, 1.55 * nameScale);
  const nameMaxRem = Math.max(nameMinRem, 4.25 * nameScale);
  const supportScale = Math.min(1, 180 / Math.max(180, supportingMessage.length));
  const supportRem = Math.max(0.68, 0.95 * supportScale);
  const supportLines = supportingMessage.trim().split(/\n/).filter(Boolean);
  const portraitOnRight = foregroundPositionX >= 20;

  return (
    <section
      aria-labelledby="recipient-poster-title"
      data-occasion={occasion.trim().toLowerCase()}
      className="recipient-poster moment-reveal relative isolate mx-auto aspect-[4/5] w-full overflow-hidden bg-[#f3e2dd] text-[#3d1520]"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 82% 18%, rgba(255,255,255,.82), transparent 38%), radial-gradient(ellipse at 8% 78%, rgba(227,157,145,.24), transparent 34%), linear-gradient(132deg, #f8e9e3 0%, #f0d8d8 50%, #f4e3d2 100%)",
      }}
    >
      {backgroundImageUrl && (
        <div
          aria-hidden="true"
          className={`recipient-poster__background-frame pointer-events-none absolute top-0 h-[78%] w-[82%] ${portraitOnRight ? "-left-[3%]" : "-right-[3%]"}`}
          style={{
            zIndex: foregroundOnTop ? 0 : 12,
            maskImage: portraitOnRight
              ? "linear-gradient(90deg, black 0%, black 72%, transparent 100%)"
              : "linear-gradient(90deg, transparent 0%, black 28%, black 100%)",
            WebkitMaskImage: portraitOnRight
              ? "linear-gradient(90deg, black 0%, black 72%, transparent 100%)"
              : "linear-gradient(90deg, transparent 0%, black 28%, black 100%)",
          }}
        >
          <img
            src={backgroundImageUrl}
            alt=""
            decoding="async"
            className="recipient-poster__background h-full w-full object-cover"
            style={{
              objectPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
              transform: "scale(1.48)",
              transformOrigin: `${backgroundPositionX}% ${backgroundPositionY}%`,
              opacity: backgroundOpacity / 100,
            }}
          />
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(248,233,227,.55)_0%,rgba(248,233,227,.12)_52%,rgba(255,248,239,.18)_100%),linear-gradient(180deg,rgba(255,248,244,.08)_28%,rgba(246,227,219,.1)_52%,rgba(248,235,229,.93)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45%] bg-gradient-to-t from-[#f7e9e2]/95 via-[#f7e9e2]/65 to-transparent"
      />

      {foregroundImageUrl && (
        <figure
          className={`recipient-poster__foreground pointer-events-none absolute h-[92%] w-[58%] ${foregroundIsCutout ? "overflow-visible" : "overflow-hidden"}`}
          style={{
            zIndex: foregroundOnTop ? 10 : 4,
            left: `${foregroundPositionX}%`,
            top: `${foregroundPositionY}%`,
            width: "58%",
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
            alt={foregroundImageAlt}
            decoding="async"
            className="h-full w-full object-bottom drop-shadow-[0_12px_20px_rgba(74,38,38,.2)]"
            style={{
              objectFit: foregroundFit,
              transform: `scale(${foregroundScale / 100})`,
              transformOrigin: "center bottom",
            }}
          />
        </figure>
      )}

      <CelebrationEffects occasion={occasion} intensity={celebrationIntensity} burstActive={burstActive} />

      <p className="recipient-poster__top-heading absolute left-[7%] right-[7%] top-[4.5%] z-40 text-center text-[clamp(.55rem,1.8cqw,.9rem)] font-medium uppercase tracking-[.34em] text-[#4c3030] sm:tracking-[.48em]">
        {topHeading.trim() || occasion}
      </p>

      {dateBadge.trim() && (
        <div
          role="img"
          aria-label={`Occasion date: ${dateBadge}`}
          className={`recipient-poster__date-badge absolute top-[44%] z-30 flex aspect-square w-[13%] max-w-[5.5rem] -rotate-12 items-center justify-center rounded-full border border-[#772c37]/65 bg-[#fff9f3]/65 p-1 text-center text-[clamp(.5rem,1.5cqw,.78rem)] font-bold uppercase leading-tight tracking-[.08em] text-[#681e2b] ${portraitOnRight ? "right-[4.5%]" : "left-[4.5%]"}`}
        >
          <span>{dateBadge}</span>
        </div>
      )}

      <div
        className="recipient-poster__copy absolute z-40 w-[42%] text-left"
        style={{ left: `${textPositionX}%`, bottom: `${textPositionY}%` }}
      >
        <h1
          id="recipient-poster-title"
          className="m-0 font-sans text-[clamp(1.65rem,11cqw,4.6rem)] font-black leading-[.84] tracking-[-.065em] text-[#681d2a]"
        >
          <span className="recipient-poster__heading-line block">
            {isBirthday ? (
              <>
                <span className="block">Happy</span>
                <span className="block">Birthday</span>
              </>
            ) : heading}
          </span>
          <span
            className="poster-recipient-name recipient-poster__name mt-[.1em] block"
            style={{
              fontSize: `clamp(${nameMinRem}rem, ${Math.max(1.55, 9 * nameScale)}cqw, ${nameMaxRem}rem)`,
            }}
          >
            {recipientName}
          </span>
        </h1>
        {supportLines.length > 0 && (
          <p className="recipient-poster__support mt-[.45em] max-w-full text-[#4a3435]" style={{ fontSize: `${supportRem}rem` }}>
            {supportLines.map((line, index) => (
              <span
                key={`${index}-${line}`}
                className="recipient-poster__support-line block leading-[1.2]"
                style={{ animationDelay: `${3.1 + index * 0.24}s` }}
              >
                {line}
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
