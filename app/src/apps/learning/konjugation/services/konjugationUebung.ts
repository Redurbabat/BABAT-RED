/* 🔤 Konjugations-Uebung — reine Aufgaben-Helfer fuer RED Konjugation.
 *
 * Leitet Uebungen DETERMINISTISCH aus dem kuratierten Verb-Set ab
 * (ueber konjugiere() / KONJUGATIONEN — EINE Datenquelle, kein Duplikat).
 * Kein Speicher, kein Schema: reine Ableitung, damit vollstaendig testbar.
 * Genutzt vom Luecken-Modus in RedKonjugation.tsx.
 */

import { KONJUGATIONEN, PRONOMEN, konjugiere } from "../../lexis/data/konjugation";
import { editDistance, normAntwort } from "../../../../utils/text";

/** Die 6 Praesens-Formen eines Verbs (Infinitiv) — [] wenn unbekannt. */
export function praesensFormen(inf: string): string[] {
  const t = konjugiere(inf);
  return t ? t.praesens.map((p) => p.form) : [];
}

export type LueckenAufgabe = {
  inf: string;
  ue: string;
  person: number;    // 0..5
  pronomen: string;  // PRONOMEN[person]
  richtig: string;   // korrekte Praesensform (ausgeblendete Luecke)
  formen: string[];  // alle 6 Formen (Kontext-Tabelle im Feedback)
};

/**
 * Deterministische Luecken-Aufgabe aus dem Verb-Set: gleicher Seed → gleiche
 * Aufgabe (reproduzierbar in Tests). Verb und Person werden aus dem Seed
 * gestreut, sodass aufeinanderfolgende Seeds abwechslungsreich sind.
 */
export function baueLueckenAufgabe(seed: number): LueckenAufgabe {
  const s = Math.trunc(seed);
  const anzahl = KONJUGATIONEN.length;
  const vi = ((s % anzahl) + anzahl) % anzahl;
  const verb = KONJUGATIONEN[vi];
  const person = (((s * 7 + 3) % 6) + 6) % 6;
  const formen = praesensFormen(verb.inf);
  return {
    inf: verb.inf,
    ue: verb.ue,
    person,
    pronomen: PRONOMEN[person],
    richtig: formen[person] ?? "",
    formen,
  };
}

export type Pruefung = {
  korrekt: boolean;     // exakt (normalisiert) getroffen
  fastKorrekt: boolean; // eine Editierdistanz daneben (z. B. fehlendes Dach ê/î/û)
  distanz: number;      // Levenshtein-Distanz zur richtigen Form
};

/**
 * Tolerante Antwort-Pruefung. Exakte (normalisierte) Uebereinstimmung =
 * korrekt. Editierdistanz genau 1 bei einer Form ab 3 Zeichen = fastKorrekt —
 * faengt vergessene kurmancî-Daecher (ê î û) und Vertipper ab, ohne falsche
 * Formen durchzuwinken. Leere Ziel-Form → nie korrekt (distanz 99).
 */
export function pruefeKonjugation(eingabe: string, richtig: string): Pruefung {
  const e = normAntwort(eingabe);
  const r = normAntwort(richtig);
  if (!r) return { korrekt: false, fastKorrekt: false, distanz: 99 };
  const distanz = editDistance(e, r);
  const korrekt = distanz === 0;
  const fastKorrekt = !korrekt && distanz === 1 && r.length >= 3;
  return { korrekt, fastKorrekt, distanz };
}

export type VerbHinweis = {
  transitiv: boolean;
  unregelmaessig: boolean;
  text: string;
};

/**
 * Didaktischer Hinweis zu einem Verb — abgeleitet aus dem Datensatz
 * (Transitivitaet + ob der Praesensstamm unregelmaessig ist, erkennbar an
 * einem vorhandenen praesens-Override). null, wenn das Verb unbekannt ist.
 */
export function verbHinweis(inf: string): VerbHinweis | null {
  const k = KONJUGATIONEN.find((v) => v.inf === inf.trim().toLowerCase());
  if (!k) return null;
  const unregelmaessig = Array.isArray(k.praesens);
  const teile = [
    k.transitiv
      ? "Transitiv — im Praeteritum Ergativ (Subjekt im Obliquus)."
      : "Intransitiv — regelmaessige Praeteritum-Endungen.",
    unregelmaessig
      ? "Unregelmaessiger Praesensstamm — die Form am besten auswendig lernen."
      : `Regelmaessig: di + Stamm (${k.stamm}) + Personalendung.`,
  ];
  return { transitiv: k.transitiv, unregelmaessig, text: teile.join(" ") };
}
