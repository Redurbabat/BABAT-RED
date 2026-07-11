import type { DB, WissenNotiz } from "../../../../database/schema";
import { backlinks, leseRedOs, offeneAufgaben, ORDNER, parseTags, parseWikilinks, sucheNotizen } from "./WissenService";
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

/* ============================================================
 * 🪞 ECHO-Wochensynthese (Block 3 #71⭐ / #14): „Was hab ich diese
 * Woche gelernt?" — REIN abgeleitet aus deinen echten Notizen
 * (deterministisch, offline, immer verfügbar). Optional vertieft
 * ECHO das per KI. Stützt sich auf die vorhandenen Wissen-Primitive
 * (parseTags/parseWikilinks/offeneAufgaben/backlinks) — nichts doppelt.
 * Tagebuch/Tresor bleiben außen vor (nur Wissen-Notizen).
 * ============================================================ */
export interface Wochensynthese {
  vonMs: number;
  neu: number;
  bearbeitet: number;
  proOrdner: { ordner: string; anzahl: number }[];
  neueThemen: string[];
  neueLinks: string[];
  offeneAufgaben: number;
  topNotizen: { titel: string; grad: number }[];
  leer: boolean;
  text: string; // fertige Markdown-Zusammenfassung
}

/** Notizen, die in den letzten `tage` Tagen erstellt oder geändert wurden. */
export function wochenNotizen(db: DB, tage = 7): WissenNotiz[] {
  const grenze = Date.now() - tage * 86400000;
  const inZeit = (iso?: string) => !!iso && Date.parse(iso) >= grenze;
  return leseRedOs(db).notizen
    .filter((n) => !n.vorlage && n.ordner !== "archive")
    .filter((n) => inZeit(n.erstellt) || inZeit(n.geaendert));
}

export function baueWochensynthese(db: DB, tage = 7): Wochensynthese {
  const grenze = Date.now() - tage * 86400000;
  const inZeit = (iso?: string) => !!iso && Date.parse(iso) >= grenze;
  const alle = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const aktiv = alle.filter((n) => n.ordner !== "archive");
  const woche = aktiv.filter((n) => inZeit(n.erstellt) || inZeit(n.geaendert));
  const wochenIds = new Set(woche.map((n) => n.id));

  const neu = woche.filter((n) => inZeit(n.erstellt)).length;
  const bearbeitet = woche.filter((n) => !inZeit(n.erstellt) && inZeit(n.geaendert)).length;
  const proOrdner = ORDNER
    .map((o) => ({ ordner: o.name, anzahl: woche.filter((n) => n.ordner === o.id).length }))
    .filter((x) => x.anzahl > 0)
    .sort((a, b) => b.anzahl - a.anzahl);

  // Neue Themen: Tags, die diese Woche auftauchen, aber in älteren Notizen fehlten
  const alteTags = new Set(alle.filter((n) => !wochenIds.has(n.id)).flatMap((n) => parseTags(n.inhalt)));
  const neueThemen = [...new Set(woche.flatMap((n) => parseTags(n.inhalt)))]
    .filter((t) => !alteTags.has(t)).slice(0, 12);
  const neueLinks = [...new Set(woche.filter((n) => inZeit(n.erstellt)).flatMap((n) => parseWikilinks(n.inhalt)))].slice(0, 12);
  const offeneAufgabenN = offeneAufgaben(alle).filter((a) => wochenIds.has(a.notizId)).length;

  const grad = (n: WissenNotiz) => parseWikilinks(n.inhalt).length + backlinks(aktiv, n.titel).length;
  const topNotizen = woche
    .map((n) => ({ titel: n.titel, grad: grad(n) }))
    .sort((a, b) => b.grad - a.grad)
    .slice(0, 5);

  const dfmt = (ms: number) => new Date(ms).toLocaleDateString("de-CH", { day: "2-digit", month: "2-digit" });
  const leer = woche.length === 0;
  const zeilen: string[] = [`### 🪞 Was du diese Woche festgehalten hast`, `*${dfmt(grenze)} – ${dfmt(Date.now())}*`, ""];
  if (leer) {
    zeilen.push("Diese Woche noch nichts im Wissen notiert. Schreib eine Notiz mit `[[Wikilinks]]` und `#themen` — dann fasst ECHO deinen Fortschritt hier zusammen.");
  } else {
    zeilen.push(`- **${neu}** neue Notiz${neu === 1 ? "" : "en"}${bearbeitet ? `, **${bearbeitet}** überarbeitet` : ""}`);
    if (proOrdner.length) zeilen.push(`- Schwerpunkte: ${proOrdner.map((o) => `${o.ordner} (${o.anzahl})`).join(" · ")}`);
    if (neueThemen.length) zeilen.push(`- 🏷 Neue Themen: ${neueThemen.map((t) => `#${t}`).join(" · ")}`);
    if (neueLinks.length) zeilen.push(`- 🔗 Neu verknüpft: ${neueLinks.map((l) => `[[${l}]]`).join(" · ")}`);
    if (offeneAufgabenN) zeilen.push(`- ✅ ${offeneAufgabenN} offene Aufgabe${offeneAufgabenN === 1 ? "" : "n"} notiert`);
    if (topNotizen.some((t) => t.grad > 0)) zeilen.push(`- ⭐ Meistvernetzt: ${topNotizen.filter((t) => t.grad > 0).map((t) => `[[${t.titel}]] (${t.grad})`).join(" · ")}`);
  }
  return { vonMs: grenze, neu, bearbeitet, proOrdner, neueThemen, neueLinks, offeneAufgaben: offeneAufgabenN, topNotizen, leer, text: zeilen.join("\n") };
}

/** Optionale KI-Vertiefung der Wochensynthese (ECHO). Erdet auf die Notizen der
 * Woche; ohne KI-Anbieter wirft kiChat — der Aufrufer zeigt dann die
 * deterministische Zusammenfassung (Offline-Fallback, #85). */
export function wochensyntheseKI(db: DB, onToken?: (bisher: string) => void): Promise<string> {
  const echo = findAgent("echo");
  const woche = wochenNotizen(db)
    .sort((a, b) => b.geaendert.localeCompare(a.geaendert))
    .slice(0, 16)
    .map((n) => `## ${n.titel} [${n.ordner}]\n${n.inhalt.replace(/\s+/g, " ").slice(0, 260)}`)
    .join("\n\n");
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        `Du bist ${echo?.name || "ECHO"} ${echo?.emoji || "🧠"}, der Denkpartner im Wissens-Space.`,
        `Fasse in 3–5 Sätzen zusammen, was der Nutzer diese Woche GELERNT und gedacht hat — warm, konkret, in DU-Form.`,
        `Nenne 1–2 rote Fäden (verwandte Notiztitel als [[Titel]]). Keine Erfindungen — nur aus den Notizen.`,
        `Schließe mit genau EINER konkreten Denk-Frage für die nächste Woche. Deutsch, kurz.`,
      ].join("\n"),
    },
    { role: "user", content: `Meine Wissens-Notizen dieser Woche:\n\n${woche || "(keine)"}\n\nWas habe ich diese Woche gelernt?` },
  ];
  return kiChat(db, messages, onToken);
}

/* ============================================================
 * ❓ Frage an mein Wissen (Block 3 #75): Chat/Q&A ÜBER die eigenen
 * Notizen — anders als der sokratische Denkpartner beantwortet ECHO
 * hier die Frage, geerdet auf die relevantesten Notizen (BM25-Retrieval,
 * lokal). Die Quellen zeigt RED immer (auch ohne KI-Anbieter, #85).
 * ============================================================ */
/** Die zur Frage relevantesten Wissen-Notizen (BM25 über Titel+Inhalt). */
export function relevanteWissensNotizen(db: DB, frage: string, max = 6): WissenNotiz[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage && n.ordner !== "archive");
  return sucheNotizen(notizen, frage).slice(0, max);
}

/** Beantwortet eine Frage NUR aus den eigenen Notizen (geerdet, zitiert [[Titel]]). */
export function frageAnWissen(db: DB, frage: string, onToken?: (bisher: string) => void): Promise<string> {
  const echo = findAgent("echo");
  const quellen = relevanteWissensNotizen(db, frage, 6)
    .map((n) => `## ${n.titel}\n${n.inhalt.replace(/\s+/g, " ").slice(0, 400)}`)
    .join("\n\n");
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        `Du bist ${echo?.name || "ECHO"} ${echo?.emoji || "🧠"}, das Gedächtnis im Wissens-Space von BABAT RED.`,
        `Beantworte die Frage AUSSCHLIESSLICH aus den folgenden Notizen des Nutzers.`,
        `Steht die Antwort nicht drin, sag das ehrlich und schlag vor, welche Notiz noch fehlt.`,
        `Zitiere die genutzten Notizen als [[Titel]]. Kurz, konkret, Deutsch.`,
        `\n--- DEINE NOTIZEN (Wissensbasis) ---\n${quellen || "(keine passenden Notizen gefunden)"}`,
      ].join("\n"),
    },
    { role: "user", content: frage },
  ];
  return kiChat(db, messages, onToken);
}

/* 🕰 #98 „Vor einem Jahr geschrieben"-Rückblick: Notizen, deren Erstelldatum
 * rund ein halbes/ein/zwei Jahre zurückliegt — rein abgeleitet, kein Speicher. */
export interface RueckblickTreffer { notiz: WissenNotiz; label: string }
export function rueckblickNotizen(db: DB, heute = new Date()): RueckblickTreffer[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const out: RueckblickTreffer[] = [];
  for (const n of notizen) {
    const d = Math.round((heute.getTime() - Date.parse(n.erstellt)) / 86400000);
    if (!Number.isFinite(d)) continue;
    if (Math.abs(d - 365) <= 10) out.push({ notiz: n, label: "vor einem Jahr" });
    else if (Math.abs(d - 730) <= 12) out.push({ notiz: n, label: "vor zwei Jahren" });
    else if (Math.abs(d - 182) <= 8) out.push({ notiz: n, label: "vor einem halben Jahr" });
  }
  return out.sort((a, b) => Date.parse(a.notiz.erstellt) - Date.parse(b.notiz.erstellt)).slice(0, 8);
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
