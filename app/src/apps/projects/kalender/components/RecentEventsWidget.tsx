import type { CSSProperties } from "react";
import type { KalenderEvent } from "../../../../database/schema";

interface RecentEventsWidgetProps {
  ids: string[]; // most-recent-first, from RecentEventsService.leseZuletztGeoeffnet
  events: KalenderEvent[];
  onSelect: (event: KalenderEvent) => void;
}

/**
 * RED Kalender — Schnellzugriff auf zuletzt geöffnete/bearbeitete Events.
 * Muster wie `FrequentLocationsWidget.tsx` (Chip-Reihe, gleicher Stil).
 */
export function RecentEventsWidget({ ids, events, onSelect }: RecentEventsWidgetProps) {
  const aufgeloest = ids
    .map((id) => events.find((e) => e.id === id))
    .filter((e): e is KalenderEvent => Boolean(e));

  if (aufgeloest.length === 0) return null;

  const chipStyle: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "4px 10px",
    fontSize: 12,
    color: "inherit",
    background: "var(--panel-2)",
    border: "1px solid transparent",
    cursor: "pointer",
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>🕘 Zuletzt:</span>
      {aufgeloest.map((event) => (
        <button
          key={event.id}
          onClick={() => onSelect(event)}
          title={event.title}
          style={chipStyle}
        >
          {event.title}
        </button>
      ))}
    </div>
  );
}
