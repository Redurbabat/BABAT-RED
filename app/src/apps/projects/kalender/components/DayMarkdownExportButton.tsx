import type { KalenderEvent } from "../../../../database/schema";
import { baueTagesMarkdown } from "../services/DayMarkdownExportService";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface Props {
  events: KalenderEvent[];
  dateIso: string;
}

/** Kleiner Button: exportiert die Termine EINES Tages als Markdown-Datei. */
export function DayMarkdownExportButton({ events, dateIso }: Props) {
  function handleClick() {
    const markdown = baueTagesMarkdown(events, dateIso);
    downloadBlob(`tag-${dateIso}.md`, markdown, "text/markdown");
  }

  return (
    <button type="button" onClick={handleClick} title="Diesen Tag als Markdown-Datei herunterladen">
      📋 Tag als Markdown
    </button>
  );
}
