import type { KalenderEvent } from "../../../../database/schema";
import { NextEventWidget } from "./NextEventWidget";
import { EventCountdownWidget } from "./EventCountdownWidget";
import { AnniversaryCounterWidget } from "./AnniversaryCounterWidget";
import { AllDayEventBadge } from "./AllDayEventBadge";

interface UpcomingEventExtrasProps {
  naechstesEvent: KalenderEvent | null;
  originalEvent: KalenderEvent | null;
  onClick: (event: KalenderEvent) => void;
}

/** Bündelt die "nächster Termin"-Widgets (Karte/Countdown/Jubiläum), damit KalenderView.tsx schlank bleibt. */
export function UpcomingEventExtras({ naechstesEvent, originalEvent, onClick }: UpcomingEventExtrasProps) {
  return (
    <>
      <NextEventWidget naechstesEvent={naechstesEvent} onClick={onClick} />
      {naechstesEvent && <AllDayEventBadge event={naechstesEvent} />}
      {naechstesEvent && (
        <EventCountdownWidget eventName={naechstesEvent.title} zielDatum={naechstesEvent.date} zielZeit={naechstesEvent.time || undefined} />
      )}
      {naechstesEvent && originalEvent && (
        <AnniversaryCounterWidget event={originalEvent} zielJahr={Number(naechstesEvent.date.slice(0, 4))} />
      )}
    </>
  );
}
