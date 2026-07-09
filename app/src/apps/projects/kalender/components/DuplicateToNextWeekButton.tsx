import type { KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import { verschobenesEventFuerNaechsteWoche } from "../services/DuplicateToNextWeekService";

/**
 * Quick-Action: dupliziert einen Termin als neuen, eigenständigen Termin auf
 * denselben Wochentag 7 Tage später (kein Wiederholungs-Setup — der Aufrufer
 * entscheidet, wie das Ergebnis gespeichert wird, z. B. via addEvent()).
 */
export function DuplicateToNextWeekButton({
  event,
  onDuplicate,
}: {
  event: KalenderEvent;
  onDuplicate: (neuesEvent: NeuesEvent) => void;
}) {
  return (
    <button
      type="button"
      className="btn btn-sm"
      onClick={() => onDuplicate(verschobenesEventFuerNaechsteWoche(event))}
      title="Diesen Termin als neuen Termin auf denselben Wochentag nächste Woche kopieren"
    >
      📅➡️ Nächste Woche duplizieren
    </button>
  );
}
