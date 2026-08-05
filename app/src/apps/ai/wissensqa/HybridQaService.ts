import type { DB, WissenNotiz } from "../../../database/schema";
import { relevanteWissensNotizen } from "../../brain/wissen/services/DenkpartnerService";
import { backlinks, findeNotiz, leseRedOs, parseWikilinks } from "../../brain/wissen/services/WissenService";
import { findAgent } from "../agenten/data/agents";
import { kiChat, type ChatMessage } from "../agenten/services/OllamaService";

/* ============================================================
 * 🔗 Hybrid-RAG + 🧠 Gründlich-Modus für „Frag dein Wissen"
 *
 * Warum: Bisher wählte das Q&A den Antwort-Kontext NUR per BM25-
 * Stichworttreffer (relevanteWissensNotizen). Das übersieht Wissen,
 * das nicht die Suchwörter enthält, aber über [[Wikilinks]]/Backlinks
 * eng mit einem Treffer verbunden ist. Hier kommt darum eine
 * Hybrid-Auswahl dazu: BM25-Kern + dessen Graph-Nachbarn.
 *
 * Wiederverwendung — NICHTS gedoppelt:
 *   · BM25-Retrieval  = relevanteWissensNotizen()  (DenkpartnerService)
 *   · Graph-Nachbarn  = parseWikilinks/backlinks/findeNotiz (WissenService)
 *   · Antwort         = kiChat()  (der EINE Choke-Point in OllamaService)
 * Alle Funktionen hier sind rein lesend (kein Mutator); Tresor/Tagebuch/
 * Intima sind eigene Speicher und tauchen in Wissen-Notizen nie auf.
 * ============================================================ */

export interface HybridQuelle {
  notiz: WissenNotiz;
  /** true = über [[Wikilinks]]/Backlinks dazugeholt (kein direkter BM25-Treffer). */
  graph: boolean;
}

/**
 * Hybrid-RAG-Auswahl (REINE Funktion): die BM25-Top-Treffer PLUS deren
 * Graph-Nachbarn (ausgehende [[Wikilinks]] + eingehende Backlinks),
 * dedupliziert, BM25 zuerst, gesamt auf `max` gekappt.
 *
 * So beantwortet RED Fragen mit VERBUNDENEM Wissen statt nur mit
 * Stichwort-Treffern.
 */
export function hybridKontext(db: DB, frage: string, max = 8): HybridQuelle[] {
  const bm25 = relevanteWissensNotizen(db, frage, 6);
  const alle = leseRedOs(db).notizen.filter((n) => !n.vorlage && n.ordner !== "archive");

  const gesehen = new Set(bm25.map((n) => n.id));
  const out: HybridQuelle[] = bm25.map((n) => ({ notiz: n, graph: false }));

  // Graph-Nachbarn der Top-BM25-Treffer sammeln, solange noch Platz ist.
  for (const kern of bm25) {
    if (out.length >= max) break;
    // (1) ausgehende [[Wikilinks]] → Ziel-Notizen
    for (const linkTitel of parseWikilinks(kern.inhalt)) {
      if (out.length >= max) break;
      const ziel = findeNotiz(alle, linkTitel);
      if (ziel && !gesehen.has(ziel.id)) { gesehen.add(ziel.id); out.push({ notiz: ziel, graph: true }); }
    }
    // (2) eingehende Backlinks → Notizen, die auf den Kern zeigen
    for (const quelle of backlinks(alle, kern.titel)) {
      if (out.length >= max) break;
      if (!gesehen.has(quelle.id)) { gesehen.add(quelle.id); out.push({ notiz: quelle, graph: true }); }
    }
  }
  return out.slice(0, max);
}

/** ECHO-Persona (Gedächtnis-Agent) — Anzeigename/Emoji, Fallback wenn nicht gefunden. */
function echoPersona(): { name: string; emoji: string } {
  const echo = findAgent("echo");
  return { name: echo?.name || "ECHO", emoji: echo?.emoji || "🧠" };
}

/** Kompakter Erdungs-Block aus den ausgewählten Notizen (verbundene sind markiert). */
export function quellenText(quellen: HybridQuelle[]): string {
  return quellen
    .map((q) => `## ${q.notiz.titel}${q.graph ? " (verbunden)" : ""}\n${q.notiz.inhalt.replace(/\s+/g, " ").slice(0, 400)}`)
    .join("\n\n");
}

/**
 * Einfacher Modus (ein kiChat-Aufruf): finale Antwort, geerdet auf den
 * Hybrid-Kontext (BM25 + Graph-Nachbarn). Streamt über den Choke-Point.
 */
export function frageMitHybrid(
  db: DB,
  frage: string,
  quellen: HybridQuelle[],
  onToken?: (bisher: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const { name, emoji } = echoPersona();
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        `Du bist ${name} ${emoji}, das Gedächtnis im Wissens-Space von BABAT RED.`,
        `Beantworte die Frage AUSSCHLIESSLICH aus den folgenden Notizen des Nutzers.`,
        `Einige Notizen sind als (verbunden) markiert — sie hängen über [[Wikilinks]] mit den Treffern zusammen; nutze sie, um Zusammenhänge herzustellen.`,
        `Steht die Antwort nicht drin, sag das ehrlich und schlag vor, welche Notiz noch fehlt.`,
        `Zitiere die genutzten Notizen als [[Titel]]. Kurz, konkret, Deutsch.`,
        `\n--- DEINE NOTIZEN (Wissensbasis) ---\n${quellenText(quellen) || "(keine passenden Notizen gefunden)"}`,
      ].join("\n"),
    },
    { role: "user", content: frage },
  ];
  return kiChat(db, messages, onToken, signal);
}

/**
 * 🧠 Gründlich, Schritt 1 (ein kiChat-Aufruf): kurze Gliederung / Teilfragen
 * aus dem Kontext. Bewusst KEIN echtes Tool-Calling — nur eine ehrliche,
 * leichte Reasoning-Kette: erst gliedern, dann in Schritt 2 beantworten.
 */
export function gruendlichGliederung(
  db: DB,
  frage: string,
  quellen: HybridQuelle[],
  onToken?: (bisher: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const { name, emoji } = echoPersona();
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        `Du bist ${name} ${emoji}, das Gedächtnis im Wissens-Space von BABAT RED.`,
        `Zerlege die Frage in eine kurze Gliederung: 2–4 Teilfragen oder Aspekte, die zu beantworten sind.`,
        `Stütze dich NUR auf die folgenden Notizen. Noch KEINE ausführliche Antwort — nur die Stichpunkte.`,
        `Antworte als knappe Liste (je Zeile „- …"). Deutsch.`,
        `\n--- DEINE NOTIZEN (Wissensbasis) ---\n${quellenText(quellen) || "(keine)"}`,
      ].join("\n"),
    },
    { role: "user", content: `Frage: ${frage}\n\nGib mir zuerst NUR die Gliederung / Teilfragen.` },
  ];
  return kiChat(db, messages, onToken, signal);
}

/**
 * 🧠 Gründlich, Schritt 2 (ein kiChat-Aufruf): finale Antwort, die die
 * Gliederung aus Schritt 1 abarbeitet. Sequenziell nach der Gliederung.
 */
export function gruendlichAntwort(
  db: DB,
  frage: string,
  quellen: HybridQuelle[],
  gliederung: string,
  onToken?: (bisher: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const { name, emoji } = echoPersona();
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        `Du bist ${name} ${emoji}, das Gedächtnis im Wissens-Space von BABAT RED.`,
        `Beantworte die Frage AUSSCHLIESSLICH aus den folgenden Notizen des Nutzers, entlang der vorgegebenen Gliederung.`,
        `Einige Notizen sind als (verbunden) markiert (über [[Wikilinks]]) — nutze sie für Zusammenhänge.`,
        `Steht etwas nicht in den Notizen, sag es ehrlich. Zitiere genutzte Notizen als [[Titel]]. Deutsch, konkret.`,
        `\n--- DEINE NOTIZEN (Wissensbasis) ---\n${quellenText(quellen) || "(keine)"}`,
      ].join("\n"),
    },
    { role: "user", content: `Frage: ${frage}\n\nDeine Gliederung:\n${gliederung}\n\nSchreibe jetzt die vollständige, gut strukturierte Antwort entlang dieser Gliederung.` },
  ];
  return kiChat(db, messages, onToken, signal);
}
