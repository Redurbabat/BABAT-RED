import type { DB, LoopAufgabe } from "../../../../database/schema";
import { kiConfig, kiErreichbar } from "../../agenten/services/OllamaService";
import { leseOps, werteOpsAus, BUDGET_TIERS } from "../../ops/services/OpsService";

/* ============================================================
 * 🔀 RED Loop OS — Model Router (TEAM LOOP, Block 3 Teil 2).
 * Entscheidet PRO Aufgabe: lokal (Ollama) oder Cloud. Regel-basiert,
 * manuell übersteuerbar (modellWahl). Kein neuer KI-Pfad: der Router
 * liefert nur eine db-SICHT mit umgeschaltetem kiProvider — der Aufruf
 * selbst läuft weiter über den EINEN Choke-Point kiChat (Retry + Ops-Trace).
 * Regeln:
 * - Budget erschöpft → STOPP statt heimlich weiter zahlen.
 * - privat/leicht → lokal; Private Aufgaben gehen NIE in die Cloud.
 * - lokal nicht erreichbar → Cloud-Fallback (sichtbar als ☁️).
 * ============================================================ */

export const BUDGET_STOPP = "BUDGET:";

export interface RouterEntscheid {
  provider: "ollama" | "openai" | "anthropic";
  label: string; // sichtbar im Trace, z. B. "💻 ollama/llama3.2" oder "☁️ openai/…"
  grund: string;
  dbView: DB; // Sicht für den kiChat-Aufruf (Provider umgeschaltet, Store unberührt)
}

/** Signale, bei denen die Aufgabe das Gerät nicht verlassen darf. */
const PRIVAT_MUSTER = /(privat|persönlich|gesundheit|tagebuch|finanz|geld|lohn|arzt|diagnose)/i;

/* Erreichbarkeits-Cache — nicht jeden Zyklus 4-s-Timeouts riskieren.
 * Positiv 60 s, negativ nur 10 s (Review-Fix W7): wer Ollama gerade
 * gestartet/repariert hat, soll nicht eine Minute lang fälschlich
 * „nicht erreichbar" sehen (bei privaten Aufgaben = harter Stopp). */
let lokalCache: { wert: boolean; zeit: number } | null = null;
async function lokalErreichbar(db: DB): Promise<boolean> {
  const ttl = lokalCache?.wert ? 60_000 : 10_000;
  if (lokalCache && Date.now() - lokalCache.zeit < ttl) return lokalCache.wert;
  const wert = await kiErreichbar(mitProvider(db, "ollama")).catch(() => false);
  lokalCache = { wert, zeit: Date.now() };
  return wert;
}
/** Nur für Tests: Cache leeren. */
export function _routerCacheLeeren(): void { lokalCache = null; }

function mitProvider(db: DB, provider: "ollama" | "openai" | "anthropic"): DB {
  return { ...db, redOs: { ...db.redOs, kiProvider: provider } } as DB;
}

function cloudProvider(db: DB): "openai" | "anthropic" | null {
  const r = db.redOs;
  if (r?.kiProvider === "anthropic" && r.anthropicKey) return "anthropic";
  if (r?.openaiKey && r.openaiUrl) return "openai";
  if (r?.anthropicKey) return "anthropic";
  return null;
}

function label(db: DB, provider: "ollama" | "openai" | "anthropic", fallback = false): string {
  const c = kiConfig(mitProvider(db, provider));
  return provider === "ollama" ? `💻 ollama/${c.model}` : `☁️${fallback ? " (Fallback)" : ""} ${provider}/${c.model || "?"}`;
}

/** Schwer = mehrteilig/lang; leicht = kurz und klar. Bewusst simple Heuristik. */
export function istSchwereAufgabe(ziel: string): boolean {
  return (ziel || "").length > 140 || /\bund\b.*\bund\b|analysier|entwickle|entwirf|vergleiche/i.test(ziel || "");
}

export async function routeFuerAufgabe(db: DB, a: LoopAufgabe): Promise<RouterEntscheid> {
  // 0) Monats-Budget (RED Ops Tier) — harter Stopp, nie heimlich weiter zahlen.
  const ops = leseOps(db);
  // Guard: ein unbekanntes/fehlendes Tier (partieller ops-State) würde sonst mit
  // TypeError abstürzen (BUDGET_TIERS[undefined].monat) — Fallback auf hobby.
  const tier = BUDGET_TIERS[ops.tier] ? ops.tier : "hobby";
  const budget = BUDGET_TIERS[tier].monat;
  if (werteOpsAus(db).monatKosten >= budget) {
    throw new Error(`${BUDGET_STOPP} Monats-Budget erschöpft ($${budget}, Tier ${tier}) — Loop stoppt statt weiter zu zahlen.`);
  }
  const privat = PRIVAT_MUSTER.test(a.ziel);
  const cloud = cloudProvider(db);

  // 1) Manuelle Übersteuerung gewinnt immer.
  if (a.modellWahl === "lokal") {
    if (!(await lokalErreichbar(db))) throw new Error("Lokale KI (Ollama) nicht erreichbar — manuell auf lokal gestellt, kein Cloud-Ausweichen.");
    return { provider: "ollama", label: label(db, "ollama"), grund: "manuell: lokal", dbView: mitProvider(db, "ollama") };
  }
  if (a.modellWahl === "cloud") {
    if (privat) throw new Error("Private Aufgabe — geht nicht in die Cloud (Privat-Regel schlägt Handwahl).");
    if (!cloud) throw new Error("Kein Cloud-Anbieter konfiguriert (RED AI → KI-Anbieter).");
    return { provider: cloud, label: label(db, cloud), grund: "manuell: Cloud", dbView: mitProvider(db, cloud) };
  }

  // 2) Privat → NUR lokal (harte Regel, kein Fallback in die Cloud).
  if (privat) {
    if (!(await lokalErreichbar(db))) throw new Error("Private Aufgabe, lokale KI nicht erreichbar — Stopp (Privates geht nie in die Cloud).");
    return { provider: "ollama", label: label(db, "ollama"), grund: "privat → lokal", dbView: mitProvider(db, "ollama") };
  }

  // 3) Schwer → Cloud (falls konfiguriert), sonst lokal.
  if (istSchwereAufgabe(a.ziel) && cloud) {
    return { provider: cloud, label: label(db, cloud), grund: "schwere Aufgabe → Cloud", dbView: mitProvider(db, cloud) };
  }

  // 4) Leicht → lokal; nicht erreichbar → sichtbarer Cloud-Fallback.
  if (await lokalErreichbar(db)) {
    return { provider: "ollama", label: label(db, "ollama"), grund: "leichte Aufgabe → lokal", dbView: mitProvider(db, "ollama") };
  }
  if (cloud) {
    return { provider: cloud, label: label(db, cloud, true), grund: "lokal nicht erreichbar → Cloud-Fallback ☁️", dbView: mitProvider(db, cloud) };
  }
  throw new Error("Keine KI erreichbar (weder Ollama lokal noch ein Cloud-Anbieter konfiguriert).");
}
