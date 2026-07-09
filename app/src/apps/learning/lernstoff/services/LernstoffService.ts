import type { DB } from "../../../../database/schema";
import { kiChat, ollamaEinzelAnfrage, kiConfig, type ChatMessage } from "../../../ai/agenten/services/OllamaService";
import { kiVorschlaege } from "../../lernen/services/KartenVorschlagService";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📥 RED Lernstoff — KI-Ingest aus mehreren Quellen (Lern-Feature #5/#6/#7/#20/#27)
 * ------------------------------------------------------------
 * EIN Weg, beliebigen Lernstoff in RED zu holen: Text/Buch-Auszug,
 * YouTube-Transkript, Foto/Handschrift → KI-Zusammenfassung → Notiz +
 * automatische Karteikarten. Alles läuft über den bestehenden KI-Choke-Point
 * (kiChat/ollamaEinzelAnfrage) und die vorhandene Karten-KI (kiVorschlaege).
 * KEINE neuen Datentöpfe: Ergebnis landet in redOs.notizen (neueNotiz) und in
 * db.flashcards (addKartenAusVorschlaegen). Privat (Tresor/Tagebuch/Intima) ist
 * nicht beteiligt — nur der vom Nutzer eingegebene Lernstoff geht ans Modell.
 * ============================================================ */

export type QuelleTyp = "text" | "buch" | "youtube" | "foto";

export interface QuelleInfo { id: QuelleTyp; label: string; emoji: string; hinweis: string; }
export const QUELLEN: QuelleInfo[] = [
  { id: "text", label: "Text / Artikel", emoji: "📝", hinweis: "Text einfügen (Skript, Artikel, Notizen)." },
  { id: "buch", label: "Buch-Auszug", emoji: "📚", hinweis: "Kapitel oder Klappentext einfügen — RED fasst zusammen." },
  { id: "youtube", label: "YouTube-Transkript", emoji: "▶️", hinweis: "Transkript aus YouTube kopieren (⋯ → Transkript) und einfügen." },
  { id: "foto", label: "Foto / Handschrift", emoji: "📷", hinweis: "Foto von Notizen/Tafel hochladen — braucht ein Vision-Modell (Claude/GPT-4o)." },
];

/** Ist der aktuelle KI-Anbieter bild-fähig (für Foto/Handschrift)? */
export function istVisionFaehig(db: DB): boolean {
  const p = kiConfig(db).provider;
  return p === "anthropic" || p === "openai";
}

function quelleLabel(q: QuelleTyp): string {
  return QUELLEN.find((x) => x.id === q)?.label ?? "Lernstoff";
}

/** Fasst reinen Text (Artikel/Buch/Transkript) lerngerecht zusammen (Markdown). */
export async function fasseZusammen(db: DB, text: string, quelle: QuelleTyp): Promise<string> {
  const clean = (text || "").trim();
  if (clean.length < 20) throw new Error("Bitte mehr Text einfügen (mindestens ein paar Sätze).");
  const system = [
    "Du bist RED Lernstoff, ein Lern-Assistent. Fasse den folgenden Lernstoff auf DEUTSCH lerngerecht zusammen.",
    "Nutze GENAU diese Markdown-Struktur:",
    "## Kernpunkte\n- (3–6 knappe Stichpunkte)",
    "## Zusammenfassung\n(4–8 Sätze in eigenen Worten)",
    "## Merke\n- (2–4 Fakten, die man auswendig können sollte)",
    "## Mögliche Prüfungsfragen\n- (3 Fragen)",
    "Keine Einleitung, kein Text vor der ersten Überschrift.",
  ].join("\n");
  const frage = `Quelle: ${quelleLabel(quelle)}\n\nLernstoff:\n${clean.slice(0, 12000)}`;
  const antwort = await ollamaEinzelAnfrage(db, system, frage);
  if (!antwort.trim()) throw new Error("Die KI hat keine Zusammenfassung geliefert. Ist ein KI-Anbieter eingerichtet (RED AI)?");
  return antwort.trim();
}

/** Transkribiert Text/Notizen aus einem Foto (Handschrift-OCR) via Vision-Modell. */
export async function transkribiereFoto(db: DB, dataUrl: string): Promise<string> {
  if (!istVisionFaehig(db)) {
    throw new Error("Foto-Erkennung braucht ein Vision-Modell. Stelle in RED AI Claude (Anthropic) oder GPT-4o (OpenAI) ein.");
  }
  const messages: ChatMessage[] = [
    { role: "system", content: "Du bist ein präziser OCR- und Transkriptions-Assistent. Gib den erkannten Text wörtlich auf Deutsch wieder. Wenn es Notizen/Handschrift sind, transkribiere sie sauber. Keine Kommentare." },
    { role: "user", content: [
      { type: "text", text: "Transkribiere allen lesbaren Text/Notizen aus diesem Bild. Wenn Struktur (Listen/Überschriften) erkennbar ist, behalte sie als Markdown." },
      { type: "image_url", image_url: { url: dataUrl } },
    ] },
  ];
  const text = await kiChat(db, messages);
  if (!text.trim()) throw new Error("Aus dem Bild konnte kein Text erkannt werden.");
  return text.trim();
}

/** Erzeugt Karteikarten-Vorschläge aus einem Zusammenfassungs-/Lerntext (reuse Karten-KI). */
export async function macheKarten(db: DB, titel: string, inhalt: string, anzahl = 8) {
  return kiVorschlaege(db, titel, inhalt, anzahl);
}

/** Baut die Notiz (Titel + Markdown-Inhalt) — Mutator + Notiz-Objekt (reuse neueNotiz). */
export function alsNotiz(titel: string, markdown: string) {
  return neueNotiz(titel.trim() || "Lernstoff", "inbox", markdown);
}
