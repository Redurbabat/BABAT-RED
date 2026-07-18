import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { DATUM_MARKER_SRC, iso } from "../../../../utils/date";

/* ============================================================
 * 🔮 Future Memory (Vision #7) — Nachrichten an dein zukünftiges Ich.
 * Schreibe in eine Notiz einen Zeit-Marker `@YYYY-MM-DD` (Datum in der Zukunft).
 * RED holt die Notiz genau dann wieder hervor. Rein lokal, deterministisch —
 * KEIN neuer Speicher (leitet aus vorhandenen redOs.notizen ab).
 * ============================================================ */

// Global (alle Marker eines Notiz-Body) — Muster aus der EINEN Quelle
// (utils/date), damit Loop + Future Memory nie auseinanderdriften.
const MARKER = new RegExp(DATUM_MARKER_SRC, "g");

export interface Zukunftsnachricht {
  notiz: WissenNotiz;
  datum: string;        // YYYY-MM-DD des Markers
  faellig: boolean;     // Datum <= heute
  tageBis: number;      // negativ = überfällig, 0 = heute, positiv = kommt noch
  text: string;         // Kern der Notiz ohne Marker
}

const heuteIso = (h: Date) => iso(h); /* Tagesgrenze LOKAL — wie Loop (Review-Fix W7) */
function tageDiff(a: string, b: string): number {
  const da = Date.parse(a + "T00:00:00Z");
  const db = Date.parse(b + "T00:00:00Z");
  if (Number.isNaN(da) || Number.isNaN(db)) return 0;
  return Math.round((da - db) / 86_400_000);
}

export function findeZukunftsnachrichten(db: DB, heute: Date = new Date()): {
  faellig: Zukunftsnachricht[];
  kommend: Zukunftsnachricht[];
} {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const heuteS = heuteIso(heute);
  const alle: Zukunftsnachricht[] = [];

  for (const n of notizen) {
    const marker = [...n.inhalt.matchAll(MARKER)].map((m) => m[1]);
    if (!marker.length) continue;
    // Nur Marker, die NACH Erstellung der Notiz liegen (echte Nachricht in die Zukunft).
    const erstellt = (n.erstellt || "").slice(0, 10);
    for (const datum of new Set(marker)) {
      if (erstellt && datum <= erstellt) continue;
      const bis = tageDiff(datum, heuteS);
      alle.push({
        notiz: n,
        datum,
        faellig: bis <= 0,
        tageBis: bis,
        text: n.inhalt.replace(MARKER, "").replace(/\s+/g, " ").trim().slice(0, 240),
      });
    }
  }

  const faellig = alle.filter((z) => z.faellig).sort((a, b) => b.datum.localeCompare(a.datum));
  const kommend = alle.filter((z) => !z.faellig).sort((a, b) => a.datum.localeCompare(b.datum));
  return { faellig, kommend };
}
