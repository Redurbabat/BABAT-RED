import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";

/* ============================================================
 * 🌱 Kuratierter Start-DAG Kurmancî A1 — 15 Micro-Topics + Kanten
 * nach dem Marble-os-taxonomy-PRINZIP (klein, mit hard/soft +
 * Begründung), Inhalte selbst kuratiert (clean-room, keine
 * ODbL-Daten). IDs deterministisch → E2E-testbar & idempotent.
 * ============================================================ */

const T = "2026-07-09T00:00:00.000Z"; // fester Seed-Zeitstempel (deterministisch)

const K = (id: string, type: LexisGraphNode["type"], title: string, description: string, level: string, tags: string[]): LexisGraphNode =>
  ({ id: "lgn_seed_" + id, type, title, description, language: "kurmanci", level, tags, mastery: 0, createdAt: T, updatedAt: T });

export const SEED_NODES: LexisGraphNode[] = [
  K("alphabet", "konzept", "Hawar-Alphabet", "Die 31 Buchstaben des Kurmancî-Alphabets lesen und erkennen.", "A1", ["alphabet", "grundlage"]),
  K("aussprache", "faehigkeit", "Aussprache ê î û ş ç", "Die 5 Sonderzeichen sicher aussprechen und hören.", "A1", ["aussprache", "grundlage"]),
  K("begruessung", "thema", "Silav û nasîn", "Begrüßen, verabschieden, nach dem Befinden fragen (Silav! Tu çawa yî?).", "A1", ["alltag"]),
  K("zahlen", "thema", "Hejmar 1–20", "Die Zahlen von yek bis bîst zählen und verstehen.", "A1", ["zahlen"]),
  K("pronomen", "grammatik", "Personalpronomen", "ez · tu · ew · em · hûn · ew — die Personen des Satzes.", "A1", ["grammatik"]),
  K("verb_bun", "grammatik", "Verb bûn (sein)", "Ez im, tu yî, ew e … — das wichtigste Verb konjugieren.", "A1", ["grammatik", "verb"]),
  K("verb_hebun", "grammatik", "hebûn (haben / es gibt)", "Min heye, heye/nîne — Besitz und Existenz ausdrücken.", "A1", ["grammatik", "verb"]),
  K("satzbau", "grammatik", "Satzbau (SOV)", "Subjekt–Objekt–Verb: Ez nan dixwim. Das Verb steht am Ende.", "A1", ["grammatik"]),
  K("fragen", "grammatik", "Fragewörter", "kî (wer) · çi (was) · ku (wo) · çawa (wie) · kengî (wann).", "A1", ["grammatik", "fragen"]),
  K("familie", "thema", "Malbat (Familie)", "dê, bav, bira, xwişk … — die Familie benennen.", "A1", ["wortschatz"]),
  K("alltag", "thema", "Alltagswörter", "Essen, Haus, Zeit — die häufigsten Alltagsbegriffe.", "A1", ["wortschatz"]),
  K("basisvokabular", "lernziel", "Basisvokabular 50 Wörter", "Die ersten 50 Wörter aktiv beherrschen (Training in RED Lexis).", "A1", ["wortschatz", "meilenstein"]),
  K("erste_saetze", "faehigkeit", "Erste Sätze bilden", "Einfache Aussagesätze selbst bilden: Ez baş im. Navê min Redur e.", "A1", ["sprechen"]),
  K("vorstellen", "lernziel", "Sich vorstellen", "Name, Herkunft, Befinden — eine kurze Selbstvorstellung.", "A1", ["sprechen", "meilenstein"]),
  K("gespraech", "lernziel", "Erstes Gespräch führen", "Ein kurzes Alltagsgespräch beginnen, verstehen und beenden.", "A1", ["sprechen", "meilenstein"]),
];

const E = (nr: number, von: string, zu: string, relation: LexisGraphEdge["relation"], strength: "hard" | "soft", explanation: string): LexisGraphEdge =>
  ({ id: "lge_seed_" + nr, from: "lgn_seed_" + von, to: "lgn_seed_" + zu, relation, strength, explanation });

export const SEED_EDGES: LexisGraphEdge[] = [
  E(1, "alphabet", "aussprache", "prerequisite_of", "hard", "Ohne die Buchstaben lassen sich die Sonderzeichen nicht zuordnen."),
  E(2, "alphabet", "basisvokabular", "prerequisite_of", "hard", "Wörter lesen setzt das Alphabet voraus."),
  E(3, "aussprache", "begruessung", "prerequisite_of", "soft", "Begrüßungen klingen richtig, wenn ê/î/û sitzen — hilfreich, nicht zwingend."),
  E(4, "aussprache", "basisvokabular", "prerequisite_of", "soft", "Korrekte Aussprache festigt neue Wörter."),
  E(5, "pronomen", "verb_bun", "prerequisite_of", "hard", "bûn wird nach Person konjugiert — die Pronomen müssen sitzen."),
  E(6, "verb_bun", "erste_saetze", "prerequisite_of", "hard", "Die ersten Sätze sind fast alle bûn-Sätze (Ez baş im)."),
  E(7, "satzbau", "erste_saetze", "prerequisite_of", "hard", "Ohne SOV-Stellung steht das Verb an der falschen Stelle."),
  E(8, "basisvokabular", "erste_saetze", "prerequisite_of", "hard", "Sätze brauchen Wörter — mindestens das Basisvokabular."),
  E(9, "begruessung", "vorstellen", "prerequisite_of", "hard", "Die Vorstellung beginnt mit der Begrüßung."),
  E(10, "erste_saetze", "vorstellen", "prerequisite_of", "hard", "Die Selbstvorstellung besteht aus einfachen bûn-Sätzen."),
  E(11, "vorstellen", "gespraech", "prerequisite_of", "hard", "Ein Gespräch beginnt mit der Vorstellung."),
  E(12, "fragen", "gespraech", "prerequisite_of", "hard", "Ohne Fragewörter kein Dialog — nachfragen können ist Pflicht."),
  E(13, "verb_hebun", "gespraech", "prerequisite_of", "soft", "hebûn erweitert das Gespräch (Besitz/Existenz), ist aber nicht zwingend."),
  E(14, "zahlen", "alltag", "related_to", "soft", "Zahlen tauchen in Alltagssituationen (Preise, Uhrzeit) ständig auf."),
  E(15, "familie", "basisvokabular", "part_of", "hard", "Familienwörter sind ein Kernstück der ersten 50 Wörter."),
  E(16, "alltag", "basisvokabular", "part_of", "hard", "Alltagswörter bilden den Rest des Basisvokabulars."),
  E(17, "pronomen", "verb_hebun", "prerequisite_of", "hard", "Auch hebûn braucht die Personalpronomen (min/te/wî …)."),
];
