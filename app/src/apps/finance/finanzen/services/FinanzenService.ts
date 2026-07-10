import type { DB, FinanzEintrag } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";
import { iso } from "../../../../utils/date";
import { erkenneKategorie, lerneKategorie } from "./KategorieEngine";

/** Standard-Einnahmen-Kategorien (Wunschliste: Gehalt/Nebeneinkünfte/
 * Dividenden/Zinsen/Cashback/Sonstiges) — Nutzer kann eigene ergänzen. */
export const EINNAHMEN_STANDARD = ["Gehalt", "Nebeneinkünfte", "Dividenden", "Zinsen", "Cashback", "Sonstige Einnahmen"];

export function einnahmenKategorien(db: DB): string[] {
  const eigene = db.finanzen.einnahmenKategorien;
  return eigene && eigene.length ? eigene : EINNAHMEN_STANDARD;
}

export function addEinnahmenKategorie(kat: string) {
  return (db: DB) => {
    const k = kat.trim();
    if (!k) return;
    if (!db.finanzen.einnahmenKategorien || !db.finanzen.einnahmenKategorien.length) {
      db.finanzen.einnahmenKategorien = [...EINNAHMEN_STANDARD];
    }
    if (!db.finanzen.einnahmenKategorien.includes(k)) db.finanzen.einnahmenKategorien.push(k);
  };
}

export interface NeuerFinanzEintrag {
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  date: string;
  note: string;
  kontoId?: string;
  beleg?: string;
  geteilt?: boolean;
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
      kontoId: input.kontoId || undefined,
      beleg: input.beleg?.trim() || undefined,
      geteilt: input.geteilt || undefined,
    };
    db.finanzen.eintraege.push(eintrag);
    // Nutzer-Wahl merken: künftige Vorschläge (CSV-Import & Auto-Kategorie) lernen dazu.
    lerneKategorie(input.note, input.kat)(db);
    emit("buchung.neu", `${eintrag.typ} CHF ${eintrag.betrag} · ${eintrag.kat}`);
  };
}

/** Kategorie-Vorschlag für einen Freitext, für Live-Vorschläge in der Erfassungs-UI. */
export function vorschlagFuer(note: string, db: DB): string | null {
  return erkenneKategorie(note, db.finanzenExtra);
}

export function deleteEintrag(id: string) {
  return (db: DB) => {
    db.finanzen.eintraege = db.finanzen.eintraege.filter((e) => e.id !== id);
  };
}

/** Bestehende Buchung korrigieren (Betrag/Typ/Kategorie/Datum/Notiz/Konto).
 * id und quelle bleiben unverändert — die Herkunft der Buchung wird nie
 * umgeschrieben. Kategorie-Korrektur wird gelernt wie bei addEintrag. */
export function updateEintrag(id: string, patch: Partial<NeuerFinanzEintrag>) {
  return (db: DB) => {
    const e = db.finanzen.eintraege.find((x) => x.id === id);
    if (!e) return;
    if (patch.betrag !== undefined && patch.betrag > 0) e.betrag = patch.betrag;
    if (patch.typ !== undefined) e.typ = patch.typ;
    if (patch.date !== undefined && patch.date) e.date = patch.date;
    if (patch.note !== undefined) e.note = patch.note;
    if (patch.kontoId !== undefined) e.kontoId = patch.kontoId || undefined;
    if (patch.beleg !== undefined) e.beleg = patch.beleg.trim() || undefined;
    if (patch.geteilt !== undefined) e.geteilt = patch.geteilt || undefined;
    if (patch.kat !== undefined && patch.kat) {
      e.kat = patch.kat;
      lerneKategorie(e.note, patch.kat)(db);
    }
  };
}

export function setBudget(budget: number) {
  return (db: DB) => {
    db.finanzen.budget = budget;
  };
}

/** Große-Ausgabe-Wächter (500er #274): Schwelle setzen, 0 = aus. */
export function setGrossAusgabeLimit(limit: number) {
  return (db: DB) => {
    db.finanzen.grossAusgabeLimit = limit > 0 ? limit : undefined;
  };
}

/** Duplikat-Check für MANUELLE Buchungen (500er #269): gleicher Tag, gleicher
 * Betrag (±0.01) und gleiche Notiz → wahrscheinlich doppelt erfasst. */
export function istManuellesDuplikat(input: NeuerFinanzEintrag, bestehende: FinanzEintrag[]): boolean {
  const note = input.note.trim().toLowerCase();
  const datum = input.date || iso(new Date());
  return bestehende.some(
    (e) =>
      e.typ === input.typ &&
      e.date === datum &&
      Math.abs(e.betrag - input.betrag) <= 0.01 &&
      e.note.trim().toLowerCase() === note
  );
}

export interface FinanzenTotals {
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
}

export function computeTotals(eintraege: FinanzEintrag[]): FinanzenTotals {
  // Umbuchungen zwischen eigenen Konten (500er #257) sind weder Einnahme noch
  // Ausgabe — sie zählen nur in den Konto-Salden (KontenService), nicht hier.
  const relevant = eintraege.filter((e) => e.quelle !== "umbuchung");
  const einnahmen = relevant
    .filter((e) => e.typ === "ein")
    .reduce((s, e) => s + e.betrag, 0);
  const ausgaben = relevant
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
    (e) => e.typ === "aus" && e.quelle !== "umbuchung" && (!monatPrefix || e.date?.startsWith(monatPrefix))
  );
  const total = relevant.reduce((s, e) => s + e.betrag, 0);
  const map = new Map<string, number>();
  relevant.forEach((e) => map.set(e.kat || "Sonstiges", (map.get(e.kat || "Sonstiges") || 0) + e.betrag));
  return [...map.entries()]
    .map(([kat, summe]) => ({ kat, summe, anteil: total ? Math.round((summe / total) * 100) : 0 }))
    .sort((a, b) => b.summe - a.summe);
}

/* ===== Fixkosten vs. variable Kosten ===== */

export function toggleKategorieFix(kat: string) {
  return (db: DB) => {
    if (!db.finanzen.kategorienFix) db.finanzen.kategorienFix = {};
    if (db.finanzen.kategorienFix[kat]) delete db.finanzen.kategorienFix[kat];
    else db.finanzen.kategorienFix[kat] = true;
  };
}

export interface FixVariabel {
  fix: number;
  variabel: number;
}

/** Ausgaben des Monats in Fixkosten (markierte Kategorien) und variable
 * Kosten aufteilen — zeigt, wie viel vom Budget wirklich beeinflussbar ist. */
export function fixVariabelSplit(eintraege: FinanzEintrag[], fixKats: Record<string, boolean>, monatPrefix: string): FixVariabel {
  let fix = 0, variabel = 0;
  for (const e of eintraege) {
    if (e.typ !== "aus" || !e.date?.startsWith(monatPrefix)) continue;
    if (fixKats[e.kat || "Sonstiges"]) fix += e.betrag;
    else variabel += e.betrag;
  }
  return { fix: Math.round(fix), variabel: Math.round(variabel) };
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

/**
 * `analyseVoll` optional: wenn der Aufrufer die volle Kategorien-Analyse des Monats
 * schon berechnet hat (z. B. für eine eigene Anzeige), hier durchreichen statt sie
 * ein zweites Mal zu berechnen.
 */
export function monatsBericht(eintraege: FinanzEintrag[], monat: string, analyseVoll?: KategorieSumme[]): MonatsBericht {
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
    topKategorien: (analyseVoll ?? kategorienAnalyse(eintraege, monat)).slice(0, 5),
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

/**
 * Erkennt, ob eine CSV-Zeile schon als Eintrag existiert (gleiches Datum, Betrag
 * innerhalb 0.01, Notiz-Anfang deckt sich) — verhindert Doppel-Import bei
 * wiederholtem Datei-Upload. Heuristisch wie vanilla js/finanzen-pro.js.
 */
export function istDuplikat(z: CsvZeile, bestehende: FinanzEintrag[]): boolean {
  const praefix = z.note.toLowerCase().slice(0, 8).trim();
  return bestehende.some((e) => {
    if (e.date !== z.date || e.typ !== z.typ) return false;
    if (Math.abs(e.betrag - z.betrag) > 0.01) return false;
    if (!praefix) return true; // keine Notiz auf beiden Seiten → Datum+Betrag genügt
    return e.note.toLowerCase().includes(praefix) || z.note.toLowerCase().includes(e.note.toLowerCase().slice(0, 8).trim());
  });
}

export interface CsvVorschauZeile extends CsvZeile {
  duplikat: boolean;
  vorschlagKat: string | null;
}

/** Reichert geparste Zeilen mit Duplikat-Status und Kategorie-Vorschlag an — für die Vorschau-UI. */
export function bewerteVorschau(zeilen: CsvZeile[], db: DB): CsvVorschauZeile[] {
  return zeilen.map((z) => ({
    ...z,
    duplikat: istDuplikat(z, db.finanzen.eintraege),
    vorschlagKat: erkenneKategorie(z.note, db.finanzenExtra),
  }));
}

/**
 * Importiert Zeilen; Duplikate werden standardmässig übersprungen (Geld darf durch
 * Re-Import nicht verdoppelt werden). Jede Zeile bekommt ihre erkannte Kategorie,
 * `fallbackKat` gilt nur wenn nichts erkannt wurde. Zähle importiert/übersprungen
 * VOR dem Aufruf über `zeilen.filter(z => z.duplikat)` — der Mutator selbst liefert
 * kein Ergebnis zurück (Store-Konvention `(draft: DB) => void`).
 */
export function importCsvZeilen(zeilen: CsvVorschauZeile[], fallbackKat: string, duplikateUebernehmen = false) {
  return (db: DB) => {
    let importiert = 0;
    zeilen.forEach((z) => {
      if (z.duplikat && !duplikateUebernehmen) return;
      db.finanzen.eintraege.push({
        id: uid(),
        betrag: z.betrag,
        typ: z.typ,
        kat: z.vorschlagKat || fallbackKat,
        date: z.date,
        note: z.note,
        quelle: "csv-import",
      });
      importiert++;
    });
    emit("buchung.neu", `CSV-Import: ${importiert} Einträge`);
  };
}
