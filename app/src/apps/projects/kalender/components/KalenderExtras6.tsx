import type { TagesRandTermine } from "../services/DayBoundaryEventsService";
import type { StundenVorschlag } from "../services/SchedulingSuggestionService";
import { DayBoundaryEventsWidget } from "./DayBoundaryEventsWidget";
import { SchedulingSuggestionWidget } from "./SchedulingSuggestionWidget";

interface KalenderExtras6Props {
  tagesRandTermine: TagesRandTermine;
  freiesteStunde: StundenVorschlag | null;
}

/** Bündelt Runde-9-Tagesansicht-Widgets: erster/letzter Termin, freieste Stunde. */
export function KalenderExtras6({ tagesRandTermine, freiesteStunde }: KalenderExtras6Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <DayBoundaryEventsWidget termine={tagesRandTermine} />
      <SchedulingSuggestionWidget vorschlag={freiesteStunde} />
    </div>
  );
}
