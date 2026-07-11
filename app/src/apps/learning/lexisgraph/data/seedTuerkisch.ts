import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";

/* 🌱 Türkisch-A1-Seed (500er #110, Muster seedDeutsch): 12 Micro-Topics für
 * den Einstieg — Türkisch ist agglutinierend (Vokalharmonie + Suffixe),
 * deshalb stehen diese beiden Konzepte ganz vorn im DAG.
 * Deterministische IDs `lgn_seed_tr_*`, additiv via seedPaket. */

const T = "2026-07-10T00:00:00.000Z";

const K = (id: string, type: LexisGraphNode["type"], title: string, description: string, tags: string[]): LexisGraphNode =>
  ({ id: "lgn_seed_tr_" + id, type, title, description, language: "tr", level: "A1", tags, mastery: 0, createdAt: T, updatedAt: T });

export const SEED_TR_NODES: LexisGraphNode[] = [
  K("alphabet", "konzept", "Türkisches Alphabet", "29 Buchstaben, alles wird gesprochen wie geschrieben — ç ş ğ ı ö ü lernen.", ["grundlagen"]),
  K("vokalharmonie", "grammatik", "Vokalharmonie", "Suffixe passen sich den Vokalen des Worts an (e/a, i/ı/ü/u) — das Herz der türkischen Grammatik.", ["grammatik"]),
  K("suffixe", "grammatik", "Suffix-Prinzip", "Türkisch baut Bedeutung durch Anhängen: ev → evim → evimde (Haus → mein Haus → in meinem Haus).", ["grammatik"]),
  K("begruessung", "thema", "Begrüßung & Vorstellung", "Merhaba, günaydın, nasılsın? — die ersten Sätze.", ["alltag"]),
  K("zahlen", "thema", "Zahlen 1–100", "bir, iki, üç … Preise und Uhrzeiten verstehen.", ["zahlen"]),
  K("alltagswortschatz", "thema", "Alltagswortschatz", "Essen, Familie, Markt — die häufigsten Wörter.", ["wortschatz"]),
  K("personal", "grammatik", "Personalendungen", "ben/sen/o + Endungen am Verb: gidiyorum = ich gehe (Pronomen oft weglassbar).", ["grammatik"]),
  K("praesens", "grammatik", "Präsens (-iyor)", "Die wichtigste Zeitform: yap-ıyor-um, gel-iyor-sun — mit Vokalharmonie.", ["grammatik"]),
  K("satzbau", "faehigkeit", "SOV-Satzbau", "Subjekt–Objekt–Verb: Ben su içiyorum (Ich Wasser trinke).", ["sprechen"]),
  K("basisvokabular", "lernziel", "Basisvokabular 100 Wörter", "Die ersten 100 türkischen Wörter aktiv beherrschen.", ["wortschatz", "meilenstein"]),
  K("erste_saetze", "faehigkeit", "Einfache Sätze bilden", "Alltagssätze mit Präsens und den ersten Suffixen.", ["sprechen"]),
  K("vorstellen", "lernziel", "Sich vorstellen", "Name, Herkunft, Beruf — flüssig auf Türkisch vorstellen.", ["sprechen", "meilenstein"]),
];

const E = (nr: number, von: string, zu: string, relation: LexisGraphEdge["relation"], strength: "hard" | "soft", explanation: string): LexisGraphEdge =>
  ({ id: "lge_seed_tr_" + nr, from: "lgn_seed_tr_" + von, to: "lgn_seed_tr_" + zu, relation, strength, explanation });

export const SEED_TR_EDGES: LexisGraphEdge[] = [
  E(1, "alphabet", "vokalharmonie", "prerequisite_of", "hard", "Ohne die Sondervokale (ı ö ü) keine Vokalharmonie."),
  E(2, "vokalharmonie", "suffixe", "prerequisite_of", "hard", "Jedes Suffix folgt der Vokalharmonie."),
  E(3, "suffixe", "personal", "prerequisite_of", "hard", "Personalendungen sind Suffixe."),
  E(4, "personal", "praesens", "prerequisite_of", "hard", "Das Präsens kombiniert -iyor + Personalendung."),
  E(5, "alphabet", "basisvokabular", "prerequisite_of", "hard", "Wörter richtig lesen können, bevor man sie lernt."),
  E(6, "alltagswortschatz", "basisvokabular", "part_of", "hard", "Alltagswörter sind der Kern der ersten 100."),
  E(7, "zahlen", "alltagswortschatz", "related_to", "soft", "Zahlen begegnen dir auf jedem Markt und bei jeder Uhrzeit."),
  E(8, "basisvokabular", "erste_saetze", "prerequisite_of", "hard", "Sätze brauchen Wörter."),
  E(9, "praesens", "erste_saetze", "prerequisite_of", "hard", "Ohne Verbform kein Satz."),
  E(10, "satzbau", "erste_saetze", "prerequisite_of", "hard", "Die SOV-Ordnung ist anders als im Deutschen — zuerst verstehen."),
  E(11, "begruessung", "vorstellen", "prerequisite_of", "hard", "Die Vorstellung beginnt mit der Begrüßung."),
  E(12, "erste_saetze", "vorstellen", "prerequisite_of", "hard", "Sich vorstellen = einfache Sätze über sich selbst."),
];
