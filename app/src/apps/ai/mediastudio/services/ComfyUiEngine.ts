import type { DB } from "../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "../../../tools/sidecars/services/SidecarService";
import { dbStore } from "../../../../database/store";
import { bauGraph } from "../data/comfyWorkflows";
import type { MediaEngine, MedienAuftrag, EngineJobStatus, EngineBildRef, EngineModelle, EngineSystem } from "./MediaEngine";

/* ============================================================
 * 🎬 ComfyUiEngine — erste MediaEngine (Team Comfy). Spricht NUR die
 * offizielle ComfyUI-HTTP/WS-API des vom Nutzer gehosteten Sidecars
 * (Katalog-Id "comfyui", Standard http://127.0.0.1:8188):
 *   POST /prompt · GET /history/<id> · GET /queue · POST /interrupt
 *   GET /view · GET /object_info/<Node> · GET /system_stats
 *   POST /upload/image · GET /embeddings · WS /ws (Live-Fortschritt)
 * Kein ComfyUI-Code im Repo (GPL-3.0) — nur API-Aufrufe.
 * ============================================================ */

const ID = "comfyui";
/** Stabile Client-Id je Browser-Session — ordnet WS-Nachrichten unseren Jobs zu. */
const CLIENT_ID = `red-${Math.random().toString(36).slice(2, 10)}`;

async function api(db: DB, pfad: string, init?: Parameters<typeof sidecarFetch>[2]): Promise<Response> {
  const cfg = sidecarConfig(db, ID);
  const start = Date.now();
  let ok = true;
  try {
    return await sidecarFetch(cfg, pfad, init);
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar(ID, Date.now() - start, ok, pfad.split("?")[0]));
  }
}

/** Auswahl-Liste eines Loader-Nodes aus /object_info/<Node> ziehen. */
async function nodeListe(db: DB, node: string, feld: string): Promise<string[]> {
  try {
    const res = await api(db, `/object_info/${node}`);
    const data = (await res.json()) as Record<string, { input?: { required?: Record<string, unknown[]> } }>;
    const roh = data[node]?.input?.required?.[feld]?.[0];
    return Array.isArray(roh) ? roh.map(String) : [];
  } catch {
    return [];
  }
}

export const comfyUiEngine: MediaEngine = {
  id: ID,
  name: "ComfyUI",

  async bereit(db) {
    const cfg = sidecarConfig(db, ID);
    if (!cfg.url || cfg.enabled === false) return false;
    try {
      const res = await sidecarFetch(cfg, "/system_stats", { timeoutMs: 4000 });
      return res.ok;
    } catch {
      return false;
    }
  },

  async modelle(db) {
    const [checkpoints, loras, vaes, upscaler, controlnets, samplerListe, schedulerListe, embeddings] = await Promise.all([
      nodeListe(db, "CheckpointLoaderSimple", "ckpt_name"),
      nodeListe(db, "LoraLoader", "lora_name"),
      nodeListe(db, "VAELoader", "vae_name"),
      nodeListe(db, "UpscaleModelLoader", "model_name"),
      nodeListe(db, "ControlNetLoader", "control_net_name"),
      nodeListe(db, "KSampler", "sampler_name"),
      nodeListe(db, "KSampler", "scheduler"),
      api(db, "/embeddings").then((r) => r.json()).then((j) => (Array.isArray(j) ? j.map(String) : [])).catch(() => [] as string[]),
    ]);
    return { checkpoints, loras, vaes, upscaler, controlnets, sampler: samplerListe, scheduler: schedulerListe, embeddings } as EngineModelle;
  },

  async system(db) {
    const stats = (await (await api(db, "/system_stats")).json()) as {
      system?: { os?: string; comfyui_version?: string; python_version?: string; ram_total?: number; ram_free?: number };
      devices?: { name?: string; type?: string; vram_total?: number; vram_free?: number }[];
    };
    let laeuft = 0, wartet = 0;
    try {
      const q = (await (await api(db, "/queue")).json()) as { queue_running?: unknown[]; queue_pending?: unknown[] };
      laeuft = q.queue_running?.length ?? 0;
      wartet = q.queue_pending?.length ?? 0;
    } catch { /* Queue optional — Stats bleiben nutzbar */ }
    return {
      version: stats.system?.comfyui_version,
      os: stats.system?.os,
      python: stats.system?.python_version,
      ramTotal: stats.system?.ram_total,
      ramFrei: stats.system?.ram_free,
      geraete: (stats.devices ?? []).map((d) => ({ name: d.name ?? "?", typ: d.type ?? "?", vramTotal: d.vram_total, vramFrei: d.vram_free })),
      queueLaeuft: laeuft,
      queueWartet: wartet,
    } as EngineSystem;
  },

  async starte(db, auftrag: MedienAuftrag) {
    const graph = bauGraph(auftrag);
    const res = await api(db, "/prompt", { method: "POST", json: { prompt: graph, client_id: CLIENT_ID }, timeoutMs: 20000 });
    const data = (await res.json()) as { prompt_id?: string; node_errors?: Record<string, unknown>; error?: { message?: string } };
    if (!data.prompt_id) {
      const grund = data.error?.message || (data.node_errors ? Object.keys(data.node_errors).join(", ") : "unbekannt");
      throw new Error(`ComfyUI hat den Workflow abgelehnt: ${grund}`);
    }
    return data.prompt_id;
  },

  async status(db, jobId): Promise<EngineJobStatus> {
    const hist = (await (await api(db, `/history/${jobId}`)).json()) as Record<string, {
      status?: { completed?: boolean; status_str?: string; messages?: unknown[] };
      outputs?: Record<string, { images?: { filename: string; subfolder: string; type: string }[] }>;
    }>;
    const eintrag = hist[jobId];
    if (eintrag) {
      const bilder: EngineBildRef[] = [];
      for (const out of Object.values(eintrag.outputs ?? {})) {
        for (const b of out.images ?? []) bilder.push({ filename: b.filename, subfolder: b.subfolder, typ: b.type });
      }
      const fehlgeschlagen = eintrag.status?.status_str === "error";
      return { fertig: true, bilder, fehler: fehlgeschlagen ? "Die Engine meldet einen Ausführungsfehler (Details im ComfyUI-Log)." : undefined };
    }
    // Noch nicht in der History → Position aus der Queue bestimmen.
    let position: number | undefined;
    try {
      const q = (await (await api(db, "/queue")).json()) as { queue_running?: unknown[][]; queue_pending?: unknown[][] };
      const inArbeit = (q.queue_running ?? []).some((e) => e?.[1] === jobId);
      if (inArbeit) position = 0;
      else {
        const idx = (q.queue_pending ?? []).findIndex((e) => e?.[1] === jobId);
        if (idx >= 0) position = idx + 1;
      }
    } catch { /* Position ist nur Anzeige */ }
    return { fertig: false, bilder: [], position };
  },

  async abbrechen(db, jobId) {
    // Wartende Jobs aus der Queue löschen, laufende unterbrechen.
    await api(db, "/queue", { method: "POST", json: { delete: [jobId] } }).catch(() => undefined);
    await api(db, "/interrupt", { method: "POST" }).catch(() => undefined);
  },

  async bild(db, ref) {
    const p = `/view?filename=${encodeURIComponent(ref.filename)}&subfolder=${encodeURIComponent(ref.subfolder)}&type=${encodeURIComponent(ref.typ || "output")}`;
    return (await api(db, p, { timeoutMs: 30000 })).blob();
  },

  async ladeBildHoch(db, datei) {
    const form = new FormData();
    form.append("image", datei, datei.name);
    const res = await api(db, "/upload/image", { method: "POST", body: form, timeoutMs: 30000 });
    const data = (await res.json()) as { name?: string; subfolder?: string };
    if (!data.name) throw new Error("Upload fehlgeschlagen — ComfyUI gab keinen Dateinamen zurück.");
    return data.subfolder ? `${data.subfolder}/${data.name}` : data.name;
  },

  async gibSpeicherFrei(db) {
    // Offizieller /free-Endpunkt: Modelle entladen + VRAM freigeben.
    await api(db, "/free", { method: "POST", json: { unload_models: true, free_memory: true } });
  },

  beobachte(db, jobId, onFortschritt) {
    // Live-Fortschritt über die offizielle WS-API — best effort: wenn der
    // Socket nicht zustande kommt, bleibt das Polling die Wahrheit.
    const cfg = sidecarConfig(db, ID);
    if (!cfg.url) return undefined;
    try {
      const ws = new WebSocket(`${cfg.url.replace(/^http/, "ws").replace(/\/$/, "")}/ws?clientId=${CLIENT_ID}`);
      let aktiverJob = "";
      ws.onmessage = (ev) => {
        if (typeof ev.data !== "string") return;
        try {
          const m = JSON.parse(ev.data) as { type?: string; data?: { prompt_id?: string; value?: number; max?: number } };
          if (m.type === "executing" && m.data?.prompt_id) aktiverJob = m.data.prompt_id;
          if (m.type === "progress" && aktiverJob === jobId && m.data?.max) {
            onFortschritt(Math.round(((m.data.value ?? 0) / m.data.max) * 100));
          }
        } catch { /* fremde Nachricht — ignorieren */ }
      };
      return () => { try { ws.close(); } catch { /* schon zu */ } };
    } catch {
      return undefined;
    }
  },
};
