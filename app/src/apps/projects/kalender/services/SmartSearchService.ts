import type { KalenderEvent } from "../../../../database/schema";
import { parseNaturalDate } from "./NaturalDateService";

export interface SmartSuchAnfrage {
  text: string;
  datum: string | null;
}

/**
 * Zerlegt eine Freitext-Suche in Text-Teil + optionalen Datumsfilter.
 * Erst wird die GANZE Anfrage als Datumsphrase versucht (z.B. "nächsten Freitag"),
 * danach werden die letzten 1-4 Wörter als Suffix-Datumsphrase geprüft
 * (z.B. "Zahnarzt nächsten Freitag" -> text="Zahnarzt", datum=…).
 */
export function parseSmartQuery(query: string, base: Date): SmartSuchAnfrage {
  const trimmed = query.trim();
  if (!trimmed) return { text: "", datum: null };

  const ganzeAnfrage = parseNaturalDate(trimmed, base);
  if (ganzeAnfrage) return { text: "", datum: ganzeAnfrage };

  const woerter = trimmed.split(/\s+/);
  const maxSuffix = Math.min(4, woerter.length - 1);
  for (let n = maxSuffix; n >= 1; n--) {
    const suffix = woerter.slice(woerter.length - n).join(" ");
    const datum = parseNaturalDate(suffix, base);
    if (datum) {
      const text = woerter.slice(0, woerter.length - n).join(" ").trim();
      return { text, datum };
    }
  }

  return { text: trimmed, datum: null };
}

/** Filtert Termine nach Text (Titel/Ort/Notiz, case-insensitiv) und/oder exaktem Datum. */
export function filterBySmartQuery(
  events: KalenderEvent[],
  anfrage: SmartSuchAnfrage
): KalenderEvent[] {
  const text = anfrage.text.trim().toLowerCase();
  return events.filter((event) => {
    if (text) {
      const haystack = `${event.title} ${event.ort} ${event.note}`.toLowerCase();
      if (!haystack.includes(text)) return false;
    }
    if (anfrage.datum) {
      if (event.date !== anfrage.datum) return false;
    }
    return true;
  });
}
