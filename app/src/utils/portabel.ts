/* ============================================================
 * 📦 utils/portabel — DIE eine Quelle für Datei-Export/-Import
 * (RED-Standard, Blueprint-Regel „jedes Modul hat Export/Import").
 * Vorher war Download-Logik in ≥5 Views dupliziert — neue Module
 * nutzen NUR noch diese Helfer. Browser-only, keine Dependencies.
 * ============================================================ */

/** Datei im Browser herunterladen (Blob + unsichtbarer Link). */
export function ladeHerunter(dateiname: string, inhalt: string, mime = "application/octet-stream") {
  const blob = new Blob([inhalt], { type: mime + ";charset=utf-8" });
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

/** Datei aus einem <input type="file"> als Text lesen. */
export function liesDateiAlsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ""));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}
