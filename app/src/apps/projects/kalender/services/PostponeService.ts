// RED Kalender — "Termin verschieben"-Schnellaktion (additiv, greift keine bestehende Logik an).
// Reine Datums-String-Arithmetik ("YYYY-MM-DD"), unabhängig von "jetzt"/Zeitzone.

/** Formatiert ein Date lokal als "YYYY-MM-DD" — bewusst NICHT toISOString() (UTC-Off-by-one-Gefahr). */
function iso(d: Date): string {
  const jahr = d.getFullYear();
  const monat = String(d.getMonth() + 1).padStart(2, "0");
  const tag = String(d.getDate()).padStart(2, "0");
  return `${jahr}-${monat}-${tag}`;
}

/**
 * Verschiebt ein ISO-Datum ("YYYY-MM-DD") um `anzahl` Einheiten.
 * - "tag": Kalendertage
 * - "woche": Kalendertage × 7
 * - "monat": Kalendermonate über `setMonth()` (JS-Rollover bei Monatslängen ist hier
 *   bewusst in Kauf genommen, z. B. 31. Jan + 1 Monat → 3. März)
 */
export function verschiebeDatum(
  datum: string,
  einheit: "tag" | "woche" | "monat",
  anzahl: number
): string {
  const [jahr, monat, tag] = datum.split("-").map(Number);
  const d = new Date(jahr, (monat || 1) - 1, tag || 1);

  if (einheit === "tag") {
    d.setDate(d.getDate() + anzahl);
  } else if (einheit === "woche") {
    d.setDate(d.getDate() + anzahl * 7);
  } else {
    d.setMonth(d.getMonth() + anzahl);
  }

  return iso(d);
}
