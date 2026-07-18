import type { DB } from "../../../../database/schema";
import type { ChatMessage } from "../../agenten/services/OllamaService";
import { kiChatMitWerkzeugen } from "./ToolChat";
import { WERKZEUGE, WERKZEUG_BY_NAME, type RedToolDef } from "./ToolSchema";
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

export async function laufeWerkzeugAnfrage(db: DB, frage: string, signal?: AbortSignal, werkzeuge: RedToolDef[] = WERKZEUGE): Promise<ToolLaufErgebnis> {
  const messages: ChatMessage[] = [
    { role: "system", content: TOOL_SYSTEM_PROMPT },
    { role: "user", content: frage },
  ];
  try {
    const { text, toolCalls } = await kiChatMitWerkzeugen(db, messages, werkzeuge, signal);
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

/** Maximale Runden der Such-dann-Handeln-Schleife (harter Stopp gegen Endlosschleifen). */
export const SCHLEIFE_MAX_RUNDEN = 3;

/**
 * Agentische Schleife (Such-dann-Handeln): Lesende Werkzeuge (notiz_suchen,
 * finanz_lesen, todo_lesen) werden SOFORT ausgeführt und ihr Ergebnis dem Modell
 * zurückgespeist, sodass es fundiert das nächste Werkzeug wählen kann. Schreibende
 * Werkzeuge STOPPEN die Schleife und werden als Vorschläge zurückgegeben (Bestätigung
 * durch den Nutzer nötig — nichts wird automatisch geschrieben). Harter Rundenstopp.
 *
 * Bewusst ein SIMPLIFIZIERTES Feedback (Lese-Ergebnis als Folgenachricht) statt der
 * nativen tool_result-Blöcke — provider-agnostisch, robust, und für ein
 * bestätigungspflichtiges Browser-Tool-System ausreichend. Der Choke-Point bleibt kiChat.
 */
export async function laufeWerkzeugSchleife(
  db: DB,
  frage: string,
  signal?: AbortSignal,
  maxRunden = SCHLEIFE_MAX_RUNDEN,
  werkzeuge: RedToolDef[] = WERKZEUGE,
  systemKontext = "",
): Promise<ToolLaufErgebnis> {
  const messages: ChatMessage[] = [
    { role: "system", content: systemKontext ? `${TOOL_SYSTEM_PROMPT}\n\n${systemKontext}` : TOOL_SYSTEM_PROMPT },
    { role: "user", content: frage },
  ];
  const leseErgebnisse: { name: string; ergebnis: string }[] = [];
  let letzterText = "";
  try {
    for (let runde = 1; runde <= maxRunden; runde++) {
      const { text, toolCalls } = await kiChatMitWerkzeugen(db, messages, werkzeuge, signal);
      letzterText = text || letzterText;

      const aktionen: ToolAktion[] = [];
      const rundenLese: { name: string; ergebnis: string }[] = [];
      for (const call of toolCalls) {
        const aktion = planeToolAktion(call);
        if (aktion) aktionen.push(aktion);
        else if (WERKZEUG_BY_NAME[call.name] && !WERKZEUG_BY_NAME[call.name].schreibt) {
          rundenLese.push({ name: call.name, ergebnis: fuehreLeseWerkzeug(db, call) });
        }
      }
      leseErgebnisse.push(...rundenLese);

      // Schreibende Vorschläge → Schleife anhalten, Nutzer bestätigt.
      if (aktionen.length) return { text, aktionen, leseErgebnisse, echteKi: true };
      // Keine Lese-Werkzeuge mehr → das Modell hat geantwortet, fertig.
      if (!rundenLese.length) return { text, aktionen: [], leseErgebnisse, echteKi: true };
      // Nur Lese-Werkzeuge → Ergebnisse zurückspeisen und weiter.
      messages.push({ role: "assistant", content: text || "(rufe Werkzeuge auf)" });
      messages.push({ role: "user", content: "Werkzeug-Ergebnisse:\n" + rundenLese.map((e) => `- ${e.name}: ${e.ergebnis}`).join("\n") + "\n\nNutze diese Information: rufe bei Bedarf das nächste Werkzeug auf oder antworte." });
    }
    // Rundenlimit erreicht — ehrlich als Endzustand melden.
    return { text: letzterText, aktionen: [], leseErgebnisse, echteKi: true };
  } catch (e) {
    return { text: letzterText, aktionen: [], leseErgebnisse, echteKi: false, fehler: e instanceof Error ? e.message : "Unbekannter Fehler" };
  }
}
