import type { DB, MemoryFakt } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { kalenderwoche, leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { coreSnapshot, snapshotAlsText } from "../../../../core/CoreSnapshot";
import { sucheRelevant } from "../../../../utils/textRelevanz";

/* ============================================================
 * RED OS — Gedächtnis (siehe brain/MEMORY.md)
 * Kurzzeit: Ereignis-Log (max 200) → Mittelfristig: Wochen-
 * Zusammenfassungen (max 26) → Langzeit: Fakten (nutzerverwaltet).
 * ============================================================ */

export function merkeEreignis(text: string, quelle: string) {
  return (db: DB) => {
    const m = ros(db).memory;
    m.kurzzeit = [{ id: uid(), text, zeit: new Date().toISOString(), quelle }, ...m.kurzzeit].slice(0, 200);
  };
}

/* Kappe wie kurzzeit (200) / mittelfristig (26): ohne sie wächst langzeit unbegrenzt —
 * allein jeder RED-MAX-Run schreibt einen Fakt. Älteste fliegen zuerst raus. */
const LANGZEIT_MAX = 300;

export function addFakt(text: string, art?: MemoryFakt["art"]) {
  return (db: DB) => {
    const m = ros(db).memory;
    const fakt: MemoryFakt = { id: uid(), text: text.trim(), zeit: new Date().toISOString(), ...(art ? { art } : {}) };
    m.langzeit = [...m.langzeit, fakt].slice(-LANGZEIT_MAX);
  };
}

export function delFakt(id: string) {
  return (db: DB) => {
    const m = ros(db).memory;
    m.langzeit = m.langzeit.filter((f) => f.id !== id);
  };
}

/** Regelbasierte Wochen-Zusammenfassung aus echten App-Daten. */
export function baueWochenZusammenfassung(db: DB): string {
  const heute = iso(new Date());
  const monat = heute.slice(0, 7);
  const eintraege = (db.finanzen?.eintraege || []).filter((e) => e.date?.startsWith(monat));
  const ein = eintraege.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
  const aus = eintraege.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
  const gwh = db.gewohnheiten || [];
  // "keine Gewohnheiten angelegt" ≠ "0 % erledigt" — der Text soll das unterscheiden.
  const gwhText = gwh.length
    ? `${Math.round((gwh.filter((g) => (g.checks || []).includes(heute)).length / gwh.length) * 100)}%`
    : "keine angelegt";
  const karten = (db.flashcards || []).filter((k) => (k.srsWdh ?? 0) > 0).length;
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage).length;
  const offeneHa = (db.hausaufgaben || []).filter((h) => !h.done).length;
  return (
    `Monatsbilanz bisher: ${Math.round(ein - aus)} CHF. ` +
    `Gewohnheiten heute: ${gwhText}. Karten im Training: ${karten}. ` +
    `Wissens-Notizen: ${notizen}. Offene Hausaufgaben: ${offeneHa}.`
  );
}

export function speichereWochenZusammenfassung(zusammenfassung: string) {
  return (db: DB) => {
    const m = ros(db).memory;
    const woche = kalenderwoche();
    m.mittelfristig = [{ woche, zusammenfassung }, ...m.mittelfristig.filter((w) => w.woche !== woche)].slice(0, 26);
  };
}

/* Fakten-Liste ab dieser Größe wird gegen die aktuelle Frage relevanzsortiert statt
 * komplett eingefügt — darunter lohnt sich die Filterung nicht (alles passt sowieso). */
const FAKTEN_RELEVANZ_SCHWELLE = 8;
const FAKTEN_TOP_N = 8;

/** Kontext-Block für Agenten-Anfragen (siehe brain/MEMORY.md).
 * Seit R2 zusätzlich mit Live-Kennzahlen aus der Core-Read-API —
 * consent-gefiltert, nur Aggregate (core/CoreSnapshot.ts).
 * `frage` (optional): wenn gesetzt und die Langzeit-Fakten die Schwelle überschreiten,
 * werden nur die zur Frage relevantesten Fakten eingefügt (BM25, lokal, kein Server) —
 * statt blind ALLE Fakten für jede Anfrage mitzuschicken. Ohne `frage` (z. B. Planner-/
 * CEO-Kontexte ohne konkrete Nutzerfrage) bleibt das Verhalten wie zuvor: alles rein. */
export function baueKontext(db: DB, frage?: string): string {
  const m = leseRedOs(db).memory;
  const teile: string[] = [];
  teile.push(`Nutzer: ${db.profil.name || "Ich"} — Elektriker, Ziel: alle Schulfächer auf Note 6. Sprache: Deutsch.`);
  teile.push("Aktuelle Kennzahlen (nur freigegebene Bereiche):\n" + snapshotAlsText(coreSnapshot(db)));
  if (m.langzeit.length) {
    const relevant = frage && m.langzeit.length > FAKTEN_RELEVANZ_SCHWELLE
      ? sucheRelevant(m.langzeit, frage, (f) => f.text).slice(0, FAKTEN_TOP_N)
      : m.langzeit;
    const gezeigt = relevant.length ? relevant : m.langzeit; // Frage traf keinen Fakten-Begriff ⇒ nicht leer zeigen
    teile.push("Fakten:\n" + gezeigt.map((f) => `- ${f.text}`).join("\n"));
  }
  const woche = m.mittelfristig[0];
  if (woche) teile.push(`Diese Woche (${woche.woche}): ${woche.zusammenfassung}`);
  const letzte = m.kurzzeit.slice(0, 10);
  if (letzte.length) teile.push("Zuletzt passiert:\n" + letzte.map((e) => `- ${e.text}`).join("\n"));
  return teile.join("\n\n");
}
