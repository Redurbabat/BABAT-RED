type VerknuepfungsGrund = "gleicher_tag" | "gleiche_kategorie" | "gemeinsamer_tag";

interface VerknuepfterTerminEvent {
  id: string;
  title: string;
  date: string;
}

interface VerknuepfterTermin {
  event: VerknuepfterTerminEvent;
  grund: VerknuepfungsGrund;
}

interface EventContextPanelProps {
  verknuepfungen: VerknuepfterTermin[];
  onEventClick?: (id: string) => void;
}

const GRUND_LABEL: Record<VerknuepfungsGrund, string> = {
  gleicher_tag: "Gleicher Tag",
  gleiche_kategorie: "Gleiche Kategorie",
  gemeinsamer_tag: "Gemeinsamer Tag",
};

export function EventContextPanel({ verknuepfungen, onEventClick }: EventContextPanelProps) {
  if (verknuepfungen.length === 0) return null;

  return (
    <div className="event-context-panel">
      <h3>🔗 Verwandte Termine</h3>
      <ul>
        {verknuepfungen.map(({ event, grund }) => (
          <li key={event.id}>
            <button
              type="button"
              className="event-context-panel__item"
              onClick={() => onEventClick?.(event.id)}
            >
              <span className="event-context-panel__title">{event.title}</span>
              <span className="event-context-panel__date">{event.date}</span>
              <span className="event-context-panel__badge">{GRUND_LABEL[grund]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
