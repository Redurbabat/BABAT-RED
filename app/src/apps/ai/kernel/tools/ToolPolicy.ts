import type { DB } from "../../../../database/schema";
import { berechneTier, leseTrust } from "../../trust/services/TrustService";
import { manifestFuer, darfToolNutzen } from "../agents/CapabilityManifest";
import { TOOL_BY_ID } from "./ToolRegistry";

/* ============================================================
 * 🛂 Tool-Policy (Odysseus-Idee #4/#13, clean-room TS).
 * Verbindet das Capability-Manifest (statische Erlaubnis) mit dem
 * bestehenden RED-Trust-Ledger (dynamisches Vertrauen watch→queue→auto).
 * Ergebnis: darf ein Agent ein Tool JETZT autonom nutzen, oder braucht
 * es Freigabe? Schreibende Tools brauchen mehr Vertrauen als lesende.
 * ============================================================ */

export type ToolEntscheidung = "erlaubt" | "freigabe_noetig" | "verboten";

export interface ToolPruefung {
  entscheidung: ToolEntscheidung;
  grund: string;
}

/** Prüft ein Tool für einen Agenten gegen Manifest + Trust-Ledger. */
export function pruefeTool(db: DB, agentId: string, toolId: string): ToolPruefung {
  if (!darfToolNutzen(agentId, toolId)) {
    return { entscheidung: "verboten", grund: "Nicht im Manifest dieses Agenten (oder privater Datenbereich)." };
  }
  const tool = TOOL_BY_ID[toolId];
  // Lesende Tools: immer erlaubt (kein Datenrisiko über den Manifest-Filter hinaus).
  if (!tool.schreibt) return { entscheidung: "erlaubt", grund: "Lesendes Tool im Manifest." };

  // Schreibende Tools: Vertrauen aus dem Trust-Ledger je Tool-Aktion.
  const aktion = leseTrust(db).aktionen[`tool:${toolId}`];
  const tier = aktion ? berechneTier(aktion.laeufe, aktion.ok) : "watch";
  if (tier === "auto") return { entscheidung: "erlaubt", grund: "Schreibendes Tool, Trust-Tier auto." };
  return { entscheidung: "freigabe_noetig", grund: `Schreibendes Tool, Trust-Tier ${tier} — Freigabe nötig.` };
}

/** Kompakte Übersicht der Tools eines Agenten (für UI/Debug). */
export function agentToolUebersicht(db: DB, agentId: string): { toolId: string; name: string; schreibt: boolean; entscheidung: ToolEntscheidung }[] {
  return manifestFuer(agentId).allowedTools.map((toolId) => {
    const t = TOOL_BY_ID[toolId];
    return { toolId, name: t.name, schreibt: t.schreibt, entscheidung: pruefeTool(db, agentId, toolId).entscheidung };
  });
}
