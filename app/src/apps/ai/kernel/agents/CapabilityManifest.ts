import type { TrustTier } from "../../../../database/schema";
import { PRIVATE_SCOPES, TOOLS, TOOL_BY_ID, type DataScope, type RedTool, type ToolDomain } from "../tools/ToolRegistry";

/* ============================================================
 * 📇 RED Capability-Manifest (Odysseus-Idee #4, clean-room TS).
 * Jeder RED (Agent) bekommt ein Manifest: welche Domänen/Tools er
 * nutzen darf, welche Datenbereiche erlaubt/verboten sind, Risiko,
 * Trust-Tier, Kontext-Budget-Klasse. So bekommt ein Agent NICHT
 * „100 Tools", sondern genau seine — verlässlicher für lokale Modelle.
 * Private Scopes (Tresor/Tagebuch/Intima/Keys) sind IMMER blockiert.
 * ============================================================ */

export interface RedCapabilityManifest {
  id: string;            // Agent-ID (agents.ts)
  domain: string;        // Fach-Domäne (Anzeige)
  capabilities: string[];
  allowedTools: string[];     // Tool-IDs
  allowedDataScopes: DataScope[];
  blockedDataScopes: DataScope[];
  riskLevel: "low" | "medium" | "high";
  trustTier: TrustTier;       // Start-Tier (watch), später aus Trust-Ledger
  contextBudget: "klein" | "mittel" | "gross";
  supportedEvents: string[];
}

/** Basis je Agent-ID: erlaubte Tool-Domänen. Rest wird abgeleitet. */
const AGENT_DOMAINS: Record<string, { domain: string; tools: ToolDomain[]; risk: "low" | "medium" | "high"; budget: "klein" | "mittel" | "gross" }> = {
  reber:    { domain: "Sprache (Lexis)", tools: ["lernen", "wissen"], risk: "low", budget: "mittel" },
  teacher:  { domain: "Lernen", tools: ["lernen", "wissen"], risk: "low", budget: "mittel" },
  mint:     { domain: "Finanzen", tools: ["finanzen"], risk: "medium", budget: "mittel" },
  echo:     { domain: "Wissen (Brain)", tools: ["wissen", "dokumente"], risk: "low", budget: "gross" },
  orion:    { domain: "Recherche", tools: ["web", "wissen"], risk: "medium", budget: "gross" },
  forge:    { domain: "Entwicklung", tools: ["code"], risk: "high", budget: "gross" },
  developer:{ domain: "Entwicklung", tools: ["code", "wissen"], risk: "high", budget: "gross" },
  cto:      { domain: "Architektur", tools: ["code", "wissen"], risk: "high", budget: "gross" },
  pulse:    { domain: "Gesundheit", tools: ["lernen"], risk: "low", budget: "klein" },
  nova:     { domain: "Assistent", tools: ["wissen", "kalender", "lernen"], risk: "low", budget: "mittel" },
  ceo:      { domain: "Koordination", tools: ["wissen", "kalender", "finanzen"], risk: "medium", budget: "gross" },
};

/** Fallback für Agenten ohne Spezial-Manifest: nur Wissen (lesen), niedriges Risiko. */
const FALLBACK = { domain: "Allgemein", tools: ["wissen"] as ToolDomain[], risk: "low" as const, budget: "mittel" as const };

/** Manifest für eine Agent-ID bauen (rein ableitend, deterministisch). */
export function manifestFuer(agentId: string): RedCapabilityManifest {
  const basis = AGENT_DOMAINS[agentId] ?? FALLBACK;
  const tools: RedTool[] = TOOLS.filter((t) => basis.tools.includes(t.domain));
  const allowedScopes = [...new Set(tools.flatMap((t) => t.scopes))].filter((s) => !PRIVATE_SCOPES.includes(s));
  return {
    id: agentId,
    domain: basis.domain,
    capabilities: [...new Set(tools.map((t) => t.name))],
    allowedTools: tools.map((t) => t.id),
    allowedDataScopes: allowedScopes,
    blockedDataScopes: [...PRIVATE_SCOPES],
    riskLevel: basis.risk,
    trustTier: "watch",
    contextBudget: basis.budget,
    supportedEvents: [],
  };
}

/** Darf dieser Agent dieses Tool nutzen? (Manifest-Ebene, ohne Trust-Ledger.) */
export function darfToolNutzen(agentId: string, toolId: string): boolean {
  const m = manifestFuer(agentId);
  if (!m.allowedTools.includes(toolId)) return false;
  const tool = TOOL_BY_ID[toolId];
  if (!tool) return false;
  // Harte Grenze: kein privater Scope, egal was die Domäne sagt.
  return !tool.scopes.some((s) => m.blockedDataScopes.includes(s));
}

/* Debug-Handle für DevTools/Verifikation. */
declare global { interface Window { __redManifest?: { fuer: (agentId: string) => RedCapabilityManifest; darf: typeof darfToolNutzen } } }
if (typeof window !== "undefined") window.__redManifest = { fuer: manifestFuer, darf: darfToolNutzen };
