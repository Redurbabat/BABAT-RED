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

/** Web-Agent-Läufe dürfen lange dauern (echte Browser-Automation) — aber nicht ewig. */
const RUN_TIMEOUT_MS = 120000;

/** Sidecar-Antworten sind Nutzer-gehostet = nicht vertrauenswürdig geformt: nur echte
 * Strings übernehmen — sonst landet "[object Object]" kommentarlos in der UI/Notiz. */
function alsStringListe(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const nurStrings = v.filter((x): x is string => typeof x === "string" && x.trim() !== "");
  return nurStrings.length ? nurStrings : undefined;
}

export async function webAufgabe(db: DB, task: string, policy: WebPolicy): Promise<WebResult> {
  const cfg = sidecarConfig(db, "browseruse");
  const start = Date.now();
  let ok = true;
  try {
    const res = await sidecarFetch(cfg, "/run", {
      method: "POST",
      json: { task, allowInternet: policy.allowInternet, maxSteps: policy.maxSteps, domains: policy.domains },
      timeoutMs: RUN_TIMEOUT_MS,
    });
    const data = (await res.json()) as Record<string, unknown>;
    const roh = data.result ?? data.output ?? data.final_result;
    return {
      result: typeof roh === "string" ? roh : roh == null ? "" : JSON.stringify(roh).slice(0, 2000),
      steps: alsStringListe(data.steps),
      artifacts: alsStringListe(data.artifacts),
      screenshots: alsStringListe(data.screenshots),
    };
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("browseruse", Date.now() - start, ok, "run"));
  }
}
