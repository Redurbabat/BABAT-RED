export type ViewMode = "cockpit" | "tag" | "woche" | "monat" | "jahr" | "agenda" | "board" | "timeline" | "statistik";

export const VIEW_LABELS: Record<ViewMode, string> = {
  cockpit: "Cockpit",
  tag: "Tag",
  woche: "Woche",
  monat: "Monat",
  jahr: "Jahr",
  agenda: "Agenda",
  board: "Board",
  timeline: "Timeline",
  statistik: "Statistik",
};
