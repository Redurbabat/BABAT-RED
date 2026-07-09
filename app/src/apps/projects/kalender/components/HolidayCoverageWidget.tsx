interface FeiertagsAbdeckung {
  gesamt: number;
  aufWochenende: number;
  aufWerktag: number;
}

interface HolidayCoverageWidgetProps {
  abdeckung: FeiertagsAbdeckung;
  jahr: number;
}

export function HolidayCoverageWidget({
  abdeckung,
  jahr,
}: HolidayCoverageWidgetProps) {
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <h3>🎌 Feiertage {jahr}</h3>
      <p>{abdeckung.gesamt} Feiertage insgesamt</p>
      <p>{abdeckung.aufWerktag} an Werktagen (echte freie Tage)</p>
      <p>{abdeckung.aufWochenende} am Wochenende</p>
    </div>
  );
}
