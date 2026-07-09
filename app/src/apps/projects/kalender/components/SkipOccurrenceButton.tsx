// Dumme/generische Schaltflaeche fuer "Nur diesen Termin ueberspringen" bei
// wiederkehrenden Kalender-Terminen. Der Aufrufer entscheidet, ob/wann sie
// angezeigt wird (nur bei tatsaechlich wiederkehrenden Vorkommen) und wie das
// Ueberspringen gespeichert wird (z. B. via `fuegeAusnahmeHinzu`).

interface SkipOccurrenceButtonProps {
  vorkommenDatum: string;
  onSkip: () => void;
}

export function SkipOccurrenceButton({ vorkommenDatum, onSkip }: SkipOccurrenceButtonProps) {
  return (
    <button
      type="button"
      onClick={onSkip}
      title={`Termin am ${vorkommenDatum} nur dieses eine Mal ueberspringen`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 10px",
        fontSize: 13,
        borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.15)",
        background: "rgba(255,255,255,0.06)",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      🚫 Nur diesen Termin überspringen
    </button>
  );
}
