import type { TagWolkenEintrag } from "../services/TagCloudService";

interface TagCloudWidgetProps {
  wolke: TagWolkenEintrag[];
  onSelect?: (tag: string) => void;
}

/** Farbtöne, die zyklisch über die Tags verteilt werden, für etwas visuelle Abwechslung. */
const FARBTOENE = ["#7dd3fc", "#a78bfa", "#f472b6", "#fbbf24", "#4ade80", "#60a5fa"];

/**
 * Visuelle Tag-Wolke: häufigere #Tags werden größer dargestellt, für einen
 * schnellen Überblick auf einen Blick. Anders als die TagFilterBar (flache
 * Chip-Liste) geht es hier rein um die visuelle Gewichtung.
 */
export function TagCloudWidget({ wolke, onSelect }: TagCloudWidgetProps) {
  if (wolke.length === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "6px 10px",
        alignItems: "baseline",
      }}
    >
      {wolke.map((eintrag, index) => {
        const farbe = FARBTOENE[index % FARBTOENE.length];
        const opazitaet = 0.65 + (index % 3) * 0.12;
        return (
          <span
            key={eintrag.tag}
            onClick={() => onSelect?.(eintrag.tag)}
            title={`#${eintrag.tag} (${eintrag.anzahl}×)`}
            style={{
              fontSize: eintrag.groesse,
              lineHeight: 1.1,
              color: farbe,
              opacity: opazitaet,
              cursor: onSelect ? "pointer" : "default",
              fontWeight: 600,
              userSelect: "none",
            }}
          >
            #{eintrag.tag}
          </span>
        );
      })}
    </div>
  );
}
