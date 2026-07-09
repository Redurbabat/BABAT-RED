import type { DB, KalenderEvent } from "../../../../database/schema";

/**
 * RED Ziele-Brücke (Projects/Kalender): leitet virtuelle Kalender-Einträge
 * für Ziel-Fristen rein AB — liest nur, verändert `db` und `db.kalender` NIE.
 *
 * Ziel-Felder (siehe database/schema.ts, interface Ziel):
 *  - txt: string        → Zieltitel
 *  - frist: string|null → Fristdatum (ISO), Quelle für date/endDate
 *  - done: boolean      → erledigt/erreicht, wird übersprungen
 *
 * Jeder Eintrag ist rein synthetisch (id-Präfix "ziel_"), damit der
 * Aufrufer ihn von echten `db.kalender`-Einträgen unterscheiden und
 * z. B. mit eigener Farbe/Icon rendern kann.
 */
export function goalDeadlinesAsEvents(db: DB): KalenderEvent[] {
  const ziele = db.ziele ?? [];
  const events: KalenderEvent[] = [];

  for (const ziel of ziele) {
    if (ziel.done) continue;
    if (!ziel.frist) continue;

    events.push({
      id: `ziel_${ziel.id}`,
      title: `🎯 Ziel-Frist: ${ziel.txt}`,
      date: ziel.frist,
      endDate: ziel.frist,
      time: "",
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
