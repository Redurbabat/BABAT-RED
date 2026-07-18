import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * ✨ Entdeckung — der gemeinsame Typ aller Tages-Insight-Quellen.
 * In eine eigene Datei gezogen, damit DiscoverService UND AlltagInsights
 * ihn ohne Zirkularität teilen. Reine Typen (REGEL 10).
 * ============================================================ */

export type EntdeckungTyp =
  | "faellig"
  | "luecke"
  | "ziel"
  | "statistik"
  | "person"
  | "reise"
  | "business";

export interface Entdeckung {
  typ: EntdeckungTyp;
  icon: string;
  titel: string;
  detail: string;
  zielTab: TabId;
  prio: number; // kleiner = wichtiger
}
