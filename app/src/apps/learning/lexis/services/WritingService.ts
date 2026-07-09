/* ✍️ RED Lexis Schreiben (Bereich 5 der Nutzer-Vision): freies Schreiben,
 * lokale Wortzahl-/Unbekannt-Wort-Analyse (KEINE KI nötig) + optionale
 * KI-Korrektur über die bestehende Ollama/kiChat-Infrastruktur
 * (ollamaEinzelAnfrage, Muster LexisKiHilfe — keine zweite Engine). */

import type { DB, LexisText, LexisWort } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lex, leseLexis } from "./LexisService";
import { basisLexikonSync } from "./LexikonService";
import type { LexikonRichtung } from "./LexikonService";

const TOKEN_RE = /\p{L}[\p{L}\p{M}'-]*/gu;
const norm = (s: string) => s.toLowerCase().normalize("NFC");

const RICHTUNG: Partial<Record<string, LexikonRichtung>> = { kurmanci: "ku", de: "de" };

export function wortzahl(text: string): number {
  return (text.match(TOKEN_RE) ?? []).length;
}

/** Wörter im Text, die weder im eigenen Wörterbuch noch (falls geladen)
 * im Basis-Lexikon vorkommen — nur eine Heuristik, kein Rechtschreibprüfer. */
export function unbekannteWoerter(text: string, eigene: LexisWort[], sprache: string, max = 20): string[] {
  const richtung = RICHTUNG[sprache];
  const bekannt = new Set(eigene.map((w) => norm(w.wort)));
  const basis = richtung ? basisLexikonSync(richtung) : null;
  if (basis) for (const e of basis.eintraege) bekannt.add(norm(e.w));
  const gesehen = new Set<string>();
  const unbekannt: string[] = [];
  for (const tok of text.match(TOKEN_RE) ?? []) {
    const n = norm(tok);
    if (n.length < 2 || gesehen.has(n) || bekannt.has(n)) continue;
    gesehen.add(n);
    unbekannt.push(tok);
    if (unbekannt.length >= max) break;
  }
  return unbekannt;
}

export function leseTexte(db: DB, sprache?: string): LexisText[] {
  const l = leseLexis(db);
  return (l.texte ?? []).filter((t) => !sprache || t.sprache === sprache);
}

export function speichereText(sprache: string, titel: string, text: string, id?: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!Array.isArray(l.texte)) l.texte = [];
    const jetzt = new Date().toISOString();
    const bestehend = id ? l.texte.find((t) => t.id === id) : undefined;
    if (bestehend) {
      bestehend.titel = titel.trim() || bestehend.titel;
      bestehend.text = text;
      bestehend.bearbeitet = jetzt;
      return;
    }
    const neu: LexisText = { id: uid(), titel: titel.trim() || "Ohne Titel", text, sprache, erstellt: jetzt, bearbeitet: jetzt };
    l.texte.unshift(neu);
    if (l.texte.length > 100) l.texte = l.texte.slice(0, 100);
  };
}

export function setzeKorrektur(id: string, korrektur: string) {
  return (db: DB) => {
    const t = lex(db).texte?.find((x) => x.id === id);
    if (t) t.korrektur = korrektur;
  };
}

export function loescheText(id: string) {
  return (db: DB) => {
    const l = lex(db);
    if (l.texte) l.texte = l.texte.filter((t) => t.id !== id);
  };
}
