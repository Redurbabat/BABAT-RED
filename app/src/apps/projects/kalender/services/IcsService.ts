import type { KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { lokalesKalenderDatum, normalisiereTerminUrl, serienAusnahmen } from "./KalenderEventDetails";
import { leseKalenderDetails, schreibeKalenderDetails } from "./KalenderExportDetails";

const FREQ_BY_RECUR: Record<Exclude<KalenderEvent["recur"], "none">, string> = {
  daily: "DAILY",
  weekly: "WEEKLY",
  monthly: "MONTHLY",
  yearly: "YEARLY",
};

const RECUR_BY_FREQ: Record<string, KalenderEvent["recur"]> = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  YEARLY: "yearly",
};

function addDays(dateIso: string, n: number): string {
  const d = lokalesKalenderDatum(dateIso);
  if (!d) return dateIso;
  d.setDate(d.getDate() + n);
  return iso(d);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** "YYYY-MM-DD" -> "YYYYMMDD" */
function toIcsDate(dateIso: string): string {
  return dateIso.replace(/-/g, "");
}

/** "YYYY-MM-DD" + "HH:MM" -> "YYYYMMDDTHHMMSS" (floating lokale Zeit, kein Z). */
function toIcsDateTime(dateIso: string, timeHm: string): string {
  const [h, m] = timeHm.split(":");
  return `${toIcsDate(dateIso)}T${pad(+h || 0)}${pad(+m || 0)}00`;
}

/** aktuelles UTC-Datum/Zeit im ICS-Basic-Format, z.B. 20260709T120000Z. */
function nowIcsUtc(): string {
  const d = new Date();
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}

function escapeIcsText(s: string): string {
  return (s || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

function unescapeIcsText(s: string): string {
  // TQ-W5-Bugfix: Single-Pass-Decoder. Vorher wurde \n VOR \\ aufgeloest —
  // dadurch wurde „C:\\neu" (escaptes „C:\neu") beim Import zu „C:" + Zeilenumbruch + „eu".
  return (s || "").replace(/\\(\\|n|N|,|;)/g, (_, z: string) =>
    z === "n" || z === "N" ? "\n" : z);
}

/** RFC5545 counts UTF-8 octets, not JS characters; never split a code point. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  let out = "", bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) { out += "\r\n "; bytes = 1; }
    out += character;
    bytes += size;
  }
  return out;
}

function buildRrule(e: KalenderEvent, hatZeit: boolean): string | null {
  if (e.recur === "none" || !e.recur) return null;
  const freq = FREQ_BY_RECUR[e.recur];
  if (!freq) return null;
  let line = `RRULE:FREQ=${freq}`;
  if (e.recurUntil) {
    const until = hatZeit ? `${toIcsDate(e.recurUntil)}T235959` : toIcsDate(e.recurUntil);
    line += `;UNTIL=${until}`;
  }
  return line;
}

/** Exportiert Kalender-Events als RFC5545-.ics-Text (VCALENDAR/VEVENT, CRLF, gefaltete Zeilen). */
export function exportIcs(events: KalenderEvent[]): string {
  const lines: string[] = [];
  lines.push("BEGIN:VCALENDAR");
  lines.push("VERSION:2.0");
  lines.push("PRODID:-//BABAT RED//Kalender//DE");
  lines.push("CALSCALE:GREGORIAN");

  for (const e of events) {
    const hatZeit = !!e.time;
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(e.id)}`);
    lines.push(`DTSTAMP:${nowIcsUtc()}`);

    if (hatZeit) {
      const endDate = e.endDate || e.date;
      const endTime = e.endTime || e.time;
      lines.push(`DTSTART:${toIcsDateTime(e.date, e.time)}`);
      lines.push(`DTEND:${toIcsDateTime(endDate, endTime)}`);
    } else {
      const endDateExclusive = addDays(e.endDate || e.date, 1);
      lines.push(`DTSTART;VALUE=DATE:${toIcsDate(e.date)}`);
      lines.push(`DTEND;VALUE=DATE:${toIcsDate(endDateExclusive)}`);
    }

    lines.push(`SUMMARY:${escapeIcsText(e.title)}`);
    if (e.ort) lines.push(`LOCATION:${escapeIcsText(e.ort)}`);
    if (e.note) lines.push(`DESCRIPTION:${escapeIcsText(e.note)}`);

    const rrule = buildRrule(e, hatZeit);
    if (rrule) {
      lines.push(rrule);
      const dates = serienAusnahmen(e.ausnahmen);
      if (dates.length) lines.push(hatZeit
        ? `EXDATE:${dates.map(date => toIcsDateTime(date, e.time)).join(",")}`
        : `EXDATE;VALUE=DATE:${dates.map(toIcsDate).join(",")}`);
    }
    const url = normalisiereTerminUrl(e.url || "");
    if (url) lines.push(`URL:${url}`);
    lines.push(`X-RED-METADATA:${escapeIcsText(schreibeKalenderDetails(e))}`);

    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

interface IcsProp {
  name: string;
  params: string[];
  value: string;
}

function unfoldLines(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const unfolded = normalized.replace(/\n[ \t]/g, "");
  return unfolded.split("\n").filter((l) => l.trim().length > 0);
}

function parsePropLine(line: string): IcsProp {
  const colonIdx = line.indexOf(":");
  if (colonIdx < 0) return { name: line.toUpperCase(), params: [], value: "" };
  const left = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1);
  const [name, ...params] = left.split(";");
  return { name: name.toUpperCase(), params, value };
}

/** "YYYYMMDD" -> "YYYY-MM-DD" */
function fromIcsDate(d: string): string {
  const digits = d.slice(0, 8);
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

function parseDateTimeValue(value: string): { date: string; time: string } {
  const datePart = value.slice(0, 8);
  const date = fromIcsDate(datePart);
  const tIdx = value.indexOf("T");
  if (tIdx < 0) return { date, time: "" };
  const timePart = value.slice(tIdx + 1);
  const h = timePart.slice(0, 2);
  const m = timePart.slice(2, 4);
  if (!h || !m) return { date, time: "" };
  return { date, time: `${h}:${m}` };
}

function isAllDayProp(prop: IcsProp): boolean {
  return prop.params.some((p) => p.toUpperCase() === "VALUE=DATE");
}

/** Parst .ics-Text zurück in KalenderEvent-Objekte (neue IDs via uid()). */
export function parseIcs(text: string): KalenderEvent[] {
  const lines = unfoldLines(text);
  const events: KalenderEvent[] = [];
  let cur: Record<string, IcsProp> | null = null;

  for (const raw of lines) {
    const line = raw;
    if (line.toUpperCase() === "BEGIN:VEVENT") {
      cur = Object.create(null) as Record<string, IcsProp>;
      continue;
    }
    if (line.toUpperCase() === "END:VEVENT") {
      if (cur) events.push(propsToEvent(cur));
      cur = null;
      continue;
    }
    if (!cur) continue;
    const prop = parsePropLine(line);
    // EXDATE may occur on several lines (including mixed parameter groups).
    if (prop.name === "EXDATE" && cur.EXDATE) cur.EXDATE.value += `,${prop.value}`;
    else cur[prop.name] = prop;
  }

  return events;
}

function propsToEvent(props: Record<string, IcsProp>): KalenderEvent {
  const dtstart = props["DTSTART"];
  const dtend = props["DTEND"];

  let date = "";
  let time = "";
  let endDate = "";
  let endTime = "";

  if (dtstart) {
    if (isAllDayProp(dtstart)) {
      date = fromIcsDate(dtstart.value);
    } else {
      const parsed = parseDateTimeValue(dtstart.value);
      date = parsed.date;
      time = parsed.time;
    }
  }

  if (dtend) {
    if (isAllDayProp(dtend)) {
      endDate = addDays(fromIcsDate(dtend.value), -1);
    } else {
      const parsed = parseDateTimeValue(dtend.value);
      endDate = parsed.date;
      endTime = parsed.time;
    }
  } else {
    endDate = date;
    endTime = time;
  }

  let recur: KalenderEvent["recur"] = "none";
  let recurUntil = "";
  const rrule = props["RRULE"];
  if (rrule) {
    const parts = rrule.value.split(";");
    for (const part of parts) {
      const [key, val] = part.split("=");
      if (key === "FREQ" && RECUR_BY_FREQ[val]) recur = RECUR_BY_FREQ[val];
      if (key === "UNTIL" && val) recurUntil = fromIcsDate(val);
    }
  }

  const details = leseKalenderDetails(unescapeIcsText(props["X-RED-METADATA"]?.value || ""));
  const exceptions = props["EXDATE"]?.value.split(",").map(value => fromIcsDate(value.trim()));
  const url = normalisiereTerminUrl(props["URL"]?.value || "");
  return {
    id: uid(),
    title: unescapeIcsText(props["SUMMARY"]?.value || ""),
    date,
    endDate,
    time,
    endTime,
    ort: unescapeIcsText(props["LOCATION"]?.value || ""),
    catId: "",
    recur,
    recurUntil,
    note: unescapeIcsText(props["DESCRIPTION"]?.value || ""),
    ...details,
    ...(exceptions ? { ausnahmen: serienAusnahmen(exceptions) } : {}),
    ...(url ? { url } : {}),
  };
}
