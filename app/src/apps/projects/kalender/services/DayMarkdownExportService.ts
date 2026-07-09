import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate, weekday } from "../../../../utils/date";

/**
 * Baut ein kleines Markdown-Snippet für EINEN Tag (im Unterschied zum
 * Monats-/Wochen-Export in ExportMarkdownService, der über mehrere Tage geht).
 * Rein/deterministisch: dateIso kommt von außen, kein Date.now().
 */
export function baueTagesMarkdown(events: KalenderEvent[], dateIso: string): string {
  const tagesEvents = events
    .filter((e) => e.date <= dateIso && (e.endDate || e.date) >= dateIso)
    .slice()
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const lines: string[] = [`# ${weekday(dateIso)}, ${fmtDate(dateIso)}`, ""];

  if (tagesEvents.length === 0) {
    lines.push("Keine Termine.");
  } else {
    for (const e of tagesEvents) {
      const zeit = e.time || "ganztägig";
      const ort = e.ort ? ` (${e.ort})` : "";
      lines.push(`- **${zeit}** ${e.title}${ort}`);
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}
