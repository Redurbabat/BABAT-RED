/**
 * RED Kalender — Erinnerungs-Vorlaufzeit pro Termin.
 *
 * Angenommenes Schema-Feld (vom Integrator in KalenderEvent zu ergänzen):
 *   erinnerungMin?: number
 * (Minuten vor Terminbeginn; 0/undefined = keine Erinnerung.)
 *
 * ⚠️ Namenshinweis: `ReminderLeadTimeService.ts` existiert im Ordner bereits
 * (Text-Vorschlags-Engine `schlageErinnerungenVor`, verdrahtet in
 * DayExtras2.tsx/ReminderLeadTimeWidget.tsx) — andere Aufgabe, anderes API.
 * Um diese laufende Integration nicht zu überschreiben, heißt dieser Baustein
 * bewusst `EventReminderService`/`ReminderPicker`.
 *
 * Rein deterministisch, keine eigene Persistenz — arbeitet nur mit den
 * übergebenen date/time-Strings.
 */

/** Auswahl-Optionen für den ReminderPicker. */
export const ERINNERUNGS_OPTIONEN: { label: string; minuten: number }[] = [
  { label: "Keine", minuten: 0 },
  { label: "5 Minuten vorher", minuten: 5 },
  { label: "15 Minuten vorher", minuten: 15 },
  { label: "30 Minuten vorher", minuten: 30 },
  { label: "1 Stunde vorher", minuten: 60 },
  { label: "1 Tag vorher", minuten: 1440 },
];

/**
 * Verschiebt ein "YYYY-MM-DD"-Datum um `tage` Tage (kann negativ sein).
 * Nur für Formatierungszwecke gedacht (kein "jetzt"-Bezug).
 */
function verschiebeDatum(datum: string, tage: number): string {
  const d = new Date(datum + "T00:00:00");
  d.setDate(d.getDate() + tage);
  const jahr = d.getFullYear();
  const monat = String(d.getMonth() + 1).padStart(2, "0");
  const tag = String(d.getDate()).padStart(2, "0");
  return `${jahr}-${monat}-${tag}`;
}

/**
 * Berechnet Datum + Uhrzeit, zu der eine Erinnerung ausgelöst werden soll:
 * Termin-Datum/-Zeit minus `erinnerungMin` Minuten.
 *
 * Gibt null zurück, wenn:
 * - keine Uhrzeit gesetzt ist (ganztägige Termine haben keinen sinnvollen
 *   Erinnerungs-Zeitpunkt), oder
 * - erinnerungMin 0 (oder nicht positiv) ist.
 */
export function berechneErinnerungszeit(
  datum: string,
  zeit: string | undefined,
  erinnerungMin: number
): { datum: string; zeit: string } | null {
  if (!zeit) return null;
  if (!erinnerungMin || erinnerungMin <= 0) return null;

  const [stundeStr, minuteStr] = zeit.split(":");
  const stunde = Number(stundeStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(stunde) || Number.isNaN(minute)) return null;

  const gesamtMinutenDesTages = stunde * 60 + minute;
  let neueMinutenDesTages = gesamtMinutenDesTages - erinnerungMin;

  let tagesVerschiebung = 0;
  const minutenProTag = 24 * 60;
  while (neueMinutenDesTages < 0) {
    neueMinutenDesTages += minutenProTag;
    tagesVerschiebung -= 1;
  }

  const neueStunde = Math.floor(neueMinutenDesTages / 60);
  const neueMinute = neueMinutenDesTages % 60;

  const neuesDatum =
    tagesVerschiebung !== 0 ? verschiebeDatum(datum, tagesVerschiebung) : datum;
  const neueZeit = `${String(neueStunde).padStart(2, "0")}:${String(neueMinute).padStart(2, "0")}`;

  return { datum: neuesDatum, zeit: neueZeit };
}
