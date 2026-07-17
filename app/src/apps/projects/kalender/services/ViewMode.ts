export type ViewMode = "cockpit" | "tag" | "woche" | "monat" | "jahr" | "agenda" | "board" | "statistik";

export const VIEW_LABELS: Record<ViewMode, string> = {
  cockpit: "Cockpit",
  tag: "Tag",
  woche: "Woche",
  monat: "Monat",
  jahr: "Jahr",
  agenda: "Agenda",
  board: "Board",
  statistik: "Statistik",
};
