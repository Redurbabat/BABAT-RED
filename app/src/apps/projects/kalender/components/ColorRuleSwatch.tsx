interface ColorRuleSwatchProps {
  farbe: string; // hex color, already computed by caller via suggestColorForCategoryName
  label?: string; // optional text, defaults to "Vorschlag"
}

export function ColorRuleSwatch({ farbe, label = "Vorschlag" }: ColorRuleSwatchProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          display: "inline-block",
          width: 16,
          height: 16,
          borderRadius: 4,
          background: farbe,
        }}
      />
      <span style={{ fontSize: 12, opacity: 0.7 }}>{label}</span>
    </div>
  );
}
