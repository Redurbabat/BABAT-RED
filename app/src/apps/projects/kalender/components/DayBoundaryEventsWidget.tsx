import type { TagesRandTermine } from "../services/DayBoundaryEventsService";

interface DayBoundaryEventsWidgetProps {
  termine: TagesRandTermine;
}

/** Kompakte Übersicht "erster/letzter Termin des Tages" auf einen Blick. */
export function DayBoundaryEventsWidget({ termine }: DayBoundaryEventsWidgetProps) {
  const { erster, letzter } = termine;
  if (!erster && !letzter) return null;

  const gleich = !!erster && !!letzter && erster.id === letzter.id;

  return (
    <div
      style={{
        border: "1px solid var(--border-c, #2a2a2a)",
        borderRadius: 12,
        padding: 12,
        background: "var(--panel-2)",
        fontSize: 13,
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      {erster && (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          🌅 Erster Termin: {erster.time} {erster.title}
        </div>
      )}
      {letzter && !gleich && (
        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          🌙 Letzter Termin: {letzter.time} {letzter.title}
        </div>
      )}
    </div>
  );
}
