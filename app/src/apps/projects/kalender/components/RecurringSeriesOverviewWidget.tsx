import type { KalenderEvent } from "../../../../database/schema";
import type { SerienEintrag } from "../services/RecurringSeriesOverviewService";

export function RecurringSeriesOverviewWidget({
  serien,
  onSelect,
}: {
  serien: SerienEintrag[];
  onSelect: (event: KalenderEvent) => void;
}) {
  if (serien.length === 0) return null;

  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 12,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ fontWeight: 600, fontSize: 14, opacity: 0.85 }}>
        🔁 Wiederholungsserien
      </div>
      {serien.map(({ event, rhythmusLabel }) => (
        <button
          key={event.id}
          type="button"
          onClick={() => onSelect(event)}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 8,
            width: "100%",
            textAlign: "left",
            background: "transparent",
            border: "none",
            borderRadius: 8,
            padding: "6px 8px",
            cursor: "pointer",
            color: "inherit",
            font: "inherit",
          }}
        >
          <span>
            🔁 {event.title} — {rhythmusLabel} (bis {event.recurUntil || "unbegrenzt"})
          </span>
        </button>
      ))}
    </div>
  );
}
