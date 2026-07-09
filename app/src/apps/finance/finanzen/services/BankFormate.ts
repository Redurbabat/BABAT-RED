import type { CsvZeile } from "./FinanzenService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🏦 Bank-CSV-Formate (Schweiz) — portiert aus js/finanzen-pro.js
 * (finParseCSV/finDetektFormat + Format-Parser). Erkennt PostFinance/
 * Raiffeisen/UBS/ZKB an den Kopfzeilen; alles andere geht an den
 * generischen Parser in FinanzenService.parseCsv.
 * ============================================================ */

export type BankFormat = "PostFinance" | "Raiffeisen" | "UBS" | "ZKB" | "Generisch";

export function detektiereFormat(raw: string): BankFormat {
  const r = raw.toLowerCase();
  if (r.includes("buchungsdatum") && r.includes("belastung in chf")) return "PostFinance";
  if (r.includes("buchungsdatum") && r.includes("belastung chf")) return "Raiffeisen";
  if (r.includes("trade date") && r.includes("value date")) return "UBS";
  if (r.includes("buchungsdatum") && r.includes("valuta") && !r.includes("belastung")) return "ZKB";
  return "Generisch";
}

function zelle(z: string): string[] {
  return z.replace(/^"|"$/g, "").split(/[;,\t]/).map((c) => c.replace(/^"|"$/g, "").trim());
}

function datumNorm(d: string): string {
  if (!d) return iso(new Date());
  const m = d.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})$/);
  if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  return iso(new Date());
}

function betragNorm(s: string | undefined): number | null {
  if (!s || !s.trim()) return null;
  const clean = s.replace(/[''\s]/g, "").replace(",", ".");
  const n = parseFloat(clean);
  return isNaN(n) ? null : n;
}

interface RohZeile { datum: string; text: string; betrag: number }

function zuCsvZeile(r: RohZeile): CsvZeile {
  return {
    date: r.datum,
    betrag: Math.abs(r.betrag),
    typ: r.betrag < 0 ? "aus" : "ein",
    note: r.text.slice(0, 120),
  };
}

function parsePostFinance(lines: string[]): RohZeile[] {
  const out: RohZeile[] = [];
  for (let i = 1; i < lines.length; i++) {
    const c = zelle(lines[i]);
    if (c.length < 3 || !c[0]) continue;
    const datum = datumNorm(c[0]);
    const text = c[1] || "";
    const belastung = betragNorm(c[2]);
    const gutschrift = betragNorm(c[3]);
    if (belastung) out.push({ datum, text, betrag: -Math.abs(belastung) });
    else if (gutschrift) out.push({ datum, text, betrag: Math.abs(gutschrift) });
  }
  return out;
}

function parseRaiffeisen(lines: string[]): RohZeile[] {
  const out: RohZeile[] = [];
  for (let i = 1; i < lines.length; i++) {
    const c = zelle(lines[i]);
    if (c.length < 4 || !c[0]) continue;
    const datum = datumNorm(c[0]);
    const text = c[2] || "";
    const belastung = betragNorm(c[3]);
    const gutschrift = betragNorm(c[4]);
    if (belastung && belastung < 0) out.push({ datum, text, betrag: belastung });
    else if (gutschrift && gutschrift > 0) out.push({ datum, text, betrag: gutschrift });
    else if (belastung) out.push({ datum, text, betrag: -Math.abs(belastung) });
  }
  return out;
}

function parseUBS(lines: string[]): RohZeile[] {
  const out: RohZeile[] = [];
  let start = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes("trade date")) { start = i + 1; break; }
  }
  for (let i = start; i < lines.length; i++) {
    const c = zelle(lines[i]);
    if (c.length < 4 || !c[0]) continue;
    const datum = datumNorm(c[0]);
    const betrag = betragNorm(c[2]);
    const text = c[5] || c[3] || "";
    if (betrag !== null && betrag !== 0) out.push({ datum, text, betrag });
  }
  return out;
}

function parseZKB(lines: string[]): RohZeile[] {
  const out: RohZeile[] = [];
  for (let i = 1; i < lines.length; i++) {
    const c = zelle(lines[i]);
    if (c.length < 4 || !c[0]) continue;
    const datum = datumNorm(c[0]);
    const text = c[2] || "";
    const betrag = betragNorm(c[3]);
    if (betrag !== null && betrag !== 0) out.push({ datum, text, betrag });
  }
  return out;
}

/** Bank-spezifisch parsen; null wenn kein Bank-Format erkannt wurde
 * (Aufrufer fällt dann auf den generischen Parser zurück). */
export function parseBankCsv(raw: string): { format: BankFormat; zeilen: CsvZeile[] } | null {
  const format = detektiereFormat(raw);
  if (format === "Generisch") return null;
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length < 2) return null;
  const roh =
    format === "PostFinance" ? parsePostFinance(lines) :
    format === "Raiffeisen" ? parseRaiffeisen(lines) :
    format === "UBS" ? parseUBS(lines) :
    parseZKB(lines);
  return { format, zeilen: roh.map(zuCsvZeile) };
}
