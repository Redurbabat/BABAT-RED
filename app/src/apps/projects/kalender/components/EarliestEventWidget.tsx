import type { KalenderEvent } from "../../../../database/schema";

interface EarliestEventWidgetProps {
  event: KalenderEvent | null;
}

/** Formatiert "YYYY-MM-DD" manuell als deutsches "D.M.YYYY" (keine Datums-Bibliothek nötig). */
function formatiereDeutschesDatum(datum: string): string {
  const teile = datum.split("-");
  if (teile.length !== 3) return datum;
  const [jahr, monat, tag] = teile;
  return `${Number(tag)}.${Number(monat)}.${jahr}`;
}

export function EarliestEventWidget({ event }: EarliestEventWidgetProps) {
  if (!event) return null;

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div style={{ fontSize: 22, lineHeight: 1 }}>🕰️</div>
      <div style={{ fontSize: 14, fontWeight: 600 }}>
        Erster Termin überhaupt: „{event.title}" am {formatiereDeutschesDatum(event.date)}
      </div>
    </div>
  );
}
