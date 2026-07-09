import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";

export function buildShareText(
  event: Pick<KalenderEvent, "title" | "date" | "time" | "ort" | "note">,
): string {
  const lines: string[] = [];
  lines.push(`📅 ${event.title}`);
  const datum = fmtDate(event.date) + (event.time ? ` um ${event.time}` : "");
  lines.push(`🗓️ ${datum}`);
  if (event.ort) lines.push(`📍 ${event.ort}`);
  if (event.note) {
    lines.push("");
    lines.push(event.note);
  }
  return lines.join("\n");
}
