import type { KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "./KalenderService";
import { iso } from "../../../../utils/date";

/** Date-only values never pass through UTC parsing. Reject calendar overflow. */
export function lokalesKalenderDatum(wert: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(wert)) return null;
  const [jahr, monat, tag] = wert.split("-").map(Number);
  const datum = new Date(0);
  datum.setFullYear(jahr, monat - 1, tag);
  datum.setHours(0, 0, 0, 0);
  return datum.getFullYear() === jahr && datum.getMonth() === monat - 1 && datum.getDate() === tag ? datum : null;
}
export function serienAusnahmen(werte: readonly string[] | undefined): string[] {
  return [...new Set((Array.isArray(werte) ? werte : []).filter(d => typeof d === "string" && lokalesKalenderDatum(d)))].sort();
}
export function kalenderTagesAbstand(von: string, bis: string): number | null {
  const start = lokalesKalenderDatum(von), end = lokalesKalenderDatum(bis);
  if (!start || !end) return null;
  const tag = (d: Date) => {
    const utc = new Date(0);
    utc.setUTCFullYear(d.getFullYear(), d.getMonth(), d.getDate());
    utc.setUTCHours(0, 0, 0, 0);
    return utc.getTime() / 86400000;
  };
  return tag(end) - tag(start);
}
/** Expand a definition without leaving its original end date on later occurrences. */
export function terminVorkommen(event: KalenderEvent, date: string): KalenderEvent {
  const days = event.endDate ? kalenderTagesAbstand(event.date, event.endDate) : null;
  const end = lokalesKalenderDatum(date);
  if (days === null || days < 0 || !end) return { ...event, date };
  end.setDate(end.getDate() + days);
  return { ...event, date, endDate: iso(end) };
}
export function normalisiereTerminUrl(wert: string): string | null {
  if (!wert.trim()) return "";
  try {
    const text = wert.trim();
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export function terminStatus(event: Pick<KalenderEvent, "erledigt" | "status">): "offen" | "erledigt" | "verpasst" {
  return event.erledigt ? "erledigt" : event.status ?? "offen";
}
export function terminFarbe(event: Pick<KalenderEvent, "farbe">, kategorieFarbe: string): string {
  return event.farbe && /^#[\da-f]{6}$/i.test(event.farbe) ? event.farbe : kategorieFarbe;
}
/** Edit the stored definition, not an expanded occurrence. Clone nested data
 * so cancelling a draft cannot mutate the user's checklist or exceptions. */
export function terminEntwurf(events: KalenderEvent[], vorkommen: KalenderEvent): NeuesEvent | null {
  const original = events.find(e => e.id === vorkommen.id);
  if (!original) return null;
  const { id: _id, ...felder } = original;
  return structuredClone(felder);
}
export function terminFehler(event: NeuesEvent): string | null {
  if (!event.title.trim()) return "Bitte einen Titel eingeben.";
  if (!lokalesKalenderDatum(event.date)) return "Bitte ein gültiges Startdatum eingeben.";
  if (event.endDate && (!lokalesKalenderDatum(event.endDate) || event.endDate < event.date)) return "Das Enddatum darf nicht vor dem Start liegen.";
  if ([event.time, event.endTime].some(t => t && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t))) return "Bitte eine gültige Uhrzeit eingeben.";
  if (event.recurUntil && (!lokalesKalenderDatum(event.recurUntil) || event.recurUntil < event.date)) return "Das Serienende darf nicht vor dem Start liegen.";
  if (event.url && normalisiereTerminUrl(event.url) === null) return "Bitte einen HTTP-/HTTPS-Link ohne Zugangsdaten eingeben.";
  if (event.farbe && !/^#[\da-f]{6}$/i.test(event.farbe)) return "Die Terminfarbe benötigt das Format #rrggbb.";
  return null;
}
