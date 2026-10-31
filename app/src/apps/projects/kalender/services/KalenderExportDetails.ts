import type { KalenderEvent } from "../../../../database/schema";
import { normalisiereTerminUrl, serienAusnahmen } from "./KalenderEventDetails";

type Details = Partial<Pick<KalenderEvent, "catId" | "prio" | "erledigt" | "checklist" | "farbe" | "status" | "ausnahmen" | "url">>;

/** Additive metadata only: never assign arbitrary imported object keys to an event. */
export function leseKalenderDetails(text: string): Details {
  try {
    const input: unknown = JSON.parse(text);
    if (!input || typeof input !== "object" || Array.isArray(input)) return {};
    const v = input as Record<string, unknown>;
    if (v.version !== 1) return {};
    const out: Details = {};
    if (typeof v.catId === "string") out.catId = v.catId;
    if (v.prio === "" || v.prio === "hoch" || v.prio === "mittel" || v.prio === "niedrig") out.prio = v.prio;
    if (typeof v.erledigt === "boolean") out.erledigt = v.erledigt;
    if (v.status === "erledigt" || v.status === "verpasst") out.status = v.status;
    if (typeof v.farbe === "string" && /^#[\da-f]{6}$/i.test(v.farbe)) out.farbe = v.farbe;
    if (Array.isArray(v.ausnahmen)) out.ausnahmen = serienAusnahmen(v.ausnahmen);
    if (typeof v.url === "string") {
      const url = normalisiereTerminUrl(v.url);
      if (url !== null) out.url = url;
    }
    if (Array.isArray(v.checklist)) out.checklist = v.checklist.flatMap(item => {
      if (!item || typeof item !== "object" || typeof item.id !== "string" || typeof item.text !== "string" || typeof item.done !== "boolean") return [];
      return [{ id: item.id, text: item.text, done: item.done }];
    });
    return out;
  } catch { return {}; }
}

export function schreibeKalenderDetails(event: KalenderEvent): string {
  const { catId, prio, erledigt, checklist, farbe, status, ausnahmen, url } = event;
  return JSON.stringify({ version: 1, catId, prio, erledigt, checklist, farbe, status, ausnahmen, url });
}
