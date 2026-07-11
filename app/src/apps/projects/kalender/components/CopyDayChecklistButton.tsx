import type { KalenderEvent } from "../../../../database/schema";
import { baueTagesCheckliste } from "../services/CopyDayChecklistService";

/**
 * Button: kopiert die Termine EINES Tages als reine Text-Checkliste in die
 * Zwischenablage (zum Einfügen in Chat/Notiz-App) — kein Datei-Download.
 */
export function CopyDayChecklistButton({
  events,
  dateIso,
  onCopied,
}: {
  events: KalenderEvent[];
  dateIso: string;
  onCopied?: () => void;
}) {
  const kopieren = () => {
    const text = baueTagesCheckliste(events, dateIso);
    navigator.clipboard
      .writeText(text)
      .then(() => onCopied?.())
      .catch(() => {});
  };

  return (
    <button type="button" onClick={kopieren}>
      📋 Als Checkliste kopieren
    </button>
  );
}
