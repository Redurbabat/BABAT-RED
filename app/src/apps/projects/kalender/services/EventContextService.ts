import type { KalenderEvent } from "../../../../database/schema";
import { alleTagsEines } from "./TagExtractionService";

export type VerknuepfungsGrund =
  | "gleicher_tag"
  | "gleiche_kategorie"
  | "gemeinsamer_tag";

export interface VerknuepfterTermin {
  event: KalenderEvent;
  grund: VerknuepfungsGrund;
}

/**
 * Findet mit dem ausgewaehlten Termin verknuepfte Termine aus allen Events:
 * Prioritaet 1) gleicher Tag, 2) gleiche Kategorie, 3) gemeinsamer #Hashtag.
 * Jedes Event erscheint hoechstens einmal (mit seinem hoechstpriorisierten Grund).
 */
export function findeVerknuepfungen(
  ausgewaehlt: KalenderEvent,
  alleEvents: KalenderEvent[],
  max = 8,
): VerknuepfterTermin[] {
  const andere = alleEvents.filter((e) => e.id !== ausgewaehlt.id);
  const ausgewaehlteTags = alleTagsEines(ausgewaehlt);

  const ergebnis: VerknuepfterTermin[] = [];
  const gesehen = new Set<string>();

  const fuegeHinzu = (event: KalenderEvent, grund: VerknuepfungsGrund) => {
    if (gesehen.has(event.id)) return;
    if (ergebnis.length >= max) return;
    gesehen.add(event.id);
    ergebnis.push({ event, grund });
  };

  for (const event of andere) {
    if (event.date === ausgewaehlt.date) {
      fuegeHinzu(event, "gleicher_tag");
    }
  }

  for (const event of andere) {
    if (ausgewaehlt.catId && event.catId === ausgewaehlt.catId) {
      fuegeHinzu(event, "gleiche_kategorie");
    }
  }

  if (ausgewaehlteTags.length > 0) {
    for (const event of andere) {
      const tags = alleTagsEines(event);
      if (tags.some((t) => ausgewaehlteTags.includes(t))) {
        fuegeHinzu(event, "gemeinsamer_tag");
      }
    }
  }

  return ergebnis.slice(0, max);
}
