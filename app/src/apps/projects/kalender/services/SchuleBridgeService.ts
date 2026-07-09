import type { DB, KalenderEvent } from "../../../../database/schema";
import { anstehendePruefungen } from "../../../learning/lernen/services/LernenService";

/* ============================================================
 * RED Kalender ↔ Schule — Brücke.
 *
 * Quelle: `db.pruefungen` (PruefungEintrag: id/fachId/titel/date/gew), gelesen
 * über `anstehendePruefungen()` (LernenService) — das ist das einzige Feld im
 * ganzen Schema mit einem echten, bestätigten FUTURE-Prüfungsdatum (`date`,
 * ISO-String). Geprüft und verworfen: RedExam/PathService liefern nur
 * abgeleitete Countdown-Zahlen (`inTagen`) bzw. Text, keine eigenen Daten.
 *
 * Rein lesend: erzeugt VIRTUELLE Kalender-Einträge, schreibt NIE in
 * `db.kalender`. ============================================================ */

/** Leitet aus anstehenden Prüfungen virtuelle Kalender-Events ab (nur lesend). */
export function examEventsAsEvents(db: DB): KalenderEvent[] {
  return anstehendePruefungen(db).map((p): KalenderEvent => ({
    id: `exam_${p.id}`,
    title: `📝 Prüfung: ${p.fachName || p.titel}`,
    date: p.date,
    endDate: p.date,
    time: "",
    endTime: "",
    ort: "",
    catId: "",
    recur: "none",
    recurUntil: "",
    note: "",
  }));
}
