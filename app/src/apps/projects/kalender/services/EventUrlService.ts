/**
 * EventUrlService — leichte Prüfung/Normalisierung für das optionale Link-Feld
 * an Kalender-Terminen. Kein RFC-Parser, nur genug, um offensichtlich kaputte
 * Eingaben abzufangen und Tippfreundlichkeit zu bieten (z. B. "zoom.us/j/123").
 *
 * Integrator-Hinweis: Diese Datei fasst schema.ts NICHT an. Angenommenes Feld
 * auf KalenderEvent (additiv/optional): `url?: string`.
 */

/**
 * Prüft, ob `url` mit http:// oder https:// beginnt und keine Leerzeichen
 * enthält. Kein vollständiger RFC-3986-Validator.
 */
export function istGueltigeUrl(url: string): boolean {
  const wert = url.trim();
  if (!wert) return false;
  if (/\s/.test(wert)) return false;
  return /^https?:\/\//i.test(wert);
}

/**
 * Trimmt Leerraum; ergänzt bei nicht-leerem Text ohne http(s)-Präfix ein
 * "https://" davor (best-effort Komfort für Eingaben wie "zoom.us/j/123").
 */
export function normalisiereUrl(url: string): string {
  const wert = url.trim();
  if (!wert) return "";
  if (/^https?:\/\//i.test(wert)) return wert;
  return `https://${wert}`;
}
