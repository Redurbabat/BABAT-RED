/** LOKALE Tagesgrenze (YYYY-MM-DD) — für Tages-Keys IMMER diese Funktion
 * verwenden, NIE `toISOString().slice(0,10)` (das ist UTC: zwischen 00:00
 * und 02:00 CH-Zeit liefert es den Vortag → Streaks/Achsen verrutschen). */
export function iso(d: Date): string {
  // Invalid-Date-Schutz: ein korruptes Datum (z. B. aus einem beschädigten
  // Import) ergäbe sonst "NaN-NaN-NaN" und würde als Tages-Key/gerenderter
  // Text durch die App wandern. Fester, gültiger Sentinel statt NaN — matcht
  // nie „heute", verfälscht also keine Streaks/Zähler nach oben.
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return "1970-01-01";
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

export function weekday(d: string): string {
  const dt = new Date(d);
  // Invalid-Date-Schutz: sonst rendert „Invalid Date" in Achsen/Labels.
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("de-DE", { weekday: "long" });
}
