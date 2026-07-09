import type { DB, KalenderEvent } from "../../../../database/schema";

/**
 * RED Erinnerungen-Brücke (Projects/Kalender): leitet virtuelle Kalender-
 * Einträge für Erinnerungen rein AB — liest nur, verändert `db` und
 * `db.kalender` NIE.
 *
 * Erinnerung-Felder (siehe database/schema.ts, interface Erinnerung):
 *  - text: string      → Erinnerungstext, wird zum Titel
 *  - zeit: number      → Zeitpunkt als Epoch-Millisekunden, Quelle für date/time
 *  - repeat: "einmal" | "taeglich" | "woechentlich" → eigene Wiederhol-
 *    Semantik der Erinnerung, hier NICHT gemappt (out of scope); wir zeigen
 *    nur den konkreten gespeicherten Zeitpunkt als einmaligen Termin.
 *  - erledigt: boolean → erledigte Erinnerungen werden übersprungen
 *
 * Jeder Eintrag ist rein synthetisch (id-Präfix "erin_"), damit der Aufrufer
 * ihn von echten `db.kalender`-Einträgen unterscheiden und z. B. mit eigener
 * Farbe/Icon rendern kann.
 */
export function remindersAsEvents(db: DB): KalenderEvent[] {
  const erinnerungen = db.erinnerungen ?? [];
  const events: KalenderEvent[] = [];

  for (const e of erinnerungen) {
    if (e.erledigt) continue;
    if (!e.zeit) continue;

    const dt = new Date(e.zeit);
    if (Number.isNaN(dt.getTime())) continue;

    const pad = (n: number) => String(n).padStart(2, "0");
    const date = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    const time = `${pad(dt.getHours())}:${pad(dt.getMinutes())}`;

    events.push({
      id: `erin_${e.id}`,
      title: `🔔 ${e.text}`,
      date,
      endDate: date,
      time,
      endTime: "",
      ort: "",
      catId: "",
      recur: "none",
      recurUntil: "",
      note: "",
    });
  }

  return events;
}
