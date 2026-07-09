interface LaengsteStreak {
  start: string;
  ende: string;
  laengeTage: number;
}

interface StreakWidgetProps {
  aktuelleStreak: number;
  laengsteStreak: LaengsteStreak | null;
}

export function StreakWidget({ aktuelleStreak, laengsteStreak }: StreakWidgetProps) {
  return (
    <div className="kalender-streak-widget">
      <h3>🔥 Termin-Serie</h3>
      <p>Aktuelle Serie: {aktuelleStreak} Tage</p>
      {laengsteStreak && <p>Längste Serie: {laengsteStreak.laengeTage} Tage</p>}
    </div>
  );
}
