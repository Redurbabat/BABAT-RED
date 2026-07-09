import type { DB } from "../../../../database/schema";
import { findAgent } from "../../../ai/agenten/data/agents";
import { ollamaEinzelAnfrage } from "../../../ai/agenten/services/OllamaService";
import { computeTotals, kategorienAnalyse, monatsTrend } from "./FinanzenService";
import { budgetUebersicht, erkenneAbos, aboMonatssumme, aktuellesYm } from "../../budget/services/BudgetService";
import { saldenJeKonto, liquiditaet } from "./KontenService";
import { kredite, gesamtRestschuld } from "./KreditService";

/**
 * RED Finanzanalyse — komponiert den realen Finanz-Stand (deterministisch,
 * ohne KI) zu einem kompakten Kontext und lässt MINT (finance-Agent) daraus
 * eine Analyse/Empfehlung schreiben. Choke-Point bleibt `kiChat`/
 * `ollamaEinzelAnfrage` (Ops-Trace/Provider-Wahl greifen automatisch wie
 * überall sonst) — hier wird NICHTS Neues an KI-Anbindung gebaut.
 * Tresor/Tagebuch/Intima fließen nie ein (nicht Teil von db.finanzen*).
 */

/** Rein deterministischer Text-Kontext — auch ohne KI nützlich zum Nachlesen. */
export function baueFinanzKontext(db: DB): string {
  const eintraege = db.finanzen.eintraege;
  const ym = aktuellesYm();
  const { einnahmen, ausgaben, bilanz } = computeTotals(eintraege.filter((e) => e.date?.startsWith(ym)));
  const kategorien = kategorienAnalyse(eintraege, ym).slice(0, 6);
  const budget = budgetUebersicht(db, ym).filter((b) => b.budget > 0);
  const abos = erkenneAbos(db);
  const konten = saldenJeKonto(db).filter((k) => !k.konto.archiviert);
  const kreditListe = kredite(db).filter((k) => !k.archiviert);
  const sparZiele = db.finanzenExtra.sparZiele || [];
  const trend = monatsTrend(eintraege, 3);

  const zeilen: string[] = [];
  zeilen.push(`Monat ${ym}: Einnahmen ${Math.round(einnahmen)} CHF, Ausgaben ${Math.round(ausgaben)} CHF, Bilanz ${Math.round(bilanz)} CHF.`);
  if (kategorien.length) {
    zeilen.push("Top-Ausgabenkategorien: " + kategorien.map((k) => `${k.kat} ${Math.round(k.summe)} CHF (${k.anteil}%)`).join(", ") + ".");
  }
  if (budget.length) {
    const ueber = budget.filter((b) => b.prozent > 100);
    zeilen.push("Budget-Status: " + budget.map((b) => `${b.kat} ${b.ausgegeben}/${b.budget} CHF (${b.prozent}%)`).join(", ") + ".");
    if (ueber.length) zeilen.push("Über Budget: " + ueber.map((b) => b.kat).join(", ") + ".");
  }
  if (abos.length) {
    zeilen.push(`Erkannte Abos/Fixkosten: ${abos.length} Stück, zusammen ca. ${aboMonatssumme(abos)} CHF/Monat.`);
  }
  if (konten.length) {
    zeilen.push(`Konten: ${konten.map((k) => `${k.konto.name} ${Math.round(k.saldo)} CHF`).join(", ")}. Liquidität gesamt ${Math.round(liquiditaet(db))} CHF.`);
  }
  if (kreditListe.length) {
    zeilen.push(`Kredite: ${kreditListe.map((k) => k.name).join(", ")}. Gesamt-Restschuld ${Math.round(gesamtRestschuld(kreditListe))} CHF.`);
  }
  if (sparZiele.length) {
    zeilen.push("Sparziele: " + sparZiele.map((z) => `${z.name} ${Math.round(z.aktuell)}/${Math.round(z.ziel)} CHF`).join(", ") + ".");
  }
  if (trend.length) {
    zeilen.push("Bilanz letzte 3 Monate: " + trend.map((t) => `${t.monat} ${Math.round(t.bilanz)} CHF`).join(", ") + ".");
  }
  return zeilen.join("\n");
}

/** KI-Analyse (MINT) auf Basis des deterministischen Kontexts. Wirft bei KI-Fehler. */
export async function kiFinanzAnalyse(db: DB): Promise<string> {
  const mint = findAgent("finance");
  const system = [
    `Du bist ${mint?.name ?? "MINT"}, RED's Finanz-Assistent. Analysiere die gegebenen Finanzdaten sachlich und konkret.`,
    "Struktur der Antwort (kurz, in Markdown, KEINE Einleitung/Floskeln):",
    "## Kurzüberblick",
    "## Auffälligkeiten (Ausgaben, Budget-Überschreitungen, Trends)",
    "## Spartipps (max. 3, konkret und auf diese Zahlen bezogen)",
    "## Budget-Empfehlung",
    "## Kurzfristige Prognose (nächste 1-2 Monate)",
    "Keine Anlageberatung, keine Erfindungen — nur aus den gelieferten Zahlen schließen. Deutsch, nüchtern.",
  ].join("\n");
  const kontext = baueFinanzKontext(db);
  const antwort = await ollamaEinzelAnfrage(db, system, kontext);
  if (!antwort.trim()) throw new Error("Die KI hat keine Analyse geliefert. Versuch es nochmal.");
  return antwort;
}
