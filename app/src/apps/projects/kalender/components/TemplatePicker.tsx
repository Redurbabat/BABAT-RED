import type { EventVorlage } from "../services/VorlagenService";
import { VORLAGEN } from "../services/VorlagenService";

interface TemplatePickerProps {
  onSelect: (vorlage: EventVorlage) => void;
}

export function TemplatePicker({ onSelect }: TemplatePickerProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {VORLAGEN.map((vorlage) => (
        <button
          key={vorlage.id}
          onClick={() => onSelect(vorlage)}
          title={vorlage.label}
          style={{
            border: "none",
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 12,
            cursor: "pointer",
            color: "inherit",
            background: "var(--panel-2)",
          }}
        >
          {vorlage.icon} {vorlage.label}
        </button>
      ))}
    </div>
  );
}
