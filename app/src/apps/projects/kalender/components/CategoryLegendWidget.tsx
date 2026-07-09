import type { LegendenEintrag } from "../services/CategoryLegendService";

interface CategoryLegendWidgetProps {
  legende: LegendenEintrag[];
  onToggle?: (id: string) => void;
  aktiveIds?: Set<string> | null;
}

/** Kompakte Farblegende der Kalender-Kategorien mit Event-Anzahl je Kategorie. */
export function CategoryLegendWidget({ legende, onToggle, aktiveIds }: CategoryLegendWidgetProps) {
  if (legende.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>🎨</span>
      {legende.map(({ id, name, farbe, anzahlEvents }) => {
        const gedimmt = !!aktiveIds && !aktiveIds.has(id);
        return (
          <button
            key={id}
            onClick={() => onToggle?.(id)}
            title={name}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: onToggle ? "pointer" : "default",
              color: "inherit",
              background: "var(--panel-2)",
              border: gedimmt ? "1px solid transparent" : `1px solid ${farbe}`,
              opacity: gedimmt ? 0.4 : 1,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: farbe,
                flexShrink: 0,
              }}
            />
            {name} ({anzahlEvents})
          </button>
        );
      })}
    </div>
  );
}
