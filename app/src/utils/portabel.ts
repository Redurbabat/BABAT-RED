/* ============================================================
 * 📦 utils/portabel — DIE eine Quelle für Datei-Export/-Import
 * (RED-Standard, Blueprint-Regel „jedes Modul hat Export/Import").
 * Vorher war Download-Logik in ≥5 Views dupliziert — neue Module
 * nutzen NUR noch diese Helfer. Browser-only, keine Dependencies.
 * ============================================================ */

/** Datei im Browser herunterladen (Blob + unsichtbarer Link). */
export function ladeHerunter(dateiname: string, inhalt: string, mime = "application/octet-stream") {
  ladeBlobHerunter(dateiname, new Blob([inhalt], { type: mime + ";charset=utf-8" }));
}

/** Fertigen Blob herunterladen (PNG-Screenshots, ZIPs, PDF-Ergebnisse) —
 * EINE Quelle statt Inline-Kopien in den Views (Audit-Konsolidierung). */
export function ladeBlobHerunter(dateiname: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = dateiname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function ladeJsonHerunter(dateiname: string, objekt: unknown) {
  ladeHerunter(dateiname, JSON.stringify(objekt, null, 2), "application/json");
}

/** CSV-Zeile RFC-konform quoten (Kommas, Anführungszeichen, Zeilenumbrüche). */
function csvZelle(v: string | number | boolean): string {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function ladeCsvHerunter(dateiname: string, kopf: string[], zeilen: (string | number | boolean)[][]) {
  const text = [kopf, ...zeilen].map((z) => z.map(csvZelle).join(",")).join("\r\n");
  ladeHerunter(dateiname, "﻿" + text, "text/csv"); // BOM für Excel-Umlaute
}

/** Einfacher CSV-Parser (Komma, Anführungszeichen, \r\n) — Gegenstück zu ladeCsvHerunter. */
export function parseCsv(text: string): string[][] {
  const zeilen: string[][] = [];
  let zelle = "", zeile: string[] = [], inQuote = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuote) {
      if (c === '"' && src[i + 1] === '"') { zelle += '"'; i++; }
      else if (c === '"') inQuote = false;
      else zelle += c;
    } else if (c === '"') inQuote = true;
    else if (c === ",") { zeile.push(zelle); zelle = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      zeile.push(zelle); zelle = "";
      if (zeile.some((z) => z !== "")) zeilen.push(zeile);
      zeile = [];
    } else zelle += c;
  }
  zeile.push(zelle);
  if (zeile.some((z) => z !== "")) zeilen.push(zeile);
  return zeilen;
}

/** Datei als ArrayBuffer lesen (EPUB/Binär — EINE Quelle, Muster liesDateiAlsText). */
export function liesDateiAlsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as ArrayBuffer);
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(file);
  });
}

/** Datei aus einem <input type="file"> als Text lesen. */
export function liesDateiAlsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ""));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}

/** 📅 Termine als iCalendar (.ics) — browser-echte Alternative zum Cloud-Sync.
 * Minimales, valides VCALENDAR ohne Fremd-Bibliothek. */
export function ladeIcsHerunter(dateiname: string, termine: { title: string; date: string; time?: string; endTime?: string; ort?: string }[]) {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const dt = (datum: string, zeit?: string) =>
    zeit ? datum.replace(/-/g, "") + "T" + zeit.replace(":", "") + "00" : datum.replace(/-/g, "");
  const zeilen = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BABAT RED//DE"];
  for (const t of termine) {
    zeilen.push("BEGIN:VEVENT");
    zeilen.push("UID:" + Math.random().toString(36).slice(2) + "@babat-red");
    zeilen.push(t.time ? `DTSTART:${dt(t.date, t.time)}` : `DTSTART;VALUE=DATE:${dt(t.date)}`);
    if (t.endTime) zeilen.push(`DTEND:${dt(t.date, t.endTime)}`);
    zeilen.push("SUMMARY:" + esc(t.title));
    if (t.ort) zeilen.push("LOCATION:" + esc(t.ort));
    zeilen.push("END:VEVENT");
  }
  zeilen.push("END:VCALENDAR");
  ladeHerunter(dateiname, zeilen.join("\r\n"), "text/calendar");
}
