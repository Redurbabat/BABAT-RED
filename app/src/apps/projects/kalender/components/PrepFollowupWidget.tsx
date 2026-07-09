interface VorNachbereitung {
  ereignis: { title: string; time: string };
  vorbereitungMin: number;
  nachbereitungMin: number;
}

interface PrepFollowupWidgetProps {
  vorschlaege: VorNachbereitung[]; // caller-computed, may be empty
}

export function PrepFollowupWidget({ vorschlaege }: PrepFollowupWidgetProps) {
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
      <div style={{ fontWeight: 600, marginBottom: 10 }}>📋 Vor-/Nachbereitung</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {vorschlaege.map((v, i) => (
          <div key={i} style={{ padding: "6px 8px" }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>
              {v.ereignis.title}{" "}
              <span style={{ color: "var(--muted-c)", fontWeight: 400 }}>
                ({v.ereignis.time})
              </span>
            </div>
            <div style={{ fontSize: 11, color: "var(--muted-c)" }}>
              Vorbereitung: {v.vorbereitungMin} Min. · Nachbereitung: {v.nachbereitungMin} Min.
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
