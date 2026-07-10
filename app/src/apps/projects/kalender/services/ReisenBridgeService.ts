import type { DB, KalenderEvent } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * ✈️ Reisen-Brücke (500er #312) — Reisetage blocken den Kalender
 * sichtbar. REIN lesend/abgeleitet (Muster Geburtstags-/Finanzen-
 * Brücke): schreibt nie in db.kalender, Präfix `reise_`.
 * ============================================================ */

export function reisenAsEvents(db: DB): KalenderEvent[] {
  return (leseRedOs(db).reisen || [])
    .filter((r) => r.von && r.bis && r.von <= r.bis)
    .map((r) => ({
      id: `reise_${r.id}`,
      title: `✈️ ${r.titel}${r.ziel ? ` (${r.ziel})` : ""}`,
      date: r.von,
      endDate: r.bis,
      time: "",
      endTime: "",
      ort: r.ziel || "",
      catId: "",
      recur: "none" as const,
      recurUntil: "",
      note: "Reise — geplant im Bereich Reisen.",
    }));
}
