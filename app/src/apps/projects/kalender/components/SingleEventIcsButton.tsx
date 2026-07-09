import type { KalenderEvent } from "../../../../database/schema";
import { baueEinzelEventIcs } from "../services/SingleEventIcsService";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Entfernt in Dateisystemen ungültige/problematische Zeichen aus einem Dateinamen-Stamm. */
function sanitizeFileName(title: string): string {
  const cleaned = (title || "termin")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .trim();
  return cleaned || "termin";
}

interface Props {
  event: KalenderEvent;
}

/** Kleiner Button: exportiert/teilt EIN einzelnes Event als eigene .ics-Datei. */
export function SingleEventIcsButton({ event }: Props) {
  function handleClick() {
    const ics = baueEinzelEventIcs(event);
    downloadBlob(`${sanitizeFileName(event.title)}.ics`, ics, "text/calendar");
  }

  return (
    <button type="button" onClick={handleClick} title="Diesen Termin als .ics-Datei teilen">
      📅 Als .ics teilen
    </button>
  );
}
