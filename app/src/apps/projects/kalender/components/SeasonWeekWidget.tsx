// Rein präsentationelles Widget: zeigt die Woche innerhalb der laufenden Jahreszeit an.

interface SeasonWeekWidgetProps {
  jahreszeit: string;
  woche: number;
}

export function SeasonWeekWidget({ jahreszeit, woche }: SeasonWeekWidgetProps) {
  return (
    <span style={{ fontSize: 12, opacity: 0.7 }}>
      📆 {woche}. Woche im {jahreszeit}
    </span>
  );
}
