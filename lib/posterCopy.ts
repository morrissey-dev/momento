export type PosterCopy = {
  topHeading: string;
  supportingMessage: string;
};

const posterCopyByOccasion: Record<string, PosterCopy> = {
  birthday: {
    topHeading: "JOY, PEACE & BLESSING",
    supportingMessage: "May this year bring you happiness, success, good health, and joy.",
  },
  graduation: {
    topHeading: "A NEW CHAPTER BEGINS",
    supportingMessage: "May your hard work open the way to wonderful things ahead.",
  },
  achievement: {
    topHeading: "A MOMENT TO CELEBRATE",
    supportingMessage: "Your dedication brought you here. Keep reaching higher.",
  },
  appreciation: {
    topHeading: "WITH GRATITUDE",
    supportingMessage: "Thank you for the kindness and care you bring to every day.",
  },
  friendship: {
    topHeading: "SO GLAD WE FOUND EACH OTHER",
    supportingMessage: "Life is brighter with a friend like you by my side.",
  },
  farewell: {
    topHeading: "UNTIL WE MEET AGAIN",
    supportingMessage: "May your next chapter bring growth, joy and new adventures.",
  },
  congratulations: {
    topHeading: "WHAT A WONDERFUL MOMENT",
    supportingMessage: "Celebrate everything it took to get here.",
  },
  "just because": {
    topHeading: "A LITTLE SOMETHING JUST FOR YOU",
    supportingMessage: "No occasion needed to remind you how much you matter.",
  },
};

export function getPosterCopyDefaults(occasion: string): PosterCopy {
  return posterCopyByOccasion[occasion.trim().toLowerCase()] || {
    topHeading: "",
    supportingMessage: "",
  };
}
