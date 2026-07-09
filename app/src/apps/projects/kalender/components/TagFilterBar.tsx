interface TagHaeufigkeit {
  tag: string;
  anzahl: number;
}

interface TagFilterBarProps {
  tags: TagHaeufigkeit[];
  aktiverTag: string | null;
  onSelect: (tag: string | null) => void;
}

export function TagFilterBar({ tags, aktiverTag, onSelect }: TagFilterBarProps) {
  if (tags.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>🏷️</span>
      {tags.map(({ tag, anzahl }) => {
        const aktiv = aktiverTag === tag;
        return (
          <button
            key={tag}
            onClick={() => onSelect(aktiv ? null : tag)}
            title={tag}
            style={{
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
              color: "inherit",
              background: aktiv ? "#38bdf833" : "var(--panel-2)",
              border: aktiv ? "1px solid #38bdf8" : "1px solid transparent",
              opacity: aktiv ? 1 : 0.7,
            }}
          >
            #{tag} ({anzahl})
          </button>
        );
      })}
    </div>
  );
}
