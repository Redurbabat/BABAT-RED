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

/** "YYYY-MM-DD" als LOKALE Mitternacht parsen (500er #321) — Gegenstück zu
 * iso(). `new Date("YYYY-MM-DD")` parst UTC: westlich von UTC wäre das der
 * Vortag → Kalender-Raster verrutscht. IMMER diese Funktion für Tages-Keys. */
export function parseIso(d: string): Date {
  const [y, m, t] = (d || "").split("-").map(Number);
  return new Date(y || 1970, (m || 1) - 1, t || 1);
}

export function weekday(d: string): string {
  return parseIso(d).toLocaleDateString("de-DE", { weekday: "long" });
}
