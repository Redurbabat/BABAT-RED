import type { DB, LexisNiveau, LexisWort } from "../../../../database/schema";
import { leseLexis, addEigenesWort } from "../../lexis/services/LexisService";
import { ladeCsvHerunter, ladeHerunter, parseCsv } from "../../../../utils/portabel";

/* ============================================================
 * 📄 Lexis-CSV (Blueprint LEX-004) — eigene Vokabeln als CSV
 * exportieren/importieren. DÜNNE Schicht: Export liest den
 * LexisState, Import komponiert den vorhandenen (duplikatsicheren)
 * addEigenesWort-Mutator — KEINE doppelte Wort-Logik.
 * ============================================================ */

const KOPF = ["wort", "uebersetzung", "art", "niveau", "thema", "beispiel", "beispielUebersetzung"];
const ARTEN: LexisWort["art"][] = ["substantiv", "verb", "adjektiv", "adverb", "pronomen", "zahl", "phrase", "partikel"];
const NIVEAUS: LexisNiveau[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const IMPORT_KAPPE = 500;

/** Eigene Wörter der aktiven Sprache als CSV-Datei herunterladen. */
export function exportiereEigeneCsv(db: DB): number {
  const lx = leseLexis(db);
  const eigene = (lx.sprachen[lx.aktiv]?.woerter ?? []).filter((w) => w.quelle === "eigen");
  ladeCsvHerunter(
    `lexis-${lx.aktiv}-eigene-woerter.csv`,
    KOPF,
    eigene.map((w) => [w.wort, w.uebers, w.art, w.niveau, w.thema, w.bsp, w.bspUebers]),
  );
  return eigene.length;
}

/** 500er #70 — eigene Wörter als Anki-Klartext (.txt) exportieren:
 * Gegenstück zum Anki-TXT-Import; Feld 1 Wort · Feld 2 Übersetzung (+Beispiel). */
export function exportiereAnkiTxt(db: DB): number {
  const lx = leseLexis(db);
  const eigene = (lx.sprachen[lx.aktiv]?.woerter ?? []).filter((w) => w.quelle === "eigen");
  const tab = (s: string | undefined) => (s ?? "").replace(/[\t\n]/g, " ");
  const zeilen = eigene.map((w) => `${tab(w.wort)}\t${tab(w.uebers)}${w.bsp ? `\t${tab(w.bsp)}` : ""}`);
  ladeHerunter(
    `lexis-${lx.aktiv}-anki.txt`,
    `#separator:tab\n#html:false\n${zeilen.join("\n")}\n`,
    "text/plain",
  );
  return eigene.length;
}

/** CSV-Text → Mutator, der jede Zeile über addEigenesWort einspielt (duplikatsicher). */
export function importiereCsv(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const zeilen = parseCsv(text);
  if (!zeilen.length) throw new Error("Leere Datei");
  // Kopfzeile überspringen, wenn sie nach unserem Format aussieht
  const start = zeilen[0][0]?.toLowerCase() === "wort" ? 1 : 0;
  const daten = zeilen.slice(start, start + IMPORT_KAPPE).filter((z) => z[0]?.trim() && z[1]?.trim());
  if (!daten.length) throw new Error("Keine gültigen Zeilen (Spalten: wort, uebersetzung, …)");
  const mutator = (db: DB) => {
    for (const z of daten) {
      addEigenesWort({
        wort: z[0], uebers: z[1],
        art: ARTEN.includes(z[2] as LexisWort["art"]) ? (z[2] as LexisWort["art"]) : "substantiv",
        niveau: NIVEAUS.includes(z[3] as LexisNiveau) ? (z[3] as LexisNiveau) : "A1",
        thema: z[4] || "Import",
        bsp: z[5], bspUebers: z[6],
      })(db);
    }
  };
  return { mutator, anzahl: daten.length };
}

/* ---------- 🃏 Anki-Import (LX-075) — über Ankis TXT-Export ----------
 * Anki → Exportieren → „Notizen im Klartext (.txt)" liefert TSV mit
 * optionalen `#…`-Kopfzeilen. .apkg (SQLite) BEWUSST nicht: bräuchte die
 * Dependency sql.js (~1 MB) — der TXT-Weg deckt den Nutzen ohne Paket. */

/** Anki-Feld säubern: HTML, [sound:…]-Marker, Cloze-Klammern, Entities.
 * Exportiert (500er #189): auch der Flashcards-Import nutzt DIESE eine Quelle. */
export function ankiFeld(s: string): string {
  return s
    .replace(/\[sound:[^\]]*\]/gi, " ")
    .replace(/\{\{c\d+::([^}:]*)(?:::[^}]*)?\}\}/g, "$1")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Sieht der Text nach einem Anki-TXT-Export aus? (Weiche für den Import.) */
export function istAnkiTxt(text: string): boolean {
  const t = text.trimStart();
  if (t.startsWith("#separator") || t.startsWith("#html")) return true;
  const ersteDaten = t.split("\n").find((z) => z.trim() && !z.startsWith("#"));
  return !!ersteDaten && ersteDaten.includes("\t");
}

/** Anki-TXT → Mutator über die duplikatsichere Wort-Anlage (Feld 1 = Wort, Feld 2 = Übersetzung). */
export function importiereAnkiTxt(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const zeilen = text.split(/\r?\n/)
    .filter((z) => z.trim() && !z.startsWith("#"))
    .map((z) => z.split("\t").map(ankiFeld))
    .filter((f) => f[0] && f[1])
    .slice(0, IMPORT_KAPPE);
  if (!zeilen.length) throw new Error("Keine Anki-Zeilen gefunden (erwartet: Tab-getrennt, Feld 1 = Wort, Feld 2 = Übersetzung)");
  const mutator = (db: DB) => {
    for (const f of zeilen) {
      addEigenesWort({ wort: f[0], uebers: f[1], art: "substantiv", niveau: "A1", thema: "Anki-Import", bsp: f[2] ?? "", bspUebers: f[3] ?? "" })(db);
    }
  };
  return { mutator, anzahl: zeilen.length };
}
