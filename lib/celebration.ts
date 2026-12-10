export const celebrationIntensityOptions = [
  { value: "elegant", label: "Elegant", description: "Soft petals and gentle sparkles." },
  { value: "festive", label: "Festive", description: "Ribbons, confetti, and occasion details." },
  { value: "grand", label: "Grand celebration", description: "A fuller reveal with coordinated fireworks." },
] as const;

export type CelebrationIntensity = typeof celebrationIntensityOptions[number]["value"];

type IntensityProfile = {
  ribbons: number;
  confetti: number;
  fireworks: number;
  petals: number;
  balloons: number;
};

const profiles: Record<CelebrationIntensity, IntensityProfile> = {
  elegant: { ribbons: 0, confetti: 2, fireworks: 0, petals: 3, balloons: 0 },
  festive: { ribbons: 8, confetti: 10, fireworks: 1, petals: 5, balloons: 3 },
  grand: { ribbons: 16, confetti: 20, fireworks: 3, petals: 8, balloons: 5 },
};

export function normalizeCelebrationIntensity(value: string | null | undefined): CelebrationIntensity {
  return value === "elegant" || value === "grand" ? value : "festive";
}

export function getOccasionEffectProfile(occasion: string, intensity: CelebrationIntensity): IntensityProfile & {
  flowers: boolean;
  laurel: boolean;
  medal: boolean;
} {
  const kind = occasion.trim().toLowerCase();
  const intensityProfile = profiles[intensity];
  const hasRibbons = ["birthday", "graduation", "achievement", "friendship", "farewell", "congratulations"].includes(kind);
  const hasConfetti = ["birthday", "graduation", "achievement", "friendship", "congratulations"].includes(kind);
  const hasPetals = ["birthday", "appreciation", "farewell", "just because"].includes(kind);
  const hasFireworks = ["birthday", "achievement", "congratulations"].includes(kind);

  return {
    ribbons: hasRibbons ? intensityProfile.ribbons : 0,
    confetti: hasConfetti ? intensityProfile.confetti : 0,
    fireworks: hasFireworks ? intensityProfile.fireworks : 0,
    petals: hasPetals ? intensityProfile.petals : 0,
    balloons: kind === "birthday" ? intensityProfile.balloons : 0,
    flowers: hasPetals,
    laurel: kind === "graduation" || kind === "achievement",
    medal: kind === "achievement",
  };
}
