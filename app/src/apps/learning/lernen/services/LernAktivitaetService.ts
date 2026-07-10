import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔥 Lern-Aktivität (Phase 4): EINE Tages-Zählung für die Heatmap.
 * - zaehleKartenLernung: +1 je Karten-Antwort (SM-2 UND FSRS-Pfad),
 *   in-place via ros(db) — nur aus Mutatoren aufrufen. Kappe 400 Tage
 *   (Muster LEXIS lernVerlauf).
 * - lernAktivitaetProTag: rein lesend, rechnet Quiz-Antworten und den
 *   LEXIS-lernVerlauf (alle Sprachen) dazu — nichts wird doppelt
 *   gespeichert, die Heatmap aggregiert nur.
 * ============================================================ */

const KAPPE_TAGE = 400;

/** +1 Karten-Wiederholung heute. NUR innerhalb von update()-Mutatoren nutzen. */
export function zaehleKartenLernung(db: DB): void {
  const r = ros(db);
  if (!r.lernAktivitaet) r.lernAktivitaet = {};
  const heute = iso(new Date());
  r.lernAktivitaet[heute] = (r.lernAktivitaet[heute] ?? 0) + 1;
  const grenze = iso(new Date(Date.now() - KAPPE_TAGE * 86400000));
  for (const tag of Object.keys(r.lernAktivitaet)) if (tag < grenze) delete r.lernAktivitaet[tag];
}

/** Tages-Aktivität über alle Lernquellen: Karten + Quiz + LEXIS. Rein lesend. */
export function lernAktivitaetProTag(db: DB): Record<string, number> {
  const r = leseRedOs(db);
  const map: Record<string, number> = { ...(r.lernAktivitaet ?? {}) };
  for (const q of r.quizVerlauf ?? []) {
    if (q.datum) map[q.datum] = (map[q.datum] ?? 0) + Math.max(1, q.gesamt ?? 0);
  }
  for (const sp of Object.values(r.lexis?.sprachen ?? {})) {
    for (const [tag, n] of Object.entries(sp?.lernVerlauf ?? {})) {
      map[tag] = (map[tag] ?? 0) + (n ?? 0);
    }
  }
  return map;
}
