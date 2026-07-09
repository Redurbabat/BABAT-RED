interface OrtHaeufigkeit {
  ort: string;
  anzahl: number;
}

interface OrtFilterBarProps {
  orte: OrtHaeufigkeit[];
  aktiverOrt: string | null;
  onSelect: (ort: string | null) => void;
}

export function OrtFilterBar({ orte, aktiverOrt, onSelect }: OrtFilterBarProps) {
  if (orte.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>📍</span>
      {orte.map(({ ort, anzahl }) => {
        const aktiv = aktiverOrt === ort;
        return (
          <button
            key={ort}
            onClick={() => onSelect(aktiv ? null : ort)}
            title={ort}
            style={{
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
              color: "inherit",
              background: aktiv ? "#22c55e33" : "var(--panel-2)",
              border: aktiv ? "1px solid #22c55e" : "1px solid transparent",
              opacity: aktiv ? 1 : 0.7,
            }}
          >
            {ort} ({anzahl})
          </button>
        );
      })}
    </div>
  );
}
