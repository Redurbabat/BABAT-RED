import type { DB } from "../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "./SidecarService";
import { dbStore } from "../../../../database/store";

/* ============================================================
 * 🌐 Browser-Use-Adapter → RED Web-Agent. „Mach das für mich im Web".
 * RED ruft NUR den vom Nutzer selbst gehosteten Browser-Use-Worker (Sidecar).
 * Erwarteter Worker-Vertrag (der Nutzer baut ihn laut Report als Worker-Service):
 *   POST /run  { task, allowInternet, maxSteps, domains? }
 *          →   { result, steps?, artifacts?, screenshots? }
 * RED übergibt Task + Policy, Worker liefert Artefakte zurück (Report-Muster).
 * ============================================================ */

export interface WebPolicy { allowInternet: boolean; maxSteps: number; domains?: string[] }
export interface WebResult { result: string; steps?: string[]; artifacts?: string[]; screenshots?: string[] }

export async function webAufgabe(db: DB, task: string, policy: WebPolicy): Promise<WebResult> {
  const cfg = sidecarConfig(db, "browseruse");
  const start = Date.now();
  let ok = true;
  try {
    const res = await sidecarFetch(cfg, "/run", {
      method: "POST",
      json: { task, allowInternet: policy.allowInternet, maxSteps: policy.maxSteps, domains: policy.domains },
      timeoutMs: 120000,
    });
    const data = (await res.json()) as Record<string, unknown>;
    return {
      result: String(data.result ?? data.output ?? data.final_result ?? ""),
      steps: Array.isArray(data.steps) ? (data.steps as unknown[]).map(String) : undefined,
      artifacts: Array.isArray(data.artifacts) ? (data.artifacts as unknown[]).map(String) : undefined,
      screenshots: Array.isArray(data.screenshots) ? (data.screenshots as unknown[]).map(String) : undefined,
    };
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("browseruse", Date.now() - start, ok, "run"));
  }
}
