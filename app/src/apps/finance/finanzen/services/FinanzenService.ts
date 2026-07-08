import type { DB, FinanzEintrag } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";
import { iso } from "../../../../utils/date";

export interface NeuerFinanzEintrag {
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  date: string;
  note: string;
}

export function addEintrag(input: NeuerFinanzEintrag) {
  return (db: DB) => {
    const eintrag: FinanzEintrag = {
      id: uid(),
      betrag: input.betrag,
      typ: input.typ,
      kat: input.kat,
      date: input.date || iso(new Date()),
      note: input.note,
      quelle: "manuell",
    };
    db.finanzen.eintraege.push(eintrag);
    emit("buchung.neu", `${eintrag.typ} CHF ${eintrag.betrag} · ${eintrag.kat}`);
  };
}

export function deleteEintrag(id: string) {
  return (db: DB) => {
    db.finanzen.eintraege = db.finanzen.eintraege.filter((e) => e.id !== id);
  };
}

export function setBudget(budget: number) {
  return (db: DB) => {
    db.finanzen.budget = budget;
  };
}

export interface FinanzenTotals {
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
}

export function computeTotals(eintraege: FinanzEintrag[]): FinanzenTotals {
  const einnahmen = eintraege
    .filter((e) => e.typ === "ein")
    .reduce((s, e) => s + e.betrag, 0);
  const ausgaben = eintraege
    .filter((e) => e.typ === "aus")
    .reduce((s, e) => s + e.betrag, 0);
  return { einnahmen, ausgaben, bilanz: einnahmen - ausgaben };
}

/* ===== Kategorien-Analyse ===== */
export interface KategorieSumme {
  kat: string;
  summe: number;
  anteil: number; // 0..100
}

export function kategorienAnalyse(eintraege: FinanzEintrag[], monatPrefix?: string): KategorieSumme[] {
  const relevant = eintraege.filter(
    (e) => e.typ === "aus" && (!monatPrefix || e.date?.startsWith(monatPrefix))
  );
  const total = relevant.reduce((s, e) => s + e.betrag, 0);
  const map = new Map<string, number>();
  relevant.forEach((e) => map.set(e.kat || "Sonstiges", (map.get(e.kat || "Sonstiges") || 0) + e.betrag));
  return [...map.entries()]
    .map(([kat, summe]) => ({ kat, summe, anteil: total ? Math.round((summe / total) * 100) : 0 }))
    .sort((a, b) => b.summe - a.summe);
}

/* ===== Monatsbericht ===== */
export interface MonatsBericht {
  monat: string; // YYYY-MM
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
  anzahl: number;
  groessteAusgabe: FinanzEintrag | null;
  topKategorien: KategorieSumme[];
}

export function monatsBericht(eintraege: FinanzEintrag[], monat: string): MonatsBericht {
  const rel = eintraege.filter((e) => e.date?.startsWith(monat));
  const { einnahmen, ausgaben, bilanz } = computeTotals(rel);
  const ausgabenListe = rel.filter((e) => e.typ === "aus");
  const groesste = ausgabenListe.length
    ? ausgabenListe.reduce((m, e) => (e.betrag > m.betrag ? e : m))
    : null;
  return {
    monat,
    einnahmen,
    ausgaben,
    bilanz,
    anzahl: rel.length,
    groessteAusgabe: groesste,
    topKategorien: kategorienAnalyse(eintraege, monat).slice(0, 5),
  };
}

export interface MonatsTrendPunkt {
  monat: string; // "YYYY-MM"
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
}

/** Verlauf der letzten n Kalendermonate (inkl. aktuellem), älteste zuerst. */
export function monatsTrend(eintraege: FinanzEintrag[], n = 6): MonatsTrendPunkt[] {
  const jetzt = new Date();
  const punkte: MonatsTrendPunkt[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(jetzt.getFullYear(), jetzt.getMonth() - i, 1);
    const monat = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const { einnahmen, ausgaben, bilanz } = computeTotals(eintraege.filter((e) => e.date?.startsWith(monat)));
    punkte.push({ monat, einnahmen, ausgaben, bilanz });
  }
  return punkte;
}

export function verfuegbareMonate(eintraege: FinanzEintrag[]): string[] {
  const set = new Set<string>();
  eintraege.forEach((e) => { if (e.date?.length >= 7) set.add(e.date.slice(0, 7)); });
  return [...set].sort().reverse();
}

/* ===== CSV-Import (Grundstufe, ohne externe Dienste) =====
 * Erkennt Trennzeichen (; , Tab), Datumsformate (TT.MM.JJJJ / JJJJ-MM-TT)
 * und Beträge mit Komma oder Punkt. Negative Beträge = Ausgabe. */
export interface CsvZeile {
  date: string;
  betrag: number;
  typ: "ein" | "aus";
  note: string;
}

function parseDatum(s: string): string | null {
  const t = s.trim().replace(/"/g, "");
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
}

function parseBetrag(s: string): number | null {
  const t = s.trim().replace(/"/g, "").replace(/\s|'/g, "");
  if (!/^-?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{1,2})?$|^-?\d+(?:[.,]\d{1,2})?$/.test(t)) return null;
  // letztes Komma/Punkt als Dezimaltrenner interpretieren
  const lastComma = t.lastIndexOf(",");
  const lastDot = t.lastIndexOf(".");
  let norm = t;
  if (lastComma > lastDot) norm = t.replace(/\./g, "").replace(",", ".");
  else norm = t.replace(/,/g, "");
  const n = parseFloat(norm);
  return Number.isFinite(n) ? n : null;
}

export function parseCsv(text: string): CsvZeile[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const first = lines[0];
  const delim = first.includes(";") ? ";" : first.includes("\t") ? "\t" : ",";
  const rows: CsvZeile[] = [];
  for (const line of lines) {
    const cells = line.split(delim);
    let date: string | null = null;
    let betrag: number | null = null;
    const noteParts: string[] = [];
    for (const c of cells) {
      if (date === null) {
        const d = parseDatum(c);
        if (d) { date = d; continue; }
      }
      if (betrag === null) {
        const b = parseBetrag(c);
        if (b !== null && c.trim() !== "") { betrag = b; continue; }
      }
      const clean = c.replace(/"/g, "").trim();
      if (clean) noteParts.push(clean);
    }
    if (date && betrag !== null && betrag !== 0) {
      rows.push({
        date,
        betrag: Math.abs(betrag),
        typ: betrag < 0 ? "aus" : "ein",
        note: noteParts.join(" · ").slice(0, 120),
      });
    }
  }
  return rows;
}

export function importCsvZeilen(zeilen: CsvZeile[], kat: string) {
  return (db: DB) => {
    zeilen.forEach((z) => {
      db.finanzen.eintraege.push({
        id: uid(),
        betrag: z.betrag,
        typ: z.typ,
        kat,
        date: z.date,
        note: z.note,
        quelle: "csv-import",
      });
    });
  };
}
