import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";

/* 🌱 Kurmancî-A2-Seed (LX-028): 10 Micro-Topics, hängen an den
 * A1-Meilensteinen (lgn_seed_*) — Kanten auf A1 greifen nur, wenn das
 * A1-Paket eingespielt ist (seedPaket überspringt verwaiste Kanten). */

const T = "2026-07-09T00:00:00.000Z";

const K = (id: string, type: LexisGraphNode["type"], title: string, description: string, tags: string[]): LexisGraphNode =>
  ({ id: "lgn_seed_a2_" + id, type, title, description, language: "kurmanci", level: "A2", tags, mastery: 0, createdAt: T, updatedAt: T });

export const SEED_A2_NODES: LexisGraphNode[] = [
  K("praesens", "grammatik", "Präsens (di- + Endung)", "dikim, dixwim, diçim — das regelmäßige Präsens bilden.", ["grammatik", "verb"]),
  K("ergativ", "grammatik", "Ergativ (Vergangenheit)", "Min nan xwar — transitive Verben drehen im Präteritum die Logik um.", ["grammatik", "verb"]),
  K("izafe", "grammatik", "Ezafe-Bindung", "mala min, pirtûka nû — Besitz und Attribute verketten.", ["grammatik"]),
  K("plural", "grammatik", "Plural & Obliquus", "hevalno, hevalan — Mehrzahl und gebeugte Formen.", ["grammatik"]),
  K("adjektive", "thema", "Adjektive & Vergleich", "mezin, mezintir — beschreiben und vergleichen.", ["wortschatz"]),
  K("zeit", "thema", "Zeitangaben", "îro, sibê, duh, saet — über Zeit sprechen.", ["alltag"]),
  K("einkaufen", "thema", "Einkaufen & Zahlenpraxis", "Bazar, Preise, feilschen — Zahlen im echten Einsatz.", ["alltag"]),
  K("weg", "thema", "Wegbeschreibung", "rast, çep, dûr, nêzîk — nach dem Weg fragen und ihn erklären.", ["alltag"]),
  K("vokabular300", "lernziel", "Vokabular 300 Wörter", "Der A2-Wortschatz: 300 Wörter aktiv.", ["wortschatz", "meilenstein"]),
  K("gespraech2", "lernziel", "Alltagsgespräch führen", "Ein mehrminütiges Gespräch über Alltag, Zeit und Pläne.", ["sprechen", "meilenstein"]),
];

const E = (nr: number, von: string, zu: string, relation: LexisGraphEdge["relation"], strength: "hard" | "soft", explanation: string): LexisGraphEdge =>
  ({ id: "lge_seed_a2_" + nr, from: von, to: zu, relation, strength, explanation });

const A1 = (id: string) => "lgn_seed_" + id;
const A2 = (id: string) => "lgn_seed_a2_" + id;

export const SEED_A2_EDGES: LexisGraphEdge[] = [
  E(1, A1("verb_bun"), A2("praesens"), "prerequisite_of", "hard", "Nach bûn kommen die regelmäßigen Präsens-Formen."),
  E(2, A2("praesens"), A2("ergativ"), "prerequisite_of", "hard", "Erst Gegenwart sicher, dann die Ergativ-Vergangenheit."),
  E(3, A1("satzbau"), A2("izafe"), "prerequisite_of", "hard", "Die Ezafe hängt Attribute an die SOV-Struktur."),
  E(4, A2("izafe"), A2("adjektive"), "prerequisite_of", "hard", "Adjektive werden über die Ezafe angebunden (pirtûka nû)."),
  E(5, A1("basisvokabular"), A2("vokabular300"), "prerequisite_of", "hard", "300 Wörter bauen auf den ersten 50 auf."),
  E(6, A1("zahlen"), A2("einkaufen"), "prerequisite_of", "hard", "Ohne Zahlen kein Feilschen."),
  E(7, A2("zeit"), A2("gespraech2"), "prerequisite_of", "soft", "Über Pläne reden braucht Zeitangaben."),
  E(8, A1("gespraech"), A2("gespraech2"), "prerequisite_of", "hard", "Das A2-Gespräch verlängert das erste Gespräch."),
  E(9, A2("praesens"), A2("gespraech2"), "prerequisite_of", "hard", "Ein echtes Gespräch lebt von konjugierten Verben."),
  E(10, A2("plural"), A2("vokabular300"), "part_of", "soft", "Pluralformen gehören zum aktiven Wortschatz."),
  E(11, A2("weg"), A2("gespraech2"), "related_to", "soft", "Wegbeschreibungen sind ein typisches Alltagsgespräch."),
  E(12, A2("adjektive"), A2("vokabular300"), "part_of", "hard", "Adjektive sind ein Kernstück der 300."),
];
