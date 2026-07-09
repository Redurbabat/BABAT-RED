import type { Routine } from "../services/RoutineService";
import { ROUTINEN } from "../services/RoutineService";

interface RoutinePickerProps {
  onSelect: (routine: Routine) => void;
}

export function RoutinePicker({ onSelect }: RoutinePickerProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {ROUTINEN.map((routine) => (
        <button
          key={routine.id}
          onClick={() => onSelect(routine)}
          title={routine.label}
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
          {routine.icon} {routine.label}
        </button>
      ))}
    </div>
  );
}
