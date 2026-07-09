import { ERINNERUNGS_OPTIONEN } from "../services/EventReminderService";

interface ReminderPickerProps {
  /** Aktuelle Vorlaufzeit in Minuten, oder undefined = keine Erinnerung. */
  value: number | undefined;
  /** Wird mit den neuen Minuten aufgerufen; undefined bei "Keine". */
  onChange: (minuten: number | undefined) => void;
}

/**
 * Kleines Auswahlfeld für die Erinnerungs-Vorlaufzeit eines Termins
 * (`ERINNERUNGS_OPTIONEN` aus EventReminderService). 0 Minuten wird intern
 * als "keine Erinnerung" behandelt und als `undefined` nach außen gegeben,
 * damit das Schema-Feld bei "Keine" schlicht leer bleibt.
 * Rein prop-getrieben, keine eigene Persistenz.
 */
export function ReminderPicker({ value, onChange }: ReminderPickerProps) {
  const aktuell = value ?? 0;
  return (
    <select
      aria-label="Erinnerung vor dem Termin"
      value={aktuell}
      onChange={(e) => {
        const minuten = Number(e.target.value);
        onChange(minuten > 0 ? minuten : undefined);
      }}
      style={{
        padding: "6px 10px",
        borderRadius: 6,
        border: "1px solid #444",
        background: "transparent",
        color: "#e5e7eb",
        fontSize: 13,
        cursor: "pointer",
      }}
    >
      {ERINNERUNGS_OPTIONEN.map((opt) => (
        <option key={opt.minuten} value={opt.minuten}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export default ReminderPicker;
