import type { DB } from "../../../database/schema";
import type { RedAgent } from "../agenten/data/agents";
import { AGENTS, findAgent } from "../agenten/data/agents";
import {
  baueSystemPrompt, kiChat, kiErreichbar, ollamaEinzelAnfrage, vorlagenAntwort,
} from "../agenten/services/OllamaService";

/* ============================================================
 * 🤝 RED Rat — Multi-Agenten-Debatte.
 * Der Nutzer stellt eine Frage. Die gewählten Agenten antworten je aus
 * ihrer Rolle (baueSystemPrompt = Charta + Handbuch + Persönlichkeit),
 * parallel. Der CEO/Commander verdichtet alles zu EINER Empfehlung.
 * Ohne KI-Anbieter läuft alles im ehrlichen Vorlagen-Modus.
 * Reine Wiederverwendung der Agenten-Infrastruktur (OllamaService).
 * ============================================================ */

export interface RatStimme {
  agentId: string;
  name: string;
  emoji: string;
  farbe: string;
  text: string;
  /** true = die KI-Anfrage dieses Agenten schlug fehl und der Text ist der Vorlagen-
   * Fallback — die UI kann so „Agent geantwortet" von „Agent nicht erreichbar" trennen. */
  fehler?: boolean;
}
export interface RatErgebnis {
  frage: string;
  stimmen: RatStimme[];
  synthese: string;
  echteKi: boolean;
}

/** Agenten, die im Rat sitzen dürfen (alle außer dem CEO — der verdichtet). */
export function ratsfaehigeAgenten(): RedAgent[] {
  return AGENTS.filter((a) => a.id !== "ceo");
}

/** Sinnvolle Standard-Runde: breite, unterschiedliche Perspektiven.
 * Wird gegen die Registry validiert — ein umbenannter/entfernter Agent fällt sonst
 * kommentarlos aus der Runde, ohne dass es je auffällt. */
export const STANDARD_RAT = ["cto", "finance", "teacher", "qa", "research", "designer"].filter((id) => {
  const ok = AGENTS.some((a) => a.id === id);
  if (!ok) console.warn(`[RED Rat] STANDARD_RAT enthält unbekannte Agent-id "${id}" — bitte Liste pflegen.`);
  return ok;
});

export function ratVerfuegbar(db: DB): Promise<boolean> {
  return kiErreichbar(db);
}

const KURZ = (frage: string) =>
  `Frage an den Rat: „${frage}"\n\nAntworte KURZ (max. 3–4 Sätze) aus deiner Rolle: deine wichtigste Perspektive und eine klare Haltung. Kein Vorwort.`;

export async function frageRat(db: DB, frage: string, agentIds: string[]): Promise<RatErgebnis> {
  const agenten = agentIds.map(findAgent).filter((a): a is RedAgent => !!a && a.id !== "ceo");
  const echteKi = await kiErreichbar(db);

  // 1) Fan-out: jeder Agent antwortet parallel, mit Vorlagen-Fallback.
  const stimmen: RatStimme[] = await Promise.all(
    agenten.map(async (a) => {
      let text: string;
      let fehler = false;
      try {
        text = echteKi
          ? await kiChat(db, [
              { role: "system", content: baueSystemPrompt(a, db, frage) },
              { role: "user", content: KURZ(frage) },
            ])
          : vorlagenAntwort(a, frage);
      } catch {
        text = vorlagenAntwort(a, frage);
        fehler = true;
      }
      return { agentId: a.id, name: a.name, emoji: a.emoji, farbe: a.farbe, text: text.trim(), fehler };
    })
  );

  // 2) CEO/Commander verdichtet zu EINER Empfehlung.
  const ceo = findAgent("ceo");
  const zusammenschau = stimmen.map((s) => `${s.name} (${s.emoji}): ${s.text}`).join("\n\n");
  const verdichtungsFrage =
    `Der Rat wurde zu dieser Frage befragt: „${frage}".\n\nHier die Stimmen der Agenten:\n\n${zusammenschau}\n\n` +
    `Fasse als RED Commander zu EINER klaren Empfehlung zusammen (max. 4 Sätze): Wo sind sich die Agenten einig, was ist die wichtigste Abwägung, und was ist dein Rat? Die Charta gilt — keine garantierte Beratung, der Nutzer entscheidet.`;

  let synthese: string;
  if (echteKi && ceo) {
    try {
      synthese = (await ollamaEinzelAnfrage(db, baueSystemPrompt(ceo, db), verdichtungsFrage)).trim();
    } catch {
      synthese = deterministischeSynthese(stimmen);
    }
  } else {
    synthese = deterministischeSynthese(stimmen);
  }

  return { frage, stimmen, synthese, echteKi };
}

/** KI-loser Fallback: nennt die Kernpunkte ohne echte Verdichtung. */
function deterministischeSynthese(stimmen: RatStimme[]): string {
  if (!stimmen.length) return "Kein Agent hat geantwortet.";
  return (
    `Ohne KI-Anbieter kann ich die Stimmen nicht verdichten. Kurzfassung: ${stimmen.length} Perspektiven ` +
    `(${stimmen.map((s) => s.name).join(", ")}). Richte im RED-AI-Panel einen Anbieter ein (z. B. Groq, kostenlos), ` +
    `dann fasst der Commander alles zu einer klaren Empfehlung zusammen. Die Entscheidung bleibt bei dir.`
  );
}
