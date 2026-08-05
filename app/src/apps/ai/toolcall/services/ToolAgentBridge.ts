import type { DB } from "../../../../database/schema";
import { WERKZEUGE, type RedToolDef } from "./ToolSchema";
import { manifestFuer } from "../../kernel/agents/CapabilityManifest";
import { pruefeTool, type ToolPruefung } from "../../kernel/tools/ToolPolicy";

/* ============================================================
 * 🎛 Brücke: Capability-Manifest / Tool-Policy → Function-Calling.
 *
 * Löst die im Phasenplan offene Architektur-Entscheidung (docs/ai/RED_AI_PHASE_PLAN.md,
 * „kernel-Scaffolding … Option A: ans Tool-Calling anschließen"): Das bestehende
 * ToolRegistry/CapabilityManifest/ToolPolicy-Gerüst wird jetzt GENUTZT, um die
 * Werkzeuge JE AGENT zu begrenzen — kleinere, verlässlichere Tool-Sets statt „alle".
 *
 * Die RedToolDef.id ist bewusst an die ToolRegistry-IDs angeglichen, sodass das
 * Manifest (das über die Registry rechnet) direkt filtern kann. Private Scopes sind
 * im Manifest hart blockiert — hier kann kein privates Werkzeug durchrutschen.
 * ============================================================ */

/** Werkzeuge, die ein Agent laut Capability-Manifest nutzen darf. Leer möglich
 * (z. B. ein reiner Code-Agent hat keine dieser Alltags-Werkzeuge). */
export function werkzeugeFuerAgent(agentId: string): RedToolDef[] {
  const erlaubt = new Set(manifestFuer(agentId).allowedTools);
  return WERKZEUGE.filter((w) => erlaubt.has(w.id));
}

/** Tool-Entscheidung (Manifest + Trust-Ledger) für einen Agenten + ein Werkzeug.
 * „erlaubt" / „freigabe_noetig" / „verboten" — kann von RED MAX/Loop genutzt werden,
 * um zu entscheiden, ob eine Aktion (noch) eine Bestätigung braucht. Das UI bestätigt
 * ohnehin immer; diese Funktion ist für autonome Aufrufer gedacht. */
export function toolFreigabe(db: DB, agentId: string, def: RedToolDef): ToolPruefung {
  return pruefeTool(db, agentId, def.id);
}

/** Praktische Kurzform: darf der Agent das Werkzeug ohne Freigabe autonom nutzen? */
export function darfAgentToolAutonom(db: DB, agentId: string, def: RedToolDef): boolean {
  return toolFreigabe(db, agentId, def).entscheidung === "erlaubt";
}
