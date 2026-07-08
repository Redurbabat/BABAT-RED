import type { DB } from "../../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "../../services/SidecarService";
import { dbStore } from "../../../../../database/store";
import { entschaerfe } from "../../../../ai/kernel/security/UntrustedContent";

/* ============================================================
 * 🧭 Odysseus-Sidecar-Adapter (Odysseus-Idee #8, clean-room TS).
 * Odysseus ist AGPL und Python — es wird NICHT kopiert. RED dockt nur
 * an einen vom Nutzer SELBST gehosteten Odysseus-Dienst an, über den
 * bestehenden Sidecar-Vertrag (sidecarFetch: Token, Timeout, Kill-Switch,
 * Audit-Log). NUR diese Endpunkte — KEINE Shell/Datei-API:
 *   GET  /health · GET /capabilities
 *   POST /research/jobs · GET /research/jobs/:id · POST /research/jobs/:id/cancel
 *   POST /models/recommend · POST /memory/search
 * Externe Rückgaben (Research/Memory) werden als untrusted behandelt.
 * ============================================================ */

const SID = "odysseus";

export interface ResearchJob {
  id: string;
  status: "queued" | "running" | "done" | "cancelled" | "error";
  frage: string;
  bericht?: string;
  quellen?: { titel: string; url: string }[];
}

export interface ModellEmpfehlung {
  model: string;
  bewertung: string;      // z. B. "✓ sehr gut lokal"
  hinweis?: string;
}

export interface MemoryTreffer {
  text: string;
  score: number;
  quelle?: string;
}

function log(ms: number, ok: boolean, note: string) {
  dbStore.update(protokolliereSidecar(SID, ms, ok, note));
}

/** Ist der Odysseus-Sidecar konfiguriert & an? (synchron) */
export function odysseusVerbunden(db: DB): boolean {
  const c = sidecarConfig(db, SID);
  return !!c.url && c.enabled !== false;
}

/** Deep-Research-Job starten (läuft im Sidecar, nicht im Browser). */
export async function starteResearch(db: DB, frage: string): Promise<ResearchJob> {
  const start = Date.now();
  try {
    const res = await sidecarFetch(sidecarConfig(db, SID), "/research/jobs", { method: "POST", json: { query: frage }, timeoutMs: 20000 });
    const j = (await res.json()) as ResearchJob;
    log(Date.now() - start, true, "research start");
    return j;
  } catch (e) {
    log(Date.now() - start, false, "research start");
    throw e;
  }
}

/** Status/Ergebnis eines Research-Jobs abholen (Bericht wird entschärft). */
export async function holeResearch(db: DB, jobId: string): Promise<ResearchJob> {
  const start = Date.now();
  const res = await sidecarFetch(sidecarConfig(db, SID), `/research/jobs/${encodeURIComponent(jobId)}`, { timeoutMs: 15000 });
  const j = (await res.json()) as ResearchJob;
  log(Date.now() - start, true, "research poll");
  if (j.bericht) j.bericht = entschaerfe(j.bericht).text; // externe Daten säubern
  return j;
}

/** Research-Job abbrechen. */
export async function brichResearchAb(db: DB, jobId: string): Promise<void> {
  const start = Date.now();
  await sidecarFetch(sidecarConfig(db, SID), `/research/jobs/${encodeURIComponent(jobId)}/cancel`, { method: "POST", timeoutMs: 8000 });
  log(Date.now() - start, true, "research cancel");
}

/** Modell-Empfehlung für die Hardware (Odysseus-Model-Cookbook, im Sidecar). */
export async function empfehleModelle(db: DB, kontext?: string): Promise<ModellEmpfehlung[]> {
  const start = Date.now();
  const res = await sidecarFetch(sidecarConfig(db, SID), "/models/recommend", { method: "POST", json: { context: kontext || "" }, timeoutMs: 12000 });
  const j = (await res.json()) as { empfehlungen?: ModellEmpfehlung[] };
  log(Date.now() - start, true, "models recommend");
  return j.empfehlungen ?? [];
}

/** Vektor-Suche im Sidecar-Memory (nur nicht-private Daten schicken!). */
export async function sucheMemory(db: DB, query: string): Promise<MemoryTreffer[]> {
  const start = Date.now();
  const res = await sidecarFetch(sidecarConfig(db, SID), "/memory/search", { method: "POST", json: { query }, timeoutMs: 12000 });
  const j = (await res.json()) as { treffer?: MemoryTreffer[] };
  log(Date.now() - start, true, "memory search");
  return (j.treffer ?? []).map((t) => ({ ...t, text: entschaerfe(t.text).text }));
}
