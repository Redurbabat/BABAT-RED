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
      onClick={(ev) => {
        ev.stopPropagation();
        onClick();
      }}
      title={event.title}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        width: "100%",
        textAlign: "left",
        border: "none",
        borderRadius: 6,
        padding: compact ? "1px 5px" : "3px 6px",
        marginBottom: 2,
        background: color + "22",
        color: "inherit",
        fontSize: compact ? 11 : 12,
        cursor: "pointer",
        overflow: "hidden",
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
      {event.time && !compact && <span style={{ opacity: 0.7, flexShrink: 0 }}>{event.time}</span>}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.title}</span>
    </button>
  );
}
