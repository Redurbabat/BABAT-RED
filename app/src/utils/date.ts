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

export function weekday(d: string): string {
  return new Date(d).toLocaleDateString("de-DE", { weekday: "long" });
}
