import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseTags } from "./WissenService";
import { findAgent } from "../../../ai/agenten/data/agents";
import { kiChat, type ChatMessage } from "../../../ai/agenten/services/OllamaService";

/* ============================================================
 * Denkpartner (claudesidian-Idee): Die KI hilft dir zu DENKEN,
 * nicht zu schreiben. Sie stellt kluge Fragen, greift deine eigenen
 * Notizen auf und stiftet Verbindungen. Gestützt auf ECHO (Wissen).
 * Rein additiv im Wissens-Space; nutzt die vorhandene KI-Weiche.
 * ============================================================ */

/** Kompakter Kontext aus den echten Notizen (Titel + Auszug) zur Erdung. */
export function notizenKontext(db: DB, max = 14): string {
  const notizen = leseRedOs(db).notizen
    .filter((n) => !n.vorlage && n.ordner !== "archive")
    .sort((a, b) => b.geaendert.localeCompare(a.geaendert))
    .slice(0, max);
  if (!notizen.length) return "(noch keine Notizen — hilf mir, die erste anzulegen.)";
  return notizen
    .map((n) => `## ${n.titel}  [${n.ordner}]\n${n.inhalt.replace(/\s+/g, " ").slice(0, 260)}`)
    .join("\n\n");
}

export function denkSystemPrompt(db: DB): string {
  const echo = findAgent("echo");
  return [
    `Du bist ${echo?.name || "ECHO"} ${echo?.emoji || "🧠"}, der Denkpartner im Wissens-Space von BABAT RED.`,
    `WICHTIG: Du hilfst dem Nutzer, selbst zu DENKEN — du schreibst NICHT für ihn.`,
    `Stelle 1–2 kluge, offene Fragen, die tiefer führen. Greife seine eigenen Notizen auf,`,
    `stifte Verbindungen (nenne verwandte Notiztitel als [[Titel]]), decke blinde Flecken auf,`,
    `fasse gelegentlich in einem Satz zusammen, was du verstanden hast.`,
    `Kurz halten. Deutsch. Schließe IMMER mit genau EINER konkreten nächsten Denk-Frage ab.`,
    `\n--- SEINE NOTIZEN (Auszug, deine Wissensbasis) ---\n${notizenKontext(db)}`,
  ].join("\n");
}

export function denken(
  db: DB,
  verlauf: ChatMessage[],
  frage: string,
  onToken?: (bisher: string) => void
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: denkSystemPrompt(db) },
    ...verlauf.slice(-12),
    { role: "user", content: frage },
  ];
  return kiChat(db, messages, onToken);
}

/* ===== Inbox-Verarbeitung: PARA-Vorschlag ohne KI (deterministisch) ===== */
export type ParaZiel = "projects" | "areas" | "resources";

const REGELN: { ziel: ParaZiel; woerter: string[] }[] = [
  { ziel: "projects", woerter: ["projekt", "deadline", "ziel", "bis ", "milestone", "aufgabe", "todo", "to-do", "plan"] },
  { ziel: "areas", woerter: ["gewohnheit", "routine", "verantwortung", "laufend", "gesundheit", "finanzen", "schule", "arbeit"] },
  { ziel: "resources", woerter: ["notiz", "wissen", "referenz", "artikel", "buch", "quelle", "lernen", "formel", "definition"] },
];

/** Schlägt für eine Inbox-Notiz einen PARA-Ordner + passende bestehende Tags vor. */
export function paraVorschlag(notizen: WissenNotiz[], notizId: string): { ziel: ParaZiel; grund: string; tags: string[] } {
  const notiz = notizen.find((n) => n.id === notizId);
  const text = `${notiz?.titel || ""} ${notiz?.inhalt || ""}`.toLowerCase();

  let best: { ziel: ParaZiel; treffer: number; wort: string } = { ziel: "resources", treffer: 0, wort: "" };
  for (const r of REGELN) {
    for (const w of r.woerter) {
      if (text.includes(w)) { best = { ziel: r.ziel, treffer: best.treffer + 1, wort: best.wort || w }; }
    }
  }
  const zielName = { projects: "Projekte", areas: "Bereiche", resources: "Ressourcen" }[best.ziel];
  const grund = best.treffer
    ? `Enthält „${best.wort}" → passt zu ${zielName}`
    : `Kein klares Signal → Ressourcen als sichere Ablage`;

  // vorhandene Tags, die im Text vorkommen, als Vorschlag
  const vorhandene = new Set(notizen.filter((n) => !n.vorlage).flatMap((n) => parseTags(n.inhalt)));
  const tags = [...vorhandene].filter((t) => text.includes(t.toLowerCase())).slice(0, 4);

  return { ziel: best.ziel, grund, tags };
}
