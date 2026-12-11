export type PosterTheme = {
  id: string; canvas: string; canvasImage: string; overlayImage: string; bottomOverlayImage: string;
  heading: string; name: string; eyebrow: string; supporting: string;
  badgeBackground: string; badgeBorder: string; badgeText: string;
  noteBackground: string; noteOverlay: string; noteSurface: string; noteText: string; noteAccent: string; noteMuted: string;
};

export const posterThemeIds = ["rose", "sunset", "lavender", "midnight", "golden"] as const;
export type PosterThemeId = typeof posterThemeIds[number];

const colors: Record<PosterThemeId, {
  canvas: string; mid: string; end: string; heading: string; name: string; eyebrow: string; supporting: string;
  badgeBackground: string; badgeBorder: string; badgeText: string; noteSurface: string; noteEnd: string;
  noteText: string; noteAccent: string; noteMuted: string; dark: boolean;
}> = {
  rose: { canvas:"#f8e9e3", mid:"#f0d8d8", end:"#f4e3d2", heading:"#681d2a", name:"#681d2a", eyebrow:"#4c3030", supporting:"#4a3435", badgeBackground:"rgba(255,249,243,.72)", badgeBorder:"rgba(104,29,42,.65)", badgeText:"#681e2b", noteSurface:"#48282d", noteEnd:"#2b1e20", noteText:"#fffaf3", noteAccent:"#ead8b7", noteMuted:"#e8d7d2", dark:false },
  sunset: { canvas:"#fbe8d8", mid:"#f3c8ae", end:"#f7e3c8", heading:"#843c24", name:"#a74d32", eyebrow:"#77432f", supporting:"#5d4136", badgeBackground:"rgba(255,249,237,.78)", badgeBorder:"rgba(132,60,36,.62)", badgeText:"#843c24", noteSurface:"#69301f", noteEnd:"#3d221d", noteText:"#fff8ef", noteAccent:"#f3c78f", noteMuted:"#f1d9c7", dark:false },
  lavender: { canvas:"#f0ebf8", mid:"#ddd3ec", end:"#f1e6ef", heading:"#4a2e68", name:"#68458a", eyebrow:"#59446f", supporting:"#4b4056", badgeBackground:"rgba(252,249,255,.78)", badgeBorder:"rgba(93,62,128,.62)", badgeText:"#56366f", noteSurface:"#3c2b53", noteEnd:"#231f33", noteText:"#fcf9ff", noteAccent:"#e4d2f2", noteMuted:"#ded3e9", dark:false },
  midnight: { canvas:"#26344e", mid:"#172238", end:"#35435a", heading:"#fff1cf", name:"#e9c77e", eyebrow:"#f1dfb9", supporting:"#f0e7d5", badgeBackground:"rgba(20,32,52,.72)", badgeBorder:"rgba(233,199,126,.72)", badgeText:"#f5dfae", noteSurface:"#121d30", noteEnd:"#1c273b", noteText:"#fff8e8", noteAccent:"#e9c77e", noteMuted:"#d9dfeb", dark:true },
  golden: { canvas:"#faf1dc", mid:"#ead8ac", end:"#f6ead0", heading:"#5d4519", name:"#8a6522", eyebrow:"#65512c", supporting:"#50432b", badgeBackground:"rgba(255,251,239,.8)", badgeBorder:"rgba(115,83,27,.65)", badgeText:"#6c501d", noteSurface:"#463418", noteEnd:"#292319", noteText:"#fff9e9", noteAccent:"#e9cf8c", noteMuted:"#eee1c2", dark:false },
};

export function getPosterTheme(value: string | null | undefined): PosterTheme {
  const id = posterThemeIds.find((candidate) => candidate === value) ?? "rose";
  const color = colors[id];
  const canvasImage = `radial-gradient(ellipse at 82% 18%,rgba(255,255,255,.82),transparent 38%),radial-gradient(ellipse at 8% 78%,rgba(190,130,120,.2),transparent 34%),linear-gradient(132deg,${color.canvas} 0%,${color.mid} 52%,${color.end} 100%)`;
  const overlayImage = color.dark
    ? "linear-gradient(90deg,rgba(18,29,48,.48),rgba(18,29,48,.14) 52%,rgba(18,29,48,.28)),linear-gradient(180deg,rgba(18,29,48,.08) 28%,rgba(18,29,48,.2) 52%,rgba(18,29,48,.95))"
    : "linear-gradient(90deg,rgba(255,250,244,.56),rgba(255,250,244,.12) 52%,rgba(255,250,244,.2)),linear-gradient(180deg,rgba(255,250,244,.08) 28%,rgba(255,250,244,.12) 52%,rgba(255,250,244,.94))";
  const bottomOverlayImage = color.dark
    ? "linear-gradient(0deg,rgba(18,29,48,.98),rgba(18,29,48,.68) 52%,transparent)"
    : "linear-gradient(0deg,rgba(255,250,244,.97),rgba(255,250,244,.66) 52%,transparent)";
  const noteBackground = `linear-gradient(135deg,${color.noteSurface},${color.noteEnd})`;
  const noteOverlay = `linear-gradient(135deg,${color.noteSurface}e8,${color.noteEnd}cc)`;
  return {
    id, canvas: color.canvas, canvasImage, overlayImage, bottomOverlayImage,
    heading: color.heading, name: color.name, eyebrow: color.eyebrow, supporting: color.supporting,
    badgeBackground: color.badgeBackground, badgeBorder: color.badgeBorder, badgeText: color.badgeText,
    noteBackground, noteOverlay, noteSurface: color.noteSurface, noteText: color.noteText,
    noteAccent: color.noteAccent, noteMuted: color.noteMuted,
  };
}
