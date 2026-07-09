import type { KalenderEvent } from "../../../../database/schema";

export type NotizFilterModus = "alle" | "mit_notiz" | "ohne_notiz";

export function filterNachNotizModus(
  events: KalenderEvent[],
  modus: NotizFilterModus
): KalenderEvent[] {
  if (modus === "alle") return events;
  if (modus === "mit_notiz") {
    return events.filter((e) => !!e.note && e.note.trim().length > 0);
  }
  return events.filter((e) => !e.note || e.note.trim().length === 0);
}
