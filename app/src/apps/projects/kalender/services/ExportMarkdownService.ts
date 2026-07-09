import type { TagZelle } from "./KalenderGridService";
import { fmtDate, weekday } from "../../../../utils/date";

/** Baut ein Markdown-Dokument aus Kalender-Tagen (Copy/Paste oder .md-Download). */
export function buildMarkdown(title: string, tage: TagZelle[], kategorieName: (catId: string) => string): string {
  const lines: string[] = [`# ${title}`, ""];

  for (const tag of tage) {
    lines.push(`## ${weekday(tag.date)}, ${fmtDate(tag.date)}`);

    for (const h of tag.holidays) {
      lines.push(`- 🎌 ${h.title}`);
    }

    if (tag.events.length === 0) {
      lines.push("- _Keine Termine_");
    } else {
      for (const e of tag.events) {
        const zeit = e.time || "ganztägig";
        const teile: string[] = [];
        if (e.ort) teile.push(e.ort);
        if (e.catId) teile.push(kategorieName(e.catId));
        const extra = teile.length ? ` (${teile.join(" · ")})` : "";
        lines.push(`- **${zeit}** ${e.title}${extra}`);
      }
    }

    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}
