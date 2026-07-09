interface StadtZeit {
  stadt: string;
  zeit: string;
  datum?: string;
}

interface WorldClockWidgetProps {
  zeiten: StadtZeit[];
}

export function WorldClockWidget({ zeiten }: WorldClockWidgetProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>🌍 Weltuhr</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {zeiten.map((z) => (
          <div
            key={z.stadt}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              fontSize: 12,
              padding: "4px 10px",
              borderRadius: 999,
              background: "var(--panel-2)",
            }}
          >
            <span style={{ opacity: 0.85 }}>{z.stadt}</span>
            <span style={{ fontWeight: 600 }}>{z.zeit}</span>
            {z.datum && (
              <span style={{ fontSize: 10, opacity: 0.55 }}>{z.datum}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
