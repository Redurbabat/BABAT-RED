interface DurationEstimatorHintProps {
  geschaetzteDauer: number | null;
}

/**
 * Kleiner, unaufdringlicher Hinweis unter dem Titel-/Zeit-Feld im Termin-
 * Formular: "Übliche Dauer: ca. X Min." basierend auf ähnlichen vergangenen
 * Terminen. Rendert nichts, wenn keine Schätzung vorliegt.
 */
export function DurationEstimatorHint({ geschaetzteDauer }: DurationEstimatorHintProps) {
  if (geschaetzteDauer === null) return null;

  return (
    <div
      style={{
        fontSize: "0.8rem",
        color: "var(--muted, #8a8f98)",
        marginTop: "2px",
        marginBottom: "4px",
        display: "flex",
        alignItems: "center",
        gap: "4px",
      }}
    >
      <span>💡 Übliche Dauer: ca. {geschaetzteDauer} Min.</span>
    </div>
  );
}
