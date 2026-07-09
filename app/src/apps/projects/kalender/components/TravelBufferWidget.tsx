interface PufferEreignis {
  title: string;
  ort: string;
  time: string;
}

interface PufferVorschlag {
  ereignis: PufferEreignis;
  pufferVorMin: number;
  empfohleneAbfahrt: string | null;
}

interface TravelBufferWidgetProps {
  vorschlaege: PufferVorschlag[]; // already computed by caller, may be empty
}

export function TravelBufferWidget({ vorschlaege }: TravelBufferWidgetProps) {
  if (vorschlaege.length === 0) return null;

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>🚗 Reise-Puffer</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {vorschlaege.map((v, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "6px 8px",
            }}
          >
            <div style={{ overflow: "hidden" }}>
              <div
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {v.ereignis.title}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{v.ereignis.ort}</div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
              {v.empfohleneAbfahrt
                ? `Abfahrt bis ${v.empfohleneAbfahrt}`
                : `Puffer: ${v.pufferVorMin} Min. empfohlen`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
