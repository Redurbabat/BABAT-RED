import { fmtDate } from "../../../../utils/date";

interface Brueckentag {
  datum: string;
  verbindet: string;
}

interface BridgeDayWidgetProps {
  brueckentage: Brueckentag[];
}

export function BridgeDayWidget({ brueckentage }: BridgeDayWidgetProps) {
  if (brueckentage.length === 0) return null;

  return (
    <div className="card">
      <h3>🌉 Brückentage</h3>
      <ul>
        {brueckentage.map((b) => (
          <li key={b.datum}>
            {fmtDate(b.datum)} (verbindet mit {b.verbindet})
          </li>
        ))}
      </ul>
    </div>
  );
}
