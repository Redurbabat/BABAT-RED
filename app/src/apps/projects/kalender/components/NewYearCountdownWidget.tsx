interface NewYearCountdownWidgetProps {
  tageBisNeujahr: number; // days remaining until Jan 1 of next year, already computed by caller
  naechstesJahr: number; // e.g. 2027
}

export function NewYearCountdownWidget({
  tageBisNeujahr,
  naechstesJahr,
}: NewYearCountdownWidgetProps) {
  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 8 }}>
        🎆 Countdown zu {naechstesJahr}
      </div>
      {tageBisNeujahr === 0 ? (
        <div>Heute ist Silvester! 🎉</div>
      ) : (
        <div>Noch {tageBisNeujahr} Tage</div>
      )}
    </div>
  );
}
