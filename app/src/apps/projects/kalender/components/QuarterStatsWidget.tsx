interface QuartalsStatistik {
  quartal: 1 | 2 | 3 | 4;
  anzahl: number;
}

interface QuarterStatsWidgetProps {
  quartale: QuartalsStatistik[];
}

export function QuarterStatsWidget({ quartale }: QuarterStatsWidgetProps) {
  const maxAnzahl = Math.max(1, ...quartale.map((q) => q.anzahl));

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>📊 Quartale</h3>
      <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 80 }}>
        {quartale.map((q) => (
          <div
            key={q.quartal}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
          >
            <div
              title={`Q${q.quartal}: ${q.anzahl}`}
              style={{
                width: "100%",
                height: Math.max(2, (q.anzahl / maxAnzahl) * 56),
                background: "#38bdf8",
                borderRadius: 3,
              }}
            />
            <span style={{ fontSize: 10, opacity: 0.7 }}>{`Q${q.quartal}`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
