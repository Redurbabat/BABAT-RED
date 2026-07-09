interface Fokusblock {
  from: string;
  to: string;
  dauerMin: number;
  tageszeit: "Morgen" | "Vormittag" | "Nachmittag" | "Abend";
}

interface FocusBlockWidgetProps {
  bloecke: Fokusblock[]; // already computed/sorted by caller
}

function dauerLabel(dauerMin: number): string {
  if (dauerMin < 60) return `${dauerMin}min`;
  const h = Math.floor(dauerMin / 60);
  const m = dauerMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export function FocusBlockWidget({ bloecke }: FocusBlockWidgetProps) {
  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>🎯 Fokusblöcke heute</div>
      {bloecke.length === 0 ? (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>
          Keine ausreichend langen Fokusblöcke gefunden — plane dir bewusst Zeit ein.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {bloecke.map((block, i) => (
            <div
              key={`${block.from}-${block.to}-${i}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                borderRadius: 8,
                padding: "6px 8px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "var(--panel-2)",
                    border: "1px solid #e5e4e7",
                    color: "var(--muted-c)",
                    flexShrink: 0,
                  }}
                >
                  {block.tageszeit}
                </span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>
                  {block.from}–{block.to}
                </span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
                {dauerLabel(block.dauerMin)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
