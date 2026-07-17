import type { DB } from "../../../../database/schema";
import type { ChatMessage } from "../../agenten/services/OllamaService";
import { kiChatMitWerkzeugen } from "./ToolChat";
import { WERKZEUGE, WERKZEUG_BY_NAME } from "./ToolSchema";
import { planeToolAktion, fuehreLeseWerkzeug, type ToolAktion } from "./ToolExecutor";

/* ============================================================
 * 🎛 RED Tool-Calling — Runner (verbindet Chat → Planung).
 *
 * Nimmt eine Nutzer-Anfrage, schickt sie MIT dem Werkzeug-Katalog an das aktive
 * Modell (kiChatMitWerkzeugen) und teilt die Antwort auf:
 *  - schreibende Werkzeug-Aufrufe → geplante Aktionen (zu BESTÄTIGEN, ToolExecutor)
 *  - lesende Werkzeug-Aufrufe → sofort ausgeführt (kein Datenrisiko)
 *  - freier Text → normale Antwort
 * NICHTS wird automatisch geschrieben — schreibende Aktionen brauchen den Klick
 * des Nutzers und laufen dann durchs RED-Trust-Verify-Gate.
 * ============================================================ */

/** System-Prompt, der dem Modell die Werkzeug-Nutzung erklärt (knapp, deutsch). */
export const TOOL_SYSTEM_PROMPT = [
  "Du bist RED, ein persönlicher Assistent mit ECHTEN Werkzeugen (Function-Calling).",
  "Wenn der Nutzer etwas anlegen, notieren, sich erinnern lassen, einen Termin setzen oder eine Ausgabe/Einnahme buchen möchte, RUFE das passende Werkzeug auf — statt nur zu antworten.",
  "Rufe ein Werkzeug nur mit klaren, konkreten Argumenten auf. Erfinde keine Beträge, Daten oder Fakten.",
  "Gib private Geheimnisse (Passwörter, Schlüssel, Tresor-Inhalte) NIE in ein Werkzeug ein.",
  "Antworte sonst kurz auf Deutsch.",
].join(" ");

export interface ToolLaufErgebnis {
  text: string;
  /** Schreibende Vorschläge — WARTEN auf Bestätigung. */
  aktionen: ToolAktion[];
  /** Lesende Werkzeuge — bereits ausgeführt, hier ihr Ergebnis-Text. */
  leseErgebnisse: { name: string; ergebnis: string }[];
  echteKi: boolean;
  fehler?: string;
}

export async function laufeWerkzeugAnfrage(db: DB, frage: string, signal?: AbortSignal): Promise<ToolLaufErgebnis> {
  const messages: ChatMessage[] = [
    { role: "system", content: TOOL_SYSTEM_PROMPT },
    { role: "user", content: frage },
  ];
  try {
    const { text, toolCalls } = await kiChatMitWerkzeugen(db, messages, WERKZEUGE, signal);
    const aktionen: ToolAktion[] = [];
    const leseErgebnisse: { name: string; ergebnis: string }[] = [];
    for (const call of toolCalls) {
      const aktion = planeToolAktion(call);
      if (aktion) {
        aktionen.push(aktion);
      } else if (WERKZEUG_BY_NAME[call.name] && !WERKZEUG_BY_NAME[call.name].schreibt) {
        leseErgebnisse.push({ name: call.name, ergebnis: fuehreLeseWerkzeug(db, call) });
      }
      // unbekannte Werkzeugnamen werden bewusst ignoriert (kein Rateaufruf)
    }
    return { text, aktionen, leseErgebnisse, echteKi: true };
  } catch (e) {
    return { text: "", aktionen: [], leseErgebnisse: [], echteKi: false, fehler: e instanceof Error ? e.message : "Unbekannter Fehler" };
  }
}
