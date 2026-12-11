"use client";

/* eslint-disable @next/next/no-img-element -- Local previews and public Supabase image URLs are rendered directly. */

import { useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import CelebrationEffects from "@/components/poster/CelebrationEffects";
import { getPosterTheme } from "@/lib/posterThemes";

type RecipientPosterProps = {
  occasion: string;
  theme: string;
  editorMode?: boolean;
  onForegroundPositionChange?: (x: number, y: number) => void;
  onTextPositionChange?: (x: number, y: number) => void;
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
  theme,
  editorMode = false,
  onForegroundPositionChange,
  onTextPositionChange,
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
  const palette = getPosterTheme(theme);
  const posterRef = useRef<HTMLElement | null>(null);
  const activeDrag = useRef<{
    target: "foreground" | "copy";
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
  }

  function startLayerDrag(target: "foreground" | "copy", event: ReactPointerEvent<HTMLElement>) {
    if (!editorMode || (event.button !== 0 && event.pointerType !== "touch")) return;
    const bounds = posterRef.current?.getBoundingClientRect();
    if (!bounds) return;
    event.preventDefault();
    event.stopPropagation();
    activeDrag.current = {
      target,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: target === "foreground" ? foregroundPositionX : textPositionX,
      originY: target === "foreground" ? foregroundPositionY : textPositionY,
    };
    posterRef.current?.setPointerCapture(event.pointerId);
  }

  function moveLayer(event: ReactPointerEvent<HTMLElement>) {
    const drag = activeDrag.current;
    const bounds = posterRef.current?.getBoundingClientRect();
    if (!drag || !bounds || drag.pointerId !== event.pointerId) return;
    const deltaX = ((event.clientX - drag.startX) / bounds.width) * 100;
    const deltaY = ((event.clientY - drag.startY) / bounds.height) * 100;
    if (drag.target === "foreground") {
      onForegroundPositionChange?.(
        Math.round(clamp(drag.originX + deltaX, 0, 42)),
        Math.round(clamp(drag.originY + deltaY, 0, 18))
      );
    } else {
      onTextPositionChange?.(
        Math.round(clamp(drag.originX + deltaX, 5, 58)),
        Math.round(clamp(drag.originY - deltaY, 3, 32))
      );
    }
  }

  function finishLayerDrag(event: ReactPointerEvent<HTMLElement>) {
    if (activeDrag.current?.pointerId !== event.pointerId) return;
    activeDrag.current = null;
    if (posterRef.current?.hasPointerCapture(event.pointerId)) {
      posterRef.current.releasePointerCapture(event.pointerId);
    }
  }

  function nudgeLayer(target: "foreground" | "copy", event: ReactKeyboardEvent<HTMLElement>) {
    if (!editorMode || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const step = event.shiftKey ? 3 : 1;
    const deltaX = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
    const deltaY = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
    if (target === "foreground") {
      onForegroundPositionChange?.(
        Math.round(clamp(foregroundPositionX + deltaX, 0, 42)),
        Math.round(clamp(foregroundPositionY + deltaY, 0, 18))
      );
    } else {
      onTextPositionChange?.(
        Math.round(clamp(textPositionX + deltaX, 5, 58)),
        Math.round(clamp(textPositionY - deltaY, 3, 32))
      );
    }
  }

  return (
    <section
      ref={posterRef}
      onPointerMove={moveLayer}
      onPointerUp={finishLayerDrag}
      onPointerCancel={finishLayerDrag}
      aria-labelledby="recipient-poster-title"
      data-occasion={occasion.trim().toLowerCase()}
      className="recipient-poster moment-reveal relative isolate mx-auto aspect-[4/5] w-full overflow-hidden"
      style={{ backgroundColor: palette.canvas, backgroundImage: palette.canvasImage }}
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
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ backgroundImage: palette.overlayImage }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[45%]"
        style={{ backgroundImage: palette.bottomOverlayImage }}
      />

      {foregroundImageUrl && (
        <figure
          className={`recipient-poster__foreground absolute h-[92%] w-[58%] ${foregroundIsCutout ? "overflow-visible" : "overflow-hidden"} ${editorMode ? "poster-editor-layer pointer-events-auto cursor-grab select-none active:cursor-grabbing" : "pointer-events-none"}`}
          role={editorMode ? "group" : undefined}
          tabIndex={editorMode ? 0 : undefined}
          aria-label={editorMode ? "Move the foreground portrait. Use the arrow keys to position it." : undefined}
          aria-roledescription={editorMode ? "draggable poster layer" : undefined}
          onPointerDown={editorMode ? (event) => startLayerDrag("foreground", event) : undefined}
          onKeyDown={editorMode ? (event) => nudgeLayer("foreground", event) : undefined}
          style={{
            touchAction: editorMode ? "none" : undefined,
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
          {editorMode && <span className="poster-editor-chip absolute left-2 top-2 z-30 rounded-full bg-[#2d211c]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">Drag portrait</span>}
          <img
            draggable={false}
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

      <p className="recipient-poster__top-heading absolute left-[7%] right-[7%] top-[4.5%] z-40 text-center text-[clamp(.55rem,1.8cqw,.9rem)] font-medium uppercase tracking-[.34em] sm:tracking-[.48em]" style={{ color: palette.eyebrow }}>
        {topHeading.trim() || occasion}
      </p>

      {dateBadge.trim() && (
        <div
          role="img"
          aria-label={`Occasion date: ${dateBadge}`}
          className={`recipient-poster__date-badge absolute top-[44%] z-30 flex aspect-square w-[13%] max-w-[5.5rem] -rotate-12 items-center justify-center rounded-full border p-1 text-center text-[clamp(.5rem,1.5cqw,.78rem)] font-bold uppercase leading-tight tracking-[.08em] ${portraitOnRight ? "right-[4.5%]" : "left-[4.5%]"}`}
          style={{ backgroundColor: palette.badgeBackground, borderColor: palette.badgeBorder, color: palette.badgeText }}
        >
          <span>{dateBadge}</span>
        </div>
      )}

      <div
        className={`recipient-poster__copy absolute z-40 w-[42%] text-left ${editorMode ? "poster-editor-layer cursor-grab select-none active:cursor-grabbing" : ""}`}
        role={editorMode ? "group" : undefined}
        tabIndex={editorMode ? 0 : undefined}
        aria-label={editorMode ? "Move the poster heading and recipient name. Use the arrow keys to position it." : undefined}
        aria-roledescription={editorMode ? "draggable poster layer" : undefined}
        onPointerDown={editorMode ? (event) => startLayerDrag("copy", event) : undefined}
        onKeyDown={editorMode ? (event) => nudgeLayer("copy", event) : undefined}
        style={{ left: `${textPositionX}%`, bottom: `${textPositionY}%`, touchAction: editorMode ? "none" : undefined }}
      >
        {editorMode && <span className="poster-editor-chip mb-2 inline-flex rounded-full bg-[#2d211c]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">Drag text</span>}
        <h1
          id="recipient-poster-title"
          className="m-0 font-sans text-[clamp(1.65rem,11cqw,4.6rem)] font-black leading-[.84] tracking-[-.065em]"
          style={{ color: palette.heading }}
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
              color: palette.name,
            }}
          >
            {recipientName}
          </span>
        </h1>
        {supportLines.length > 0 && (
          <p className="recipient-poster__support mt-[.45em] max-w-full" style={{ fontSize: `${supportRem}rem`, color: palette.supporting }}>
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
      {editorMode && <p id="poster-editor-instructions" className="sr-only">Drag the portrait or text to reposition it. You can also focus either layer and use the arrow keys; hold Shift to move in larger steps.</p>}
    </section>
  );
}
