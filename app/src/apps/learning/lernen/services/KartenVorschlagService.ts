import type { DB, Flashcard, WissenNotiz } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { ollamaEinzelAnfrage } from "../../../../features/agenten/services/OllamaService";
import { findAgent } from "../../../../features/agenten/data/agents";
import { notizPaare } from "./LernenService";

/* ============================================================
 * RED Teacher — Karteikarten-Vorschläge aus Wissens-Notizen.
 * Mit verbundener KI generiert der Teacher Frage/Antwort-Paare;
 * ohne KI fällt er auf regelbasierte Extraktion zurück
 * (Zeilen „- Begriff: Erklärung"). Nichts wird automatisch
 * gespeichert — der Nutzer wählt aus.
 * ============================================================ */

export interface KartenVorschlag {
  front: string;
  back: string;
}

/** Regelbasiert (ohne KI): aus „- Begriff: Erklärung"-Zeilen. */
export function regelVorschlaege(notizen: WissenNotiz[]): KartenVorschlag[] {
  return notizPaare(notizen).map((p) => ({ front: p.frage, back: p.antwort }));
}

function parseKarten(text: string): KartenVorschlag[] {
  // Erst versuchen, ein JSON-Array aus der Antwort zu ziehen
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start >= 0 && end > start) {
    try {
      const arr = JSON.parse(text.slice(start, end + 1)) as unknown[];
      const karten = arr
        .map((x) => {
          const o = x as Record<string, unknown>;
          const front = typeof o.front === "string" ? o.front.trim() : "";
          const back = typeof o.back === "string" ? o.back.trim() : "";
          return { front, back };
        })
        .filter((k) => k.front && k.back);
      if (karten.length) return karten;
    } catch {
      /* Fallback unten */
    }
  }
  // Fallback: Zeilen „Frage :: Antwort" oder „Frage - Antwort"
  return text
    .split("\n")
    .map((z) => {
      const m = z.match(/^\s*[-*\d.]*\s*(.+?)\s*(?:::|—|–|\t|\| )\s*(.+)$/);
      return m ? { front: m[1].trim(), back: m[2].trim() } : null;
    })
    .filter((k): k is KartenVorschlag => !!k && k.front.length > 1 && k.back.length > 1);
}

/** KI-Vorschläge vom RED Teacher aus einem Notiz-Text. Wirft bei KI-Fehler. */
export async function kiVorschlaege(db: DB, notizTitel: string, notizInhalt: string, anzahl = 8): Promise<KartenVorschlag[]> {
  const teacher = findAgent("teacher");
  const system = [
    `Du bist ${teacher?.name ?? "RED Teacher"}, ein Lehrer. Erstelle aus dem Lernstoff kurze, prüfungsrelevante Karteikarten.`,
    `Antworte AUSSCHLIESSLICH mit einem JSON-Array, jedes Element im Format {"front":"Frage","back":"kurze Antwort"}.`,
    `Höchstens ${anzahl} Karten. Deutsch. Keine Einleitung, kein Text drumherum, nur das JSON-Array.`,
  ].join("\n");
  const frage = `Thema: ${notizTitel}\n\nLernstoff:\n${notizInhalt.slice(0, 4000)}`;
  const antwort = await ollamaEinzelAnfrage(db, system, frage);
  const karten = parseKarten(antwort).slice(0, anzahl);
  if (!karten.length) throw new Error("Die KI hat keine verwertbaren Karten geliefert. Versuch es nochmal oder nutze die regelbasierten Vorschläge.");
  return karten;
}

/** Ausgewählte Vorschläge als echte Lernkarten speichern (fällig ab heute). */
export function addKartenAusVorschlaegen(fachId: string, vorschlaege: KartenVorschlag[]) {
  return (db: DB) => {
    const neu: Flashcard[] = vorschlaege.map((v) => ({ id: uid(), fachId, front: v.front, back: v.back }));
    db.flashcards = [...(db.flashcards || []), ...neu];
  };
}
