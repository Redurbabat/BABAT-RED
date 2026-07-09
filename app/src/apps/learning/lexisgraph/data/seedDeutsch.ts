import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";

/* 🌱 Deutsch-A1-Seed (LX-029): 12 Micro-Topics mit echten GRAMM-Referenzen
 * (ref.grammatik → GrammatikStudio-Themen a1_*) + Wortschatz-/Ziel-Knoten.
 * Deterministische IDs `lgn_seed_de_*`, additiv via seedPaket. */

const T = "2026-07-09T00:00:00.000Z";

const K = (id: string, type: LexisGraphNode["type"], title: string, description: string, tags: string[], grammRef?: string): LexisGraphNode =>
  ({ id: "lgn_seed_de_" + id, type, title, description, language: "de", level: "A1", tags, mastery: 0,
    ...(grammRef ? { ref: { art: "grammatik" as const, refId: grammRef } } : {}), createdAt: T, updatedAt: T });

export const SEED_DE_NODES: LexisGraphNode[] = [
  K("artikel", "grammatik", "Nomen & Artikel", "der/die/das, ein/eine — die Grundlage jedes Satzes.", ["grammatik"], "a1_artikel"),
  K("nominativ", "grammatik", "Nominativ", "Wer oder was? — das Subjekt erkennen.", ["grammatik"], "a1_nominativ"),
  K("akkusativ", "grammatik", "Akkusativ", "Wen oder was? — das direkte Objekt (der→den).", ["grammatik"], "a1_akkusativ"),
  K("pronomen", "grammatik", "Personalpronomen (Nominativ)", "ich · du · er/sie/es · wir · ihr · sie.", ["grammatik"], "a1_pronomen_nom"),
  K("pronomen_akk", "grammatik", "Personalpronomen (Akkusativ)", "mich · dich · ihn · uns · euch.", ["grammatik"], "a1_pronomen_akk"),
  K("possessiv", "grammatik", "Possessivpronomen", "mein · dein · sein/ihr — Besitz ausdrücken.", ["grammatik"], "a1_possessiv"),
  K("begruessung", "thema", "Begrüßung & Vorstellung", "Hallo, guten Tag, ich heiße … — die ersten Sätze.", ["alltag"]),
  K("zahlen", "thema", "Zahlen 1–100", "Zählen, Preise und Uhrzeiten verstehen.", ["zahlen"]),
  K("alltagswortschatz", "thema", "Alltagswortschatz", "Essen, Wohnen, Familie — die häufigsten Wörter.", ["wortschatz"]),
  K("basisvokabular", "lernziel", "Basisvokabular 100 Wörter", "Die ersten 100 deutschen Wörter aktiv beherrschen.", ["wortschatz", "meilenstein"]),
  K("erste_saetze", "faehigkeit", "Einfache Sätze bilden", "Subjekt–Verb–Objekt: Ich trinke Wasser.", ["sprechen"]),
  K("vorstellen", "lernziel", "Sich vorstellen", "Name, Herkunft, Beruf — flüssig vorstellen.", ["sprechen", "meilenstein"]),
];

const E = (nr: number, von: string, zu: string, relation: LexisGraphEdge["relation"], strength: "hard" | "soft", explanation: string): LexisGraphEdge =>
  ({ id: "lge_seed_de_" + nr, from: "lgn_seed_de_" + von, to: "lgn_seed_de_" + zu, relation, strength, explanation });

export const SEED_DE_EDGES: LexisGraphEdge[] = [
  E(1, "artikel", "nominativ", "prerequisite_of", "hard", "Ohne Artikel keine Fall-Erkennung."),
  E(2, "nominativ", "akkusativ", "prerequisite_of", "hard", "Der Akkusativ baut auf dem Nominativ auf (der→den)."),
  E(3, "pronomen", "pronomen_akk", "prerequisite_of", "hard", "Erst die Grundformen, dann die Akkusativ-Formen."),
  E(4, "pronomen", "erste_saetze", "prerequisite_of", "hard", "Jeder Satz beginnt mit einem Subjekt-Pronomen oder Nomen."),
  E(5, "artikel", "basisvokabular", "prerequisite_of", "hard", "Nomen lernt man MIT Artikel — sonst doppelte Arbeit."),
  E(6, "alltagswortschatz", "basisvokabular", "part_of", "hard", "Alltagswörter sind der Kern der ersten 100."),
  E(7, "zahlen", "alltagswortschatz", "related_to", "soft", "Zahlen begegnen dir in jedem Alltagsthema (Preise, Uhrzeit)."),
  E(8, "basisvokabular", "erste_saetze", "prerequisite_of", "hard", "Sätze brauchen Wörter."),
  E(9, "akkusativ", "erste_saetze", "prerequisite_of", "soft", "Viele erste Sätze haben ein Akkusativ-Objekt — hilfreich, nicht zwingend."),
  E(10, "begruessung", "vorstellen", "prerequisite_of", "hard", "Die Vorstellung beginnt mit der Begrüßung."),
  E(11, "erste_saetze", "vorstellen", "prerequisite_of", "hard", "Sich vorstellen = einfache Sätze über sich selbst."),
  E(12, "possessiv", "vorstellen", "prerequisite_of", "soft", "„Mein Name / meine Familie“ — Possessive machen die Vorstellung rund."),
];
