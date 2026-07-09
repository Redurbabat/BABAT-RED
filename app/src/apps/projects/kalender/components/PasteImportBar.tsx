import { useState } from "react";
import type { KalenderEvent } from "../../../../database/schema";
import { parseIcs } from "../services/IcsService";
import { parseCsv } from "../services/CsvService";

interface PasteImportBarProps {
  onImport: (events: KalenderEvent[]) => void; // caller handles actually adding them to the store + toast
}

export function PasteImportBar({ onImport }: PasteImportBarProps) {
  const [offen, setOffen] = useState(false);
  const [text, setText] = useState("");

  function importieren() {
    const parsed = text.includes("BEGIN:VCALENDAR") ? parseIcs(text) : parseCsv(text);
    onImport(parsed);
    setText("");
    setOffen(false);
  }

  return (
    <div>
      <button type="button" onClick={() => setOffen((v) => !v)}>
        📋 Aus Zwischenablage einfügen
      </button>
      {offen && (
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ICS- oder CSV-Text hier einfügen..."
          />
          <button type="button" onClick={importieren}>
            Importieren
          </button>
        </div>
      )}
    </div>
  );
}
