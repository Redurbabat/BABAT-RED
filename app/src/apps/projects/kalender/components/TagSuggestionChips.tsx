interface TagSuggestionChipsProps {
  vorschlaege: string[];
  onPick: (tag: string) => void;
}

/** Zeigt vorgeschlagene #Tags während der Titel-Eingabe eines neuen Termins. */
export function TagSuggestionChips({ vorschlaege, onPick }: TagSuggestionChipsProps) {
  if (vorschlaege.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginTop: 4 }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>💡 Vorschläge:</span>
      {vorschlaege.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => onPick(tag)}
          title={`#${tag} übernehmen`}
          style={{
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 12,
            cursor: "pointer",
            color: "inherit",
            background: "var(--panel-2)",
            border: "1px solid transparent",
            opacity: 0.8,
          }}
        >
          #{tag}
        </button>
      ))}
    </div>
  );
}
