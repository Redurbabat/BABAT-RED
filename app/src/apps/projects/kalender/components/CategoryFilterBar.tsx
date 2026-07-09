import type { Kategorie } from "../../../../database/schema";

interface CategoryFilterBarProps {
  kategorien: Kategorie[];
  aktiveIds: Set<string>;
  onToggle: (catId: string) => void;
  onAlle?: () => void;
  onKeine?: () => void;
}

export function CategoryFilterBar({
  kategorien,
  aktiveIds,
  onToggle,
  onAlle,
  onKeine,
}: CategoryFilterBarProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      {onAlle && (
        <button
          onClick={onAlle}
          style={{
            border: "none",
            background: "none",
            color: "inherit",
            opacity: 0.7,
            fontSize: 12,
            cursor: "pointer",
            padding: "4px 6px",
            textDecoration: "underline",
          }}
        >
          Alle
        </button>
      )}
      {onKeine && (
        <button
          onClick={onKeine}
          style={{
            border: "none",
            background: "none",
            color: "inherit",
            opacity: 0.7,
            fontSize: 12,
            cursor: "pointer",
            padding: "4px 6px",
            textDecoration: "underline",
          }}
        >
          Keine
        </button>
      )}
      {kategorien.map((kat) => {
        const aktiv = aktiveIds.has(kat.id);
        return (
          <button
            key={kat.id}
            onClick={() => onToggle(kat.id)}
            title={kat.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
              color: "inherit",
              background: aktiv ? kat.color + "33" : "var(--panel-2)",
              border: aktiv ? `1px solid ${kat.color}` : "1px solid transparent",
              opacity: aktiv ? 1 : 0.45,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: kat.color,
                flexShrink: 0,
              }}
            />
            <span>{kat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
