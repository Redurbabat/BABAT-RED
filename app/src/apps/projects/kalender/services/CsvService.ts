import type { KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { leseKalenderDetails, schreibeKalenderDetails } from "./KalenderExportDetails";

const HEADER = [
  "Titel",
  "Datum",
  "Bis",
  "Zeit",
  "BisZeit",
  "Ort",
  "Kategorie",
  "Wiederholung",
  "WiederholenBis",
  "Notiz",
  "RedMetadatenV1",
];

function csvField(v: string): string {
  const s = v ?? "";
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportCsv(events: KalenderEvent[]): string {
  const rows = [HEADER];
  events.forEach((e) => {
    rows.push([
      e.title || "",
      e.date || "",
      e.endDate || "",
      e.time || "",
      e.endTime || "",
      e.ort || "",
      e.catId || "",
      e.recur || "none",
      e.recurUntil || "",
      e.note || "",
      schreibeKalenderDetails(e),
    ]);
  });
  return rows.map((r) => r.map(csvField).join(",")).join("\r\n");
}

function parseRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;
  const n = text.length;

  const endField = () => {
    row.push(field);
    field = "";
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  while (i < n) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (c === ",") {
      endField();
      i++;
      continue;
    }
    if (c === "\r") {
      i++;
      continue;
    }
    if (c === "\n") {
      endRow();
      i++;
      continue;
    }
    field += c;
    i++;
  }
  if (field !== "" || row.length > 0) endRow();
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toRecur(v: string): KalenderEvent["recur"] {
  if (v === "daily" || v === "weekly" || v === "monthly" || v === "yearly") return v;
  return "none";
}

function rowToEvent(cols: string[]): KalenderEvent {
  return {
    id: uid(),
    title: cols[0] || "",
    date: cols[1] || "",
    endDate: cols[2] || "",
    time: cols[3] || "",
    endTime: cols[4] || "",
    ort: cols[5] || "",
    catId: cols[6] || "",
    recur: toRecur(cols[7] || "none"),
    recurUntil: cols[8] || "",
    note: cols[9] || "",
    ...leseKalenderDetails(cols[10] || ""),
  };
}

export function parseCsv(text: string): KalenderEvent[] {
  const rows = parseRows(text);
  if (rows.length === 0) return [];

  const first = rows[0];
  const looksLikeHeader = !(first[1] && DATE_RE.test(first[1].trim()));
  const dataRows = looksLikeHeader ? rows.slice(1) : rows;

  return dataRows.filter((r) => r.some((c) => c.trim() !== "")).map(rowToEvent);
}
