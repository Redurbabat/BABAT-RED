interface SearchHistoryWidgetProps {
  verlauf: string[]; // already-maintained list of recent search query strings, most-recent-first, caller dedupes/caps it
  onSelect: (query: string) => void; // re-run a past search
  onClear?: () => void; // optional "clear history" action
}

export function SearchHistoryWidget({ verlauf, onSelect, onClear }: SearchHistoryWidgetProps) {
  if (!verlauf.length) return null;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", fontSize: 12 }}>
      <span style={{ opacity: 0.7 }}>🕐 Zuletzt gesucht:</span>
      {verlauf.map((query) => (
        <button
          key={query}
          type="button"
          onClick={() => onSelect(query)}
          style={{
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 12,
            background: "var(--panel-2)",
            border: "none",
            cursor: "pointer",
          }}
        >
          {query}
        </button>
      ))}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          style={{
            fontSize: 12,
            opacity: 0.7,
            background: "none",
            border: "none",
            cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          ✕ Verlauf löschen
        </button>
      )}
    </div>
  );
}
