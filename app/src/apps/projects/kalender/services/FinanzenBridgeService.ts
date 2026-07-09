import type { DB, KalenderEvent } from "../../../../database/schema";
import { kredite, faelligkeitsdatum, monatsrate, addMonthsClamped } from "../../../finance/finanzen/services/KreditService";
import { erkenneAbos } from "../../../finance/budget/services/BudgetService";

/**
 * RED Finanzen-Brücke (Projects/Kalender): leitet virtuelle Kalender-Einträge
 * für Kreditraten und erkannte Abo-Zahlungen rein AB — liest nur, schreibt NIE
 * in `db.kalender`. Muster wie ZieleBridgeService/GeburtstagsBridgeService.
 * Anders als bei Geburtstagen/Zielen sind die Termine hier potenziell
 * monatlich wiederkehrend über einen langen Zeitraum (Kredit-Laufzeit,
 * unbegrenzte Abos) — deshalb `from`/`to`-Bereich als Parameter statt
 * `recur`-Feld zu nutzen (KalenderView filtert Brücken-Events nicht über
 * expandEvents, siehe KalenderView.tsx `verbunden`).
 */

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Fällige Kreditraten im Zeitraum [from, to] (ISO-Daten, inklusiv). */
export function kreditRatenAsEvents(db: DB, from: string, to: string): KalenderEvent[] {
  const out: KalenderEvent[] = [];
  for (const k of kredite(db)) {
    if (k.archiviert) continue;
    const rate = Math.round(monatsrate(k));
    for (let nr = 1; nr <= k.laufzeitMonate; nr++) {
      const datum = faelligkeitsdatum(k, nr);
      if (datum < from) continue;
      if (datum > to) break; // Raten sind monoton aufsteigend sortiert
      out.push({
        id: `kreditrate_${k.id}_${nr}`,
        title: `💳 Kreditrate: ${k.name} (${rate} CHF)`,
        date: datum,
        endDate: datum,
        time: "",
        endTime: "",
        ort: "",
        catId: "",
        recur: "none",
        recurUntil: "",
        note: "",
      });
    }
  }
  return out;
}

/** Erwartete Abo-/Fixkosten-Zahlungen im Zeitraum [from, to], projiziert vom
 * Tag-des-Monats der letzten tatsächlich erfassten Buchung der Gruppe. */
export function aboZahlungenAsEvents(db: DB, from: string, to: string): KalenderEvent[] {
  const out: KalenderEvent[] = [];
  for (const abo of erkenneAbos(db)) {
    if (!abo.letzteDatum) continue;
    let datum = abo.letzteDatum;
    let guard = 0;
    // Von der letzten bekannten Buchung monatlich vorwärts bis in den sichtbaren Bereich.
    while (datum < from && guard < 600) { datum = addMonthsClamped(datum, 1); guard++; }
    while (datum <= to && guard < 600) {
      out.push({
        id: `abo_${slug(abo.bezeichnung)}_${datum}`,
        title: `🔁 ${abo.bezeichnung.charAt(0).toUpperCase()}${abo.bezeichnung.slice(1)} (${abo.betrag} CHF)`,
        date: datum,
        endDate: datum,
        time: "",
        endTime: "",
        ort: "",
        catId: "",
        recur: "none",
        recurUntil: "",
        note: "",
      });
      datum = addMonthsClamped(datum, 1);
      guard++;
    }
  }
  return out;
}
