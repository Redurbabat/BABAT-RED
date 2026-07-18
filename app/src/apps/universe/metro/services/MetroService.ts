import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import type { TabId } from "../../../../app/redOsSpaces";
import { SPACES } from "../../../../registry/spaceRegistry";

/* ============================================================
 * Ⓜ RED Metro — deine Apps als U-Bahn-Netz.
 *
 * Statisches Liniennetz (die logischen Verbindungen zwischen den Spaces) +
 * eine abgeleitete „Aktivität" je Station aus echten Daten (bestimmt die
 * Stationsgröße). Rein lesend, kein Speicher.
 * ============================================================ */

export interface MetroStation { tab: TabId; label: string; }
export interface MetroLinie { id: string; name: string; farbe: string; stationen: MetroStation[]; }

/** 500er #237: Linienfarbe = Akzent der Leit-Domäne aus der Space-Registry
 * (EINE Farbquelle statt eigener Hex-Kopien — ändert sich der Space, folgt Metro). */
const spaceAkzent = (id: string, fallback: string) =>
  SPACES.find((s) => s.id === id)?.accent ?? fallback;

export const LINIEN: MetroLinie[] = [
  {
    id: "lernen", name: "Lern-Linie", farbe: spaceAkzent("learning", "#67e8f9"),
    stationen: [
      { tab: "dashboard", label: "Dashboard" },
      { tab: "learning", label: "Learning" },
      { tab: "recall", label: "Recall" },
      { tab: "path", label: "Path" },
      { tab: "lexis", label: "Lexis" },
      { tab: "exam", label: "Exam" },
    ],
  },
  {
    id: "leben", name: "Lebens-Linie", farbe: spaceAkzent("health", "#34d399"),
    stationen: [
      { tab: "dashboard", label: "Dashboard" },
      { tab: "health", label: "Health" },
      { tab: "finance", label: "Finance" },
      { tab: "projects", label: "Projects" },
      { tab: "alltag", label: "Alltag" },
      { tab: "intima", label: "Intima" },
    ],
  },
  {
    id: "wissen", name: "Wissens-Linie", farbe: spaceAkzent("knowledge", "#a78bfa"),
    stationen: [
      { tab: "dashboard", label: "Dashboard" },
      { tab: "knowledge", label: "Brain" },
      { tab: "memory", label: "Memory" },
      { tab: "discover", label: "Discover" },
      { tab: "realm", label: "Realm" },
      { tab: "atlas", label: "Atlas" },
    ],
  },
];

/** Alle Linien, die durch eine Station (Tab) verlaufen — für Umsteige-Hinweise. */
export function stationLinien(tab: TabId): MetroLinie[] {
  return LINIEN.filter((l) => l.stationen.some((s) => s.tab === tab));
}

/** 🔀 Umsteige-Stationen: Tabs auf ≥2 Linien (Knotenpunkte im Netz), meist
 * verbunden zuerst. Rein aus dem statischen Liniennetz abgeleitet. */
export function umsteigeStationen(): { tab: TabId; label: string; linien: number }[] {
  const zaehler = new Map<string, { label: string; linien: number }>();
  for (const l of LINIEN) for (const s of l.stationen) {
    const e = zaehler.get(s.tab) ?? { label: s.label, linien: 0 };
    e.linien++; zaehler.set(s.tab, e);
  }
  return [...zaehler.entries()]
    .filter(([, e]) => e.linien >= 2)
    .map(([tab, e]) => ({ tab: tab as TabId, label: e.label, linien: e.linien }))
    .sort((a, b) => b.linien - a.linien);
}

/** Grobe Aktivität je Station (Datenmenge) — bestimmt die Stationsgröße. */
export function metroAktivitaet(db: DB): Record<string, number> {
  const r = leseRedOs(db);
  return {
    dashboard: 1,
    learning: (db.faecher || []).length + (db.pruefungen || []).length,
    recall: (db.flashcards || []).length,
    path: (db.flashcards || []).length + (db.pruefungen || []).length,
    lexis: Object.keys(r.lexis?.sprachen || {}).length * 3,
    exam: (r.quizVerlauf || []).length,
    health: 4,
    finance: (db.finanzen?.eintraege || []).length,
    projects: (db.ziele || []).length,
    alltag: (db.einkaufsliste || []).length + (db.rezepte || []).length + (db.kontakte || []).length,
    intima: (r.intima?.gelesen || []).length,
    knowledge: (r.notizen || []).length,
    memory: 1,
    discover: 1,
    realm: (r.notizen || []).length,
    atlas: 1,
  };
}
