import type { DB, MemoryFakt } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { kalenderwoche, leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { coreSnapshot, snapshotAlsText } from "../../../../core/CoreSnapshot";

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

export function addFakt(text: string) {
  return (db: DB) => {
    const m = ros(db).memory;
    const fakt: MemoryFakt = { id: uid(), text: text.trim(), zeit: new Date().toISOString() };
    m.langzeit = [...m.langzeit, fakt];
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
  const gwhQuote = gwh.length
    ? Math.round((gwh.filter((g) => (g.checks || []).includes(heute)).length / gwh.length) * 100)
    : 0;
  const karten = (db.flashcards || []).filter((k) => (k.srsWdh ?? 0) > 0).length;
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage).length;
  const offeneHa = (db.hausaufgaben || []).filter((h) => !h.done).length;
  return (
    `Monatsbilanz bisher: ${Math.round(ein - aus)} CHF. ` +
    `Gewohnheiten heute: ${gwhQuote}%. Karten im Training: ${karten}. ` +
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

/** Kontext-Block für Agenten-Anfragen (siehe brain/MEMORY.md).
 * Seit R2 zusätzlich mit Live-Kennzahlen aus der Core-Read-API —
 * consent-gefiltert, nur Aggregate (core/CoreSnapshot.ts). */
export function baueKontext(db: DB): string {
  const m = leseRedOs(db).memory;
  const teile: string[] = [];
  teile.push(`Nutzer: ${db.profil.name || "Ich"} — Elektriker, Ziel: alle Schulfächer auf Note 6. Sprache: Deutsch.`);
  teile.push("Aktuelle Kennzahlen (nur freigegebene Bereiche):\n" + snapshotAlsText(coreSnapshot(db)));
  if (m.langzeit.length) teile.push("Fakten:\n" + m.langzeit.map((f) => `- ${f.text}`).join("\n"));
  const woche = m.mittelfristig[0];
  if (woche) teile.push(`Diese Woche (${woche.woche}): ${woche.zusammenfassung}`);
  const letzte = m.kurzzeit.slice(0, 10);
  if (letzte.length) teile.push("Zuletzt passiert:\n" + letzte.map((e) => `- ${e.text}`).join("\n"));
  return teile.join("\n\n");
}
