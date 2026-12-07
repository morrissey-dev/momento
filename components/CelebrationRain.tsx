"use client";

const emojis = ["🎂", "🎉", "🍰", "🥳"];
const pieces = Array.from({ length: 24 }, (_, index) => ({
  emoji: emojis[index % emojis.length],
  left: `${(index * 41 + 5) % 92}%`,
  delay: `${(index % 7) * 0.2}s`,
  duration: `${8.5 + (index % 4) * 0.1}s`,
}));

export default function CelebrationRain({ className }: { className: string }) {
  return <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
    {pieces.map((piece, index) => <span
      key={index}
      className="moment-fall absolute -top-16 select-none text-3xl sm:text-5xl"
      style={{ left: piece.left, animationDelay: piece.delay, animationDuration: piece.duration }}
    >{piece.emoji}</span>)}
  </div>;
}
