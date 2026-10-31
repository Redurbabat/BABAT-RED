/** LOKALE Tagesgrenze (YYYY-MM-DD) — für Tages-Keys IMMER diese Funktion
 * verwenden, NIE `toISOString().slice(0,10)` (das ist UTC: zwischen 00:00
 * und 02:00 CH-Zeit liefert es den Vortag → Streaks/Achsen verrutschen). */
export function iso(d: Date): string {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

export function fmtDate(d: string): string {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return `${day}.${m}.${y}`;
}

/** Zeit-Marker `@YYYY-MM-DD` (Future Memory + RED Loop) — EINE Muster-Quelle
 * gegen Drift. Als String, damit jede Stelle die passenden Flags selbst wählt:
 * Future Memory braucht `g` (alle Marker eines Notiz-Body), der Loop nicht
 * (erstes Datum je Zeile). NIE in beiden Dateien getrennt neu schreiben. */
export const DATUM_MARKER_SRC = "@(\\d{4}-\\d{2}-\\d{2})";

/** Erstes @YYYY-MM-DD einer einzelnen Zeile, oder null. */
export function findeDatumInZeile(zeile: string): string | null {
  const m = zeile.match(new RegExp(DATUM_MARKER_SRC));
  return m ? m[1] : null;
}

export function weekday(d: string): string {
  // Date-only values describe a LOCAL calendar day, not UTC midnight.
  const datum = new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00` : d);
  if (Number.isNaN(datum.getTime())) return "";
  // Date normalises impossible days (30 February); do not invent a weekday.
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && iso(datum) !== d) return "";
  return datum.toLocaleDateString("de-CH", { weekday: "long" });
}

const KU_MONATE = ["Çile", "Sibat", "Adar", "Nîsan", "Gulan", "Hezîran", "Tîrmeh", "Tebax", "Îlon", "Cotmeh", "Mijdar", "Berfanbar"];
const KU_WOCHENTAGE = ["Yekşem", "Duşem", "Sêşem", "Çarşem", "Pêncşem", "În", "Şemî"];

/** Datum in Kurmancî („Pêncşem, 10. Tîrmeh 2026") — 500er #2.
 * T12:00 verhindert, dass der UTC-Parser über die Tagesgrenze rutscht. */
export function fmtDateKu(d: string): string {
  if (!d) return "";
  const dt = new Date(d + "T12:00:00");
  return `${KU_WOCHENTAGE[dt.getDay()]}, ${dt.getDate()}. ${KU_MONATE[dt.getMonth()]} ${dt.getFullYear()}`;
}
