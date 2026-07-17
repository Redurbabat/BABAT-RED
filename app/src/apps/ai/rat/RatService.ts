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

/** Ergebnis der 2-Runden-Debatte (#389): Thesen (Runde 1) + gegenseitige Kritik
 * (Runde 2) + Commander-Synthese. Additiv neben RatErgebnis. */
export interface DebatteErgebnis {
  frage: string;
  thesen: RatStimme[]; // Runde 1
  kritik: RatStimme[]; // Runde 2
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

/** Eine Rolle antwortet: System = volle Persona (mit `frageRoh` fürs Fakten-Retrieval),
 * User = `userPrompt`. Offline/Fehler → Vorlagen-Fallback (fehler=true). Geteilt von
 * frageRat (1 Runde) und frageDebatte (2 Runden) — eine Quelle für die Stimm-Erhebung. */
async function holeStimme(db: DB, a: RedAgent, frageRoh: string, userPrompt: string, echteKi: boolean): Promise<RatStimme> {
  let text: string;
  let fehler = false;
  try {
    text = echteKi
      ? await kiChat(db, [
          { role: "system", content: baueSystemPrompt(a, db, frageRoh) },
          { role: "user", content: userPrompt },
        ])
      : vorlagenAntwort(a, frageRoh);
  } catch {
    text = vorlagenAntwort(a, frageRoh);
    fehler = true;
  }
  return { agentId: a.id, name: a.name, emoji: a.emoji, farbe: a.farbe, text: text.trim(), fehler };
}

export async function frageRat(db: DB, frage: string, agentIds: string[]): Promise<RatErgebnis> {
  const agenten = agentIds.map(findAgent).filter((a): a is RedAgent => !!a && a.id !== "ceo");
  const echteKi = await kiErreichbar(db);

  // 1) Fan-out: jeder Agent antwortet parallel, mit Vorlagen-Fallback.
  const stimmen: RatStimme[] = await Promise.all(
    agenten.map((a) => holeStimme(db, a, frage, KURZ(frage), echteKi)),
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

/* ============================================================
 * 🗣 2-Runden-Debatte (500er #389) — zusätzlicher Ablauf NEBEN frageRat.
 * Runde 1: jede Rolle bezieht eine These. Runde 2: jede Rolle kritisiert die
 * Thesen der ANDEREN und schärft die eigene. Danach verdichtet der Commander.
 * Wiederverwendung pur: dieselbe Stimm-Erhebung (holeStimme = baueSystemPrompt/
 * kiChat/vorlagenAntwort) und dieselbe Commander-Synthese wie frageRat.
 * ⚠️ Ehrlich: „gleichzeitig" = kooperativ nebenläufiges async (Promise.all JE
 * Runde); die Runden laufen SEQUENZIELL (Runde 2 braucht Runde 1), es gibt KEINEN
 * OS-Parallelismus. Ohne KI-Anbieter läuft alles im Vorlagen-Modus.
 * ============================================================ */

/** Runde 1 — klare Position beziehen. */
const THESE = (frage: string) =>
  `Debatte — Frage: „${frage}"\n\nRUNDE 1 (These): Beziehe aus deiner Rolle eine klare Position. Was ist deine Kernthese und dein stärkstes Argument? Max. 3 Sätze, kein Vorwort.`;

/** Runde 2 — die Thesen der anderen kritisieren, eigene These schärfen. */
const KRITIK = (frage: string, selbst: RatStimme, andere: RatStimme[]) =>
  `Debatte — Frage: „${frage}"\n\n` +
  `Deine These aus Runde 1:\n${selbst.text}\n\n` +
  `Die Thesen der anderen:\n${andere.map((s) => `• ${s.name} (${s.emoji}): ${s.text}`).join("\n") || "(keine)"}\n\n` +
  `RUNDE 2 (Kritik): Wo widersprichst du am stärksten und warum? Nenne die aus deiner Sicht schwächste fremde Annahme und schärfe deine eigene Position. Max. 3 Sätze, kein Vorwort.`;

export async function frageDebatte(db: DB, frage: string, agentIds: string[]): Promise<DebatteErgebnis> {
  const agenten = agentIds.map(findAgent).filter((a): a is RedAgent => !!a && a.id !== "ceo");
  const echteKi = await kiErreichbar(db);

  // Runde 1 — Thesen (Fan-out).
  const thesen: RatStimme[] = await Promise.all(
    agenten.map((a) => holeStimme(db, a, frage, THESE(frage), echteKi)),
  );

  // Runde 2 — Kritik: jede Rolle sieht die Thesen der ANDEREN (Fan-out, aber NACH Runde 1).
  const kritik: RatStimme[] = await Promise.all(
    agenten.map((a, i) =>
      holeStimme(db, a, frage, KRITIK(frage, thesen[i], thesen.filter((_, j) => j !== i)), echteKi),
    ),
  );

  // Synthese — Commander verdichtet BEIDE Runden zu EINER Empfehlung.
  const ceo = findAgent("ceo");
  const rundenText =
    `THESEN (Runde 1):\n${thesen.map((s) => `${s.name} (${s.emoji}): ${s.text}`).join("\n\n")}\n\n` +
    `KRITIK (Runde 2):\n${kritik.map((s) => `${s.name} (${s.emoji}): ${s.text}`).join("\n\n")}`;
  const verdichtungsFrage =
    `Es lief eine 2-Runden-Debatte zur Frage: „${frage}".\n\n${rundenText}\n\n` +
    `Fasse als RED Commander zu EINER klaren Empfehlung zusammen (max. 4 Sätze): Worauf lief die Debatte hinaus, welche Kritik war entscheidend, und was ist dein Rat? Die Charta gilt — der Nutzer entscheidet.`;

  let synthese: string;
  if (echteKi && ceo) {
    try {
      synthese = (await ollamaEinzelAnfrage(db, baueSystemPrompt(ceo, db), verdichtungsFrage)).trim();
    } catch {
      synthese = deterministischeSynthese(thesen);
    }
  } else {
    synthese = deterministischeSynthese(thesen);
  }

  return { frage, thesen, kritik, synthese, echteKi };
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
