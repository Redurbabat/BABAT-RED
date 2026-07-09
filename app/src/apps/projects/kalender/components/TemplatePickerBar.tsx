import { EVENT_VORLAGEN, type EventVorlage } from "../services/EventTemplateService";

interface TemplatePickerBarProps {
  onPick: (vorlage: EventVorlage) => void;
}

export function TemplatePickerBar({ onPick }: TemplatePickerBarProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>⚡ Vorlagen</span>
      {EVENT_VORLAGEN.map((vorlage) => (
        <button
          key={vorlage.name}
          onClick={() => onPick(vorlage)}
          title={vorlage.name}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 12,
            cursor: "pointer",
            color: "inherit",
            background: "var(--panel-2)",
            border: "1px solid transparent",
            opacity: 0.85,
          }}
        >
          <span>{vorlage.icon}</span>
          <span>{vorlage.name}</span>
        </button>
      ))}
    </div>
  );
}
