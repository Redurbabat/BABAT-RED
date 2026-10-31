import type { KalenderEvent } from "../../../../database/schema";
import { parseNaturalDate } from "./NaturalDateService";
import { kalenderTagesAbstand, lokalesKalenderDatum, terminStatus } from "./KalenderEventDetails";

export interface KalenderSuchfilter {
  datumssprache: boolean;
  von: string; bis: string; tag: string; person: string; ort: string;
  status: "" | "offen" | "erledigt" | "verpasst";
  prio: "" | "hoch" | "mittel" | "niedrig";
  nurNotizen: boolean; nurGanztag: boolean; minDauer: string; maxDauer: string;
}
export const LEERE_KALENDERSUCHE: KalenderSuchfilter = {
  datumssprache: false, von: "", bis: "", tag: "", person: "", ort: "", status: "", prio: "",
  nurNotizen: false, nurGanztag: false, minDauer: "", maxDauer: "",
};

const normal = (text: string) => text.normalize("NFC").toLocaleLowerCase("de-CH").trim();
/** Local, on-demand filtering only. Email addresses and URL fragments are not mentions. */
export function kalenderMarkierungen(text: string, zeichen: "#" | "@"): string[] {
  const pattern = new RegExp(`(?:^|[\\s([{,;])${zeichen}([\\p{L}\\d_-]+)`, "gu");
  return [...new Set([...text.normalize("NFC").matchAll(pattern)].map(match => normal(match[1])))];
}
export function parseSmartQuery(query: string, base: Date): { text: string; datum: string | null } {
  const text = query.trim();
  const parseDate = (phrase: string) => {
    const candidate = parseNaturalDate(phrase, base) || phrase;
    return lokalesKalenderDatum(candidate) ? candidate : null;
  };
  const datum = parseDate(text);
  if (datum) return { text: "", datum };
  const words = text.split(/\s+/);
  for (let count = Math.min(4, words.length - 1); count > 0; count--) {
    const suffix = words.slice(-count).join(" ");
    const parsed = parseDate(suffix);
    if (parsed) return { text: words.slice(0, -count).join(" "), datum: parsed };
  }
  return { text, datum: null };
}
/** Actual wall-clock duration only; absent end times are not invented as 30 minutes. */
export function bekannteTerminDauer(event: KalenderEvent): number | null {
  if (!event.time || !event.endTime) return null;
  const days = kalenderTagesAbstand(event.date, event.endDate || event.date);
  if (days === null) return null;
  const [sh, sm] = event.time.split(":").map(Number), [eh, em] = event.endTime.split(":").map(Number);
  const minutes = days * 1440 + eh * 60 + em - sh * 60 - sm;
  return Number.isFinite(minutes) && minutes >= 0 ? minutes : null;
}
export function sucheKalender(events: KalenderEvent[], query: string, filter: KalenderSuchfilter, base: Date): KalenderEvent[] {
  const parsed = filter.datumssprache ? parseSmartQuery(query, base) : { text: query, datum: null };
  const text = normal(parsed.text);
  return events.filter(event => {
    const end = event.endDate && event.endDate >= event.date ? event.endDate : event.date;
    if (text && !normal(`${event.title} ${event.ort} ${event.note}`).includes(text)) return false;
    if (parsed.datum && !(event.date <= parsed.datum && end >= parsed.datum)) return false;
    if (filter.von && end < filter.von || filter.bis && event.date > filter.bis) return false;
    if (filter.status && terminStatus(event) !== filter.status || filter.prio && event.prio !== filter.prio) return false;
    if (filter.ort && normal(event.ort) !== normal(filter.ort)) return false;
    const details = `${event.title}\n${event.note}`;
    if (filter.tag && !kalenderMarkierungen(details, "#").includes(normal(filter.tag.replace(/^#/, "")))) return false;
    if (filter.person && !kalenderMarkierungen(details, "@").includes(normal(filter.person.replace(/^@/, "")))) return false;
    if (filter.nurNotizen && !event.note.trim() || filter.nurGanztag && event.time) return false;
    if (filter.minDauer || filter.maxDauer) {
      const duration = bekannteTerminDauer(event);
      if (duration === null || filter.minDauer && duration < Number(filter.minDauer) || filter.maxDauer && duration > Number(filter.maxDauer)) return false;
    }
    return true;
  });
}
