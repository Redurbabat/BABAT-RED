import type { NotizFilterModus } from "../services/NotesFilterService";

interface NotesFilterBarProps {
  modus: NotizFilterModus;
  onChange: (modus: NotizFilterModus) => void;
}

const OPTIONEN: { modus: NotizFilterModus; label: string }[] = [
  { modus: "alle", label: "Alle" },
  { modus: "mit_notiz", label: "📝 Mit Notiz" },
  { modus: "ohne_notiz", label: "🗒️ Ohne Notiz" },
];

export function NotesFilterBar({ modus, onChange }: NotesFilterBarProps) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      {OPTIONEN.map((opt) => {
        const aktiv = modus === opt.modus;
        return (
          <button
            key={opt.modus}
            type="button"
            onClick={() => onChange(opt.modus)}
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: aktiv ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.15)",
              background: aktiv ? "rgba(99,102,241,0.2)" : "transparent",
              color: aktiv ? "#c7d2fe" : "inherit",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
