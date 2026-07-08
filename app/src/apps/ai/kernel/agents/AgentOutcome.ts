/* ============================================================
 * 🚦 Agenten-Endzustände (Odysseus-Idee #5, clean-room TS).
 * Ein Agenten-Schritt endet EINDEUTIG: DONE (mit Belegen), BLOCKED
 * (mit echtem Grund) oder CONTINUE (mit nächster Aktion). Kein
 * „Als Nächstes würde ich …", wenn die Aktion noch möglich ist.
 * Für RED MAX: je Schritt einen Outcome speichern.
 * ============================================================ */

export interface Evidence {
  art: "datei" | "notiz" | "log" | "screenshot" | "wert";
  ref: string;      // Pfad/ID/Kurzbeschreibung
  detail?: string;
}

export type Blocker =
  | { grund: "freigabe"; was: string }         // braucht Nutzer-Freigabe
  | { grund: "dienst"; was: string }           // Sidecar/Worker offline
  | { grund: "info"; was: string }             // fehlende Information
  | { grund: "berechtigung"; was: string }     // Scope/Trust verweigert
  | { grund: "fehler"; was: string };          // echter Fehler

export interface NextAction {
  beschreibung: string;
  toolId?: string;
}

export type AgentOutcome =
  | { status: "done"; evidence: Evidence[] }
  | { status: "blocked"; blocker: Blocker }
  | { status: "continue"; nextAction: NextAction };

/* ---- Konstruktoren (lesbar & typsicher) ---- */
export const done = (evidence: Evidence[]): AgentOutcome => ({ status: "done", evidence });
export const blocked = (blocker: Blocker): AgentOutcome => ({ status: "blocked", blocker });
export const weiter = (nextAction: NextAction): AgentOutcome => ({ status: "continue", nextAction });

/** Kurzes, ehrliches Label für UI/Log. */
export function outcomeLabel(o: AgentOutcome): string {
  if (o.status === "done") return `✅ Fertig (${o.evidence.length} Beleg${o.evidence.length === 1 ? "" : "e"})`;
  if (o.status === "blocked") return `⛔ Blockiert: ${o.blocker.grund} — ${o.blocker.was}`;
  return `➡️ Weiter: ${o.nextAction.beschreibung}`;
}
