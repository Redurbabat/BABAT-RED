import type { CSSProperties } from "react";
import { Clock3 } from "lucide-react";
import type { KalenderEvent } from "../../../../database/schema";

interface EventChipProps {
  event: KalenderEvent;
  color: string;
  onClick: () => void;
  compact?: boolean;
}

export function EventChip({ event, color, onClick, compact }: EventChipProps) {
  return (
    <button
      className={compact ? "calendar-event-chip compact" : "calendar-event-chip"}
      onClick={(clickEvent) => {
        clickEvent.stopPropagation();
        onClick();
      }}
      title={`${event.time ? `${event.time} · ` : ""}${event.title}`}
      style={{ "--event-color": color } as CSSProperties}
    >
      <i />
      {event.time && !compact && <span className="calendar-event-time"><Clock3 size={11} />{event.time}</span>}
      <strong>{event.title}</strong>
    </button>
  );
}
