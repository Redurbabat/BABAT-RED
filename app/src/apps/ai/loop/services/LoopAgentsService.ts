import type { DB } from "../../../../database/schema";
import { findAgent, AGENTS, type RedAgent } from "../../agenten/data/agents";
import { mitAnpassung, leseAgenten } from "../../agenten/services/AgentConfigService";

/* ============================================================
 * 👥 RED Loop OS — Agent Registry (TEAM LOOP, Block 3 Teil 1).
 * KEINE neue Registry: nutzt die bestehenden Agenten (data/agents.ts,
 * inkl. Nutzer-Anpassungen aus AgentConfigService). Neu ist nur die
 * Berechtigungs-Schicht: welche Werkzeuge ein Agent im Loop nutzen darf.
 * Der Loop kann heute genau EIN Werkzeug anwenden (Notiz schreiben) —
 * die Matrix ist ehrlich klein und wächst mit echten Werkzeugen mit.
 * ============================================================ */

export type LoopWerkzeug = "lesen" | "zusammenfassen" | "planen" | "notiz" | "aufgabe" | "erinnerung" | "termin";

/** Berechtigungen je Agent-Id (fehlend = Standard: lesen + zusammenfassen).
 * VAULT prüft nur (schreibt nie selbst), Finanz-Agenten bleiben lesend. */
const WERKZEUGE: Record<string, LoopWerkzeug[]> = {
  pm: ["lesen", "zusammenfassen", "planen", "notiz", "aufgabe", "erinnerung", "termin"], // NOVA — Standard-Orchestrator
  cto: ["lesen", "planen", "notiz", "aufgabe", "erinnerung", "termin"], // ATLAS
  research: ["lesen", "zusammenfassen", "notiz", "aufgabe", "erinnerung", "termin"], // ORION
  teacher: ["lesen", "zusammenfassen", "notiz", "aufgabe", "erinnerung", "termin"], // VOLT
  writer: ["lesen", "zusammenfassen", "notiz"],
  developer: ["lesen", "planen"], // FORGE — Code läuft über RED MAX/RED Code, nicht hier
  vault: ["lesen"], // VAULT — Wächter, schreibt nie
  finance: ["lesen", "zusammenfassen"], // MINT — nichts, was nach Buchung aussieht
};

const STANDARD: LoopWerkzeug[] = ["lesen", "zusammenfassen"];

export interface LoopAgentEintrag { agent: RedAgent; werkzeuge: LoopWerkzeug[] }

/** Alle Agenten (mit Nutzer-Anpassungen) + ihre Loop-Berechtigungen. */
export function loopAgenten(db: DB): LoopAgentEintrag[] {
  return leseAgenten(db).map((agent) => ({ agent, werkzeuge: WERKZEUGE[agent.id] ?? STANDARD }));
}

export function darfWerkzeug(agentId: string, werkzeug: LoopWerkzeug): boolean {
  return (WERKZEUGE[agentId] ?? STANDARD).includes(werkzeug);
}

/** Agent für eine Loop-Aufgabe (Fallback: NOVA/pm — der Orchestrator). */
export function loopAgent(db: DB, id: string): RedAgent {
  const roh = findAgent(id) ?? findAgent("pm") ?? AGENTS[0];
  return mitAnpassung(db, roh);
}
