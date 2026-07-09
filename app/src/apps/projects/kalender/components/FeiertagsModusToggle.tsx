interface FeiertagsModusToggleProps {
  aktiv: boolean;
  onToggle: () => void;
}

export function FeiertagsModusToggle({ aktiv, onToggle }: FeiertagsModusToggleProps) {
  return (
    <div>
      <label>
        <input type="checkbox" checked={aktiv} onChange={onToggle} />
        {" 🎌 Feiertagsmodus (nur Feiertage anzeigen)"}
      </label>
      {aktiv && (
        <div style={{ opacity: 0.7, fontSize: 12 }}>
          Feiertagsmodus aktiv — andere Termine sind ausgeblendet.
        </div>
      )}
    </div>
  );
}
