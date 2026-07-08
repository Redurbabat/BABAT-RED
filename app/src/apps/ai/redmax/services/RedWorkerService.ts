/* ============================================================
 * 🧪 RED Worker — echte Tests/Builds über ein OpenHands-Sidecar
 *
 * Was im Browser NICHT geht (Tests/Builds/Lint/git-CLI wirklich ausführen),
 * kommandiert RED an einen vom Nutzer SELBST gehosteten Worker (OpenHands o. ä.).
 * RED betreibt NICHTS — es dockt nur an. Ohne Worker: ehrlicher „nicht
 * verbunden"-Zustand (kein Fake-Testlauf, kein Fake-Grün).
 *
 * Der genaue HTTP-Vertrag des Workers (POST /jobs + GET /jobs/:id) ist hier
 * gekapselt und im Panel dokumentiert — der Nutzer mappt sein Sidecar darauf.
 * ============================================================ */
import type { DB } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { sidecarConfig, leseSidecars, protokolliereSidecar } from "../../../tools/sidecars/services/SidecarService";
import { sidecarFetch } from "../../../tools/sidecars/services/SidecarService";

export type WorkerTyp = "tests" | "build" | "lint" | "befehl";
export interface WorkerErgebnis {
  status: "done" | "error";
  result: string;
  logs: string[];
}

/** Ist ein OpenHands-Worker konfiguriert (URL gesetzt, nicht deaktiviert)? */
export function workerVerbunden(db: DB): boolean {
  const c = leseSidecars(db).dienste.openhands;
  return !!(c?.url && c.enabled !== false);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Job absenden + auf Ergebnis warten. Unterstützt synchrone Worker (Antwort
 * enthält schon status/result) UND asynchrone (id → Poll GET /jobs/:id). */
export async function starteUndWarte(db: DB, typ: WorkerTyp, befehl?: string): Promise<WorkerErgebnis> {
  const cfg = sidecarConfig(db, "openhands");
  const start = Date.now();
  let ok = true;
  try {
    const res = await sidecarFetch(cfg, "/jobs", { method: "POST", json: { typ, befehl }, timeoutMs: 15000 });
    const data = (await res.json()) as Record<string, unknown>;
    const id = (data.id ?? data.jobId ?? data.job_id) as string | undefined;

    // synchroner Worker: Ergebnis direkt in der Antwort
    if (!id) {
      const status = data.status === "error" ? "error" : "done";
      return { status, result: String(data.result ?? data.output ?? ""), logs: alsLogs(data.logs) };
    }

    // asynchron: pollen (GET zuerst, dann warten)
    for (let i = 0; i < 90; i++) {
      const r = await sidecarFetch(cfg, `/jobs/${id}`, { timeoutMs: 8000 });
      const jd = (await r.json()) as Record<string, unknown>;
      const st = jd.status;
      if (st === "done" || st === "error") {
        return { status: st as "done" | "error", result: String(jd.result ?? jd.output ?? ""), logs: alsLogs(jd.logs) };
      }
      await sleep(2000);
    }
    return { status: "error", result: "Zeitüberschreitung beim Warten auf den Worker.", logs: [] };
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("openhands", Date.now() - start, ok, typ));
  }
}

function alsLogs(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).slice(0, 200);
  if (typeof v === "string") return v.split("\n").slice(0, 200);
  return [];
}
