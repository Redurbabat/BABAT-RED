interface RuhigePhase {
  von: string;
  bis: string;
  laengeTage: number;
}

interface QuietHoursWidgetProps {
  phasen: RuhigePhase[];
}

export function QuietHoursWidget({ phasen }: QuietHoursWidgetProps) {
  if (!phasen || phasen.length === 0) return null;

  return (
    <div className="card" style={{ padding: 16 }}>
      <h3 style={{ margin: "0 0 8px" }}>🌙 Ruhige Phasen</h3>
      <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>
        Mögliche Urlaube oder freie Zeit ohne Termine
      </div>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        {phasen.map((p) => (
          <li key={`${p.von}-${p.bis}`}>
            {p.von} – {p.bis} ({p.laengeTage} Tage)
          </li>
        ))}
      </ul>
    </div>
  );
}
