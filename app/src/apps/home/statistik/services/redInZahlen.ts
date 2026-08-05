import type { DB } from "../../../../database/schema";
import { calcStreak } from "../../../projects/gewohnheiten/services/GewohnheitenService";
import { badges } from "../../missionen/MissionService";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🌐 redInZahlen (50-Features R2 Welle 5) — 10 Gesamt-Kennzahlen über
 * alle Bereiche für die Statistik-Seite. Rein abgeleitet, kein Speicher.
 * ============================================================ */

export interface Zahl { icon: string; big: string; label: string }

export function redInZahlen(db: DB): Zahl[] {
  const r = leseRedOs(db);
  const notizen = (r.notizen ?? []).filter((n) => !n.vorlage).length;
  const beste = Math.max(0, ...(db.gewohnheiten ?? []).map((h) => calcStreak(h)));
  const buecher = (db.buecher ?? []).filter((b) => b.status === "gelesen").length;
  const zieleDone = (db.ziele ?? []).filter((z) => z.done).length;
  const badgesAlle = badges(db);
  const badgesErreicht = badgesAlle.filter((b) => b.erreicht).length;

  return [
    { icon: "🧠", big: String(notizen), label: "Notizen im Brain" },
    { icon: "🎴", big: String((db.flashcards ?? []).length), label: "Lernkarten" },
    { icon: "✅", big: String((db.gewohnheiten ?? []).length), label: "Gewohnheiten" },
    { icon: "🔥", big: String(beste), label: "Beste Serie (Tage)" },
    { icon: "🎯", big: String(zieleDone), label: "Ziele erreicht" },
    { icon: "📚", big: String(buecher), label: "Bücher gelesen" },
    { icon: "📇", big: String((db.kontakte ?? []).length), label: "Kontakte" },
    { icon: "📦", big: String((r.inventar ?? []).length), label: "Inventar-Gegenstände" },
    { icon: "📄", big: String((db.dokumente ?? []).length), label: "Dokumente" },
    { icon: "🏅", big: `${badgesErreicht}/${badgesAlle.length}`, label: "Abzeichen erreicht" },
  ];
}
