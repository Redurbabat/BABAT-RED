import type { EventStatus } from "../services/EventStatusService";

interface EventStatusToggleProps {
  status: EventStatus;
  onChange: (status: EventStatus) => void;
}

const OPTIONEN: { wert: EventStatus; label: string; aktivFarbe: string }[] = [
  { wert: undefined, label: "Offen", aktivFarbe: "#6b7280" },
  { wert: "erledigt", label: "✅ Erledigt", aktivFarbe: "#16a34a" },
  { wert: "verpasst", label: "❌ Verpasst", aktivFarbe: "#dc2626" },
];

export function EventStatusToggle({ status, onChange }: EventStatusToggleProps) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {OPTIONEN.map((opt) => {
        const aktiv = opt.wert === status;
        return (
          <button
            key={opt.label}
            type="button"
            onClick={() => onChange(opt.wert)}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: aktiv ? `1px solid ${opt.aktivFarbe}` : "1px solid #d1d5db",
              background: aktiv ? opt.aktivFarbe : "transparent",
              color: aktiv ? "#fff" : "#374151",
              fontSize: 12,
              fontWeight: aktiv ? 600 : 400,
              cursor: "pointer",
              lineHeight: 1.4,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
