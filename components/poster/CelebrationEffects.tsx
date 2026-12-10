import { getOccasionEffectProfile, normalizeCelebrationIntensity } from "@/lib/celebration";

const burstPieces = Array.from({ length: 20 }, (_, index) => ({
  index,
  side: index % 2 === 0 ? "left" : "right",
  left: index % 2 === 0 ? `${2 + (index % 4) * 3}%` : `${98 - (index % 4) * 3}%`,
  top: `${12 + ((index * 19) % 76)}%`,
  delay: `${(index % 6) * 55}ms`,
  duration: `${1250 + (index % 5) * 130}ms`,
}));

const floatingPieces = Array.from({ length: 8 }, (_, index) => ({
  index,
  side: index % 2 === 0 ? "left" : "right",
  left: index % 2 === 0 ? `${2 + (index % 3) * 3}%` : `${98 - (index % 3) * 3}%`,
  top: `${14 + ((index * 17) % 70)}%`,
  delay: `${-index * 1.7}s`,
  duration: `${12 + (index % 4) * 2}s`,
}));

const sparklePieces = [
  { left: "9%", top: "17%", delay: "0s" },
  { left: "91%", top: "31%", delay: "1.1s" },
  { left: "8%", top: "73%", delay: "2.3s" },
  { left: "94%", top: "68%", delay: "0.7s" },
];

const flowerPieces = [
  { left: "7%", top: "38%" },
  { left: "88%", top: "57%" },
];

const balloonPieces = [
  { left: "6%", top: "22%", color: "#b43d54", delay: "0s" },
  { left: "88%", top: "26%", color: "#c89a43", delay: "1.2s" },
  { left: "4%", top: "53%", color: "#d88170", delay: "2.1s" },
];

const fireworkPieces = [
  { left: "17%", top: "23%", delay: "180ms" },
  { left: "81%", top: "34%", delay: "540ms" },
  { left: "26%", top: "54%", delay: "900ms" },
];

const paletteByOccasion: Record<string, string[]> = {
  birthday: ["#b43d54", "#d88170", "#c89a43", "#f7e7d0"],
  graduation: ["#9a6818", "#c89a43", "#f2d579", "#fff1bd"],
  achievement: ["#9a6818", "#c89a43", "#f2d579", "#fff1bd"],
  appreciation: ["#b76f81", "#d8a99d", "#b9935b", "#fff1e5"],
  friendship: ["#b84462", "#e6a543", "#4c8b91", "#f6d5aa"],
  farewell: ["#a97783", "#d0a88c", "#e7d6c6", "#f8eee5"],
  congratulations: ["#b84462", "#e6a543", "#4c8b91", "#f6d5aa"],
  "just because": ["#b76f81", "#d8a99d", "#b9935b", "#fff1e5"],
};

export default function CelebrationEffects({
  occasion,
  intensity = "festive",
  burstActive,
  mode = "poster",
}: {
  occasion: string;
  intensity?: string | null;
  burstActive: boolean;
  mode?: "poster" | "ambient" | "finale";
}) {
  const kind = occasion.trim().toLowerCase();
  const palette = paletteByOccasion[kind] || paletteByOccasion["just because"];
  const profile = getOccasionEffectProfile(occasion, normalizeCelebrationIntensity(intensity));
  const isPoster = mode === "poster";
  const showAmbient = mode !== "finale";
  const showFireworks = burstActive && profile.fireworks > 0;

  return (
    <div
      aria-hidden="true"
      className="recipient-poster__decorations pointer-events-none absolute inset-0 overflow-hidden"
      style={{ zIndex: isPoster ? 25 : 5 }}
    >
      {isPoster && burstActive && burstPieces.slice(0, profile.ribbons).map((piece) => (
        <svg
          key={`ribbon-${piece.index}`}
          viewBox="0 0 24 96"
          className={`poster-ribbon poster-ribbon--${piece.side}`}
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, animationDuration: piece.duration, color: palette[piece.index % palette.length] }}
        >
          <path d="M7 2 C22 17 2 31 16 46 S4 70 15 94" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="7" />
        </svg>
      ))}
      {isPoster && burstActive && burstPieces.slice(0, profile.confetti).map((piece) => (
        <span
          key={`confetti-${piece.index}`}
          className={`poster-confetti poster-confetti--${piece.index % 3} poster-confetti--${piece.side}`}
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, animationDuration: piece.duration, color: palette[piece.index % palette.length] }}
        />
      ))}
      {showAmbient && floatingPieces.slice(0, profile.petals).map((piece) => (
        <svg
          key={`petal-${piece.index}`}
          viewBox="0 0 24 30"
          className="poster-petal"
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, animationDuration: piece.duration, color: palette[piece.index % palette.length] }}
        >
          <path d="M12 1 C21 7 23 19 12 29 C1 19 3 7 12 1Z" fill="currentColor" />
        </svg>
      ))}
      {showAmbient && profile.flowers && flowerPieces.map((piece, index) => (
        <svg
          key={`flower-${index}`}
          viewBox="0 0 32 32"
          className="poster-flower"
          style={{ left: piece.left, top: piece.top, color: palette[(index + 1) % palette.length] }}
        >
          <circle cx="16" cy="7" r="4" fill="currentColor" />
          <circle cx="24" cy="13" r="4" fill="currentColor" />
          <circle cx="21" cy="23" r="4" fill="currentColor" />
          <circle cx="11" cy="23" r="4" fill="currentColor" />
          <circle cx="8" cy="13" r="4" fill="currentColor" />
          <circle cx="16" cy="16" r="3" fill="#f8e9dc" />
        </svg>
      ))}
      {showAmbient && balloonPieces.slice(0, profile.balloons).map((piece, index) => (
        <svg
          key={`balloon-${index}`}
          viewBox="0 0 32 52"
          className="poster-balloon"
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, color: piece.color }}
        >
          <path d="M16 2 C7 2 3 10 5 19 C7 28 12 32 16 32 C20 32 25 28 27 19 C29 10 25 2 16 2Z" fill="currentColor" />
          <path d="M13 32 16 37 19 32 M16 37 C12 41 20 44 16 50" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          <path d="M10 7 C7 10 7 15 8 18" fill="none" stroke="#fff" strokeLinecap="round" strokeOpacity=".7" strokeWidth="1.5" />
        </svg>
      ))}
      {showAmbient && sparklePieces.map((piece, index) => (
        <svg
          key={`sparkle-${index}`}
          viewBox="0 0 24 24"
          className="poster-sparkle"
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, color: palette[index % palette.length] }}
        >
          <path d="M12 0 14.8 9.2 24 12 14.8 14.8 12 24 9.2 14.8 0 12 9.2 9.2Z" fill="currentColor" />
        </svg>
      ))}
      {showAmbient && profile.laurel && (
        <svg viewBox="0 0 92 110" className="poster-laurel" style={{ color: palette[1] }}>
          <path d="M44 99 C13 78 7 46 20 14 M48 99 C78 78 84 46 72 14" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M17 26 Q5 17 8 8 Q20 10 23 20 M14 41 Q0 35 2 25 Q15 27 19 37 M18 57 Q4 54 4 44 Q17 43 23 53 M25 72 Q11 73 8 63 Q20 59 29 68 M34 86 Q21 91 15 83 Q25 75 36 81 M75 26 Q87 17 84 8 Q72 10 69 20 M78 41 Q92 35 90 25 Q77 27 73 37 M74 57 Q88 54 88 44 Q75 43 69 53 M67 72 Q81 73 84 63 Q72 59 63 68 M58 86 Q71 91 77 83 Q67 75 56 81" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        </svg>
      )}
      {showAmbient && profile.medal && (
        <svg viewBox="0 0 48 68" className="poster-medal" style={{ color: palette[1] }}>
          <path d="M12 32 7 61 24 52 41 61 36 32" fill="currentColor" opacity=".82" />
          <circle cx="24" cy="21" r="18" fill="#f6df98" stroke="currentColor" strokeWidth="2" />
          <path d="m24 8 3.2 8.2 8.8.6-6.8 5.6 2.2 8.6-7.4-4.7-7.4 4.7 2.2-8.6-6.8-5.6 8.8-.6Z" fill="currentColor" />
        </svg>
      )}
      {showFireworks && fireworkPieces.slice(0, profile.fireworks).map((piece, index) => (
        <svg
          key={`firework-${index}`}
          viewBox="0 0 100 100"
          className="poster-firework"
          style={{ left: piece.left, top: piece.top, animationDelay: piece.delay, color: palette[(index + 2) % palette.length] }}
        >
          <path
            d="M50 3V26 M50 74V97 M3 50H26 M74 50H97 M17 17 33 33 M67 67 83 83 M83 17 67 33 M33 67 17 83"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <circle cx="50" cy="50" r="5" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
