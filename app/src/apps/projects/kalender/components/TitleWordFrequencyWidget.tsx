import type { WortHaeufigkeit } from "../services/TitleWordFrequencyService";

interface TitleWordFrequencyWidgetProps {
  haeufigkeiten: WortHaeufigkeit[];
}

/**
 * Zeigt die häufigsten Wörter aus allen Termin-Titeln als kompakte Chip-Liste —
 * ein schneller Blick darauf, wovon die eigenen Termine handeln.
 */
export function TitleWordFrequencyWidget({ haeufigkeiten }: TitleWordFrequencyWidgetProps) {
  if (haeufigkeiten.length === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
        🔤 Häufige Wörter in Terminen
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {haeufigkeiten.map((eintrag) => (
          <span
            key={eintrag.wort}
            title={`${eintrag.wort} (${eintrag.anzahl}×)`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "3px 9px",
              borderRadius: 999,
              background: "rgba(125, 211, 252, 0.14)",
              border: "1px solid rgba(125, 211, 252, 0.3)",
              color: "#7dd3fc",
              fontSize: 12.5,
              fontWeight: 500,
              userSelect: "none",
            }}
          >
            {eintrag.wort} <span style={{ opacity: 0.65 }}>({eintrag.anzahl})</span>
          </span>
        ))}
      </div>
    </div>
  );
}
