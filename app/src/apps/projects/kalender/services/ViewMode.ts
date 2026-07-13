export type ViewMode = "cockpit" | "tag" | "woche" | "monat" | "jahr" | "agenda" | "statistik";

export const VIEW_LABELS: Record<ViewMode, string> = {
  cockpit: "Cockpit",
  tag: "Tag",
  woche: "Woche",
  monat: "Monat",
  jahr: "Jahr",
  agenda: "Agenda",
  statistik: "Statistik",
};
