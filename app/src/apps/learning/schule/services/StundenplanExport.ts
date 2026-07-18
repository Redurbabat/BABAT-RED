/* ============================================================
 * 📤 Stundenplan-Export — reine Ableitungen für CSV + Kalender (.ics).
 * Schließt die Lücke: der Stundenplan hatte bislang keinen Export
 * (Hausaufgaben/To-Do/Prüfungen schon). Ohne Speicher/DOM → testbar.
 * Der ICS-Weg erzeugt EINZELNE Wochentermine der aktuellen Woche
 * (ladeIcsHerunter kennt keine Wiederholungsregel) mit konkreter
 * Datum-/Zeit-Zuordnung: Stunde n beginnt ca. (7+n) Uhr, 1 Lektion = 60 min
 * (dieselbe Annahme wie „jetzt"-Marker/Übersicht im Stundenplan).
 * ============================================================ */
import type { StundenplanEintrag } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/** Beginn einer Lektion als "HH:00" — Stunde 1 → "08:00", Stunde 8 → "15:00". */
export function stundenBeginn(stunde: number): string {
  return String(7 + stunde).padStart(2, "0") + ":00";
}

/** Ende einer Lektion (60 min) als "HH:00" — Stunde 1 → "09:00", Stunde 8 → "16:00". */
export function stundenEnde(stunde: number): string {
  return String(8 + stunde).padStart(2, "0") + ":00";
}

/** ISO-Datum des Montags der Woche, in der `d` liegt (lokale Tagesgrenze). */
export function montagIso(d: Date): string {
  const idx = (d.getDay() + 6) % 7; // Mo=0 … So=6
  return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - idx));
}

/** `n` Tage auf ein ISO-Datum addieren (lokal, mit Monats-/Jahresübertrag). */
export function addTage(isoDatum: string, n: number): string {
  const [y, m, tag] = isoDatum.split("-").map(Number);
  return iso(new Date(y, m - 1, tag + n));
}

/** Einträge nach Tag, dann Stunde sortiert (neue Kopie, Eingabe unverändert). */
function sortiert(eintraege: StundenplanEintrag[]): StundenplanEintrag[] {
  return [...eintraege].sort((a, b) => a.tag - b.tag || a.stunde - b.stunde);
}

/** CSV-Daten der Woche (Kopf + Zeilen) für ladeCsvHerunter. */
export function stundenplanCsvDaten(
  eintraege: StundenplanEintrag[],
  wochentage: string[],
): { kopf: string[]; zeilen: (string | number)[][] } {
  const kopf = ["Tag", "Stunde", "Fach", "Raum", "Lehrer"];
  const zeilen = sortiert(eintraege).map((e) => [
    wochentage[e.tag] ?? String(e.tag),
    e.stunde,
    e.name,
    e.raum,
    e.lehrer,
  ]);
  return { kopf, zeilen };
}

/** Kalender-Termine EINER Woche für ladeIcsHerunter (ab Montag `montag`). */
export function stundenplanWochenTermine(
  eintraege: StundenplanEintrag[],
  montag: string,
): { title: string; date: string; time: string; endTime: string; ort?: string }[] {
  return sortiert(eintraege).map((e) => ({
    title: e.lehrer ? `🕐 ${e.name} · ${e.lehrer}` : `🕐 ${e.name}`,
    date: addTage(montag, e.tag),
    time: stundenBeginn(e.stunde),
    endTime: stundenEnde(e.stunde),
    ort: e.raum || undefined,
  }));
}
