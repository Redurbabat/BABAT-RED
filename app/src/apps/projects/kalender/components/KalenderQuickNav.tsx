import type { KalenderEvent } from "../../../../database/schema";
import { JumpToEventBar } from "./JumpToEventBar";
import { WeekJumpBar } from "./WeekJumpBar";

interface KalenderQuickNavProps {
  alleEvents: KalenderEvent[];
  jahr: number;
  onJumpToEvent: (event: KalenderEvent) => void;
  onJumpToWeek: (dateIso: string) => void;
}

/** Bündelt Runde-10-Schnellnavigation: Termin- und KW-Sprung. */
export function KalenderQuickNav({ alleEvents, jahr, onJumpToEvent, onJumpToWeek }: KalenderQuickNavProps) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <JumpToEventBar alleEvents={alleEvents} onJump={onJumpToEvent} />
      <WeekJumpBar jahr={jahr} onJump={onJumpToWeek} />
    </div>
  );
}
