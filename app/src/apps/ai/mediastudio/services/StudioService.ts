import type { DB, MediaStudioState, StudioJob, StudioPrompt } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { dbStore } from "../../../../database/store";
import { aktiveEngine, type MedienAuftrag } from "./MediaEngine";
import { speichereStudioBild, loescheStudioBilder } from "./studioMedia";

/* ============================================================
 * 🎬 StudioService — State + Job-Queue des RED Media Studios (Team Comfy).
 * Jobs werden bei der Engine eingereiht und hier per Polling (1,5 s)
 * verfolgt; Live-Fortschritt kommt zusätzlich best-effort über WS.
 * Fertige Bilder wandern als Blob nach IndexedDB, in redOs.mediaStudio
 * stehen NUR Metadaten (localStorage-Budget!). Muster: leseX = Kopie
 * fürs Lesen, xState(ros(db)) = in-place für Mutatoren.
 * ============================================================ */

const JOB_CAP = 100;
const WORKFLOW_CAP = 20;
const POLL_MS = 1500;

export function studioState(db: DB): MediaStudioState {
  const r = ros(db);
  if (!r.mediaStudio) r.mediaStudio = { jobs: [], prompts: [] };
  if (!Array.isArray(r.mediaStudio.jobs)) r.mediaStudio.jobs = [];
  if (!Array.isArray(r.mediaStudio.prompts)) r.mediaStudio.prompts = [];
  return r.mediaStudio;
}
export function leseStudio(db: DB): MediaStudioState {
  const r = leseRedOs(db);
  return { jobs: r.mediaStudio?.jobs ?? [], prompts: r.mediaStudio?.prompts ?? [], eigeneWorkflows: r.mediaStudio?.eigeneWorkflows, defaults: r.mediaStudio?.defaults };
}

/* ---------- Mutatoren ---------- */

export function setzeStudioDefaults(patch: NonNullable<MediaStudioState["defaults"]>) {
  return (db: DB) => {
    const s = studioState(db);
    s.defaults = { ...s.defaults, ...patch };
  };
}

export function addStudioPrompt(p: Omit<StudioPrompt, "id">) {
  return (db: DB) => {
    studioState(db).prompts.unshift({ ...p, id: `sp_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` });
  };
}
export function updateStudioPrompt(id: string, patch: Partial<StudioPrompt>) {
  return (db: DB) => {
    const p = studioState(db).prompts.find((x) => x.id === id);
    if (p) Object.assign(p, patch);
  };
}
export function loescheStudioPrompt(id: string) {
  return (db: DB) => {
    const s = studioState(db);
    s.prompts = s.prompts.filter((x) => x.id !== id);
  };
}

export function addEigenerWorkflow(name: string, json: string) {
  return (db: DB) => {
    const s = studioState(db);
    if (!s.eigeneWorkflows) s.eigeneWorkflows = [];
    s.eigeneWorkflows.unshift({ id: `wf_${Date.now().toString(36)}`, name: name.slice(0, 60), json });
    if (s.eigeneWorkflows.length > WORKFLOW_CAP) s.eigeneWorkflows.length = WORKFLOW_CAP;
  };
}
export function loescheEigenenWorkflow(id: string) {
  return (db: DB) => {
    const s = studioState(db);
    s.eigeneWorkflows = (s.eigeneWorkflows ?? []).filter((w) => w.id !== id);
  };
}

/** Import prüfen: muss ein API-Format-Graph {id:{class_type,inputs}} sein. */
export function istApiWorkflow(json: string): boolean {
  try {
    const g = JSON.parse(json) as Record<string, { class_type?: unknown; inputs?: unknown }>;
    const nodes = Object.values(g);
    return nodes.length > 0 && nodes.every((n) => n && typeof n === "object" && typeof n.class_type === "string" && !!n.inputs);
  } catch {
    return false;
  }
}

function addJob(job: StudioJob) {
  return (db: DB) => {
    const s = studioState(db);
    s.jobs.unshift(job);
    if (s.jobs.length > JOB_CAP) {
      const raus = s.jobs.splice(JOB_CAP);
      const keys = raus.flatMap((j) => j.bilder ?? []);
      if (keys.length) void loescheStudioBilder(keys);
    }
  };
}
export function updateJob(id: string, patch: Partial<StudioJob>) {
  return (db: DB) => {
    const j = studioState(db).jobs.find((x) => x.id === id);
    if (j) Object.assign(j, patch);
  };
}
export function loescheJob(id: string) {
  return (db: DB) => {
    const s = studioState(db);
    const j = s.jobs.find((x) => x.id === id);
    if (j?.bilder?.length) void loescheStudioBilder(j.bilder);
    s.jobs = s.jobs.filter((x) => x.id !== id);
  };
}

/* ---------- Job-Runner ---------- */

const aktiveWatcher = new Map<string, { timer: ReturnType<typeof setInterval>; wsWeg?: () => void }>();

function stoppeWatcher(jobId: string) {
  const w = aktiveWatcher.get(jobId);
  if (w) {
    clearInterval(w.timer);
    w.wsWeg?.();
    aktiveWatcher.delete(jobId);
  }
}

/** Poll-Schleife für einen eingereihten Job — schreibt Status/Bilder in die DB. */
export function verfolgeJob(jobId: string) {
  if (aktiveWatcher.has(jobId)) return;
  const engine = aktiveEngine();
  const start = Date.now();
  const wsWeg = engine.beobachte?.(dbStore.getSnapshot(), jobId, (pct) => {
    dbStore.update(updateJob(jobId, { status: "laeuft", fortschritt: pct }));
  });
  const timer = setInterval(() => {
    void (async () => {
      const db = dbStore.getSnapshot();
      try {
        const st = await engine.status(db, jobId);
        if (!st.fertig) {
          if (st.position === 0) dbStore.update(updateJob(jobId, { status: "laeuft" }));
          return;
        }
        stoppeWatcher(jobId);
        if (st.fehler || !st.bilder.length) {
          dbStore.update(updateJob(jobId, { status: "fehler", fehler: st.fehler || "Kein Bild in der Ausgabe.", dauerMs: Date.now() - start }));
          return;
        }
        const keys: string[] = [];
        for (let i = 0; i < st.bilder.length; i++) {
          const blob = await engine.bild(db, st.bilder[i]);
          const key = `${jobId}/${i}`;
          await speichereStudioBild(key, blob);
          keys.push(key);
        }
        dbStore.update(updateJob(jobId, { status: "fertig", fortschritt: 100, bilder: keys, dauerMs: Date.now() - start }));
      } catch (e) {
        // Engine kurz weg? Watcher läuft weiter; harte Abbrüche macht der Nutzer.
        if (e instanceof Error && /ausgeschaltet|nicht verbunden/.test(e.message)) {
          stoppeWatcher(jobId);
          dbStore.update(updateJob(jobId, { status: "fehler", fehler: e.message }));
        }
      }
    })();
  }, POLL_MS);
  aktiveWatcher.set(jobId, { timer, wsWeg });
}

/** Auftrag einreihen: Engine-Start + Job-Metadaten + Watcher. Wirft bei Ablehnung. */
export async function starteGenerierung(auftrag: MedienAuftrag, meta?: { preset?: string; eigeneId?: string }): Promise<string> {
  const engine = aktiveEngine();
  const jobId = await engine.starte(dbStore.getSnapshot(), auftrag);
  dbStore.update(addJob({
    id: jobId,
    zeit: new Date().toISOString(),
    status: "wartet",
    engine: engine.id,
    workflow: meta?.eigeneId ? `eigene:${meta.eigeneId}` : auftrag.workflow,
    preset: meta?.preset,
    prompt: auftrag.prompt,
    negativ: auftrag.negativ,
    seed: auftrag.seed,
    steps: auftrag.steps,
    cfg: auftrag.cfg,
    breite: auftrag.breite,
    hoehe: auftrag.hoehe,
    modell: auftrag.modell,
    lora: auftrag.lora,
    loraStaerke: auftrag.loraStaerke,
    sampler: auftrag.sampler,
    scheduler: auftrag.scheduler,
    denoise: auftrag.denoise,
  }));
  verfolgeJob(jobId);
  return jobId;
}

/** Job abbrechen (Queue-Delete + Interrupt) und als abgebrochen markieren. */
export async function brichJobAb(jobId: string): Promise<void> {
  stoppeWatcher(jobId);
  await aktiveEngine().abbrechen(dbStore.getSnapshot(), jobId).catch(() => undefined);
  dbStore.update(updateJob(jobId, { status: "abgebrochen" }));
}

/** Nach App-Neustart: offene Jobs weiterverfolgen (History der Engine hat die Wahrheit). */
export function setzeVerfolgungFort(db: DB) {
  for (const j of leseStudio(db).jobs) {
    if (j.status === "wartet" || j.status === "laeuft") verfolgeJob(j.id);
  }
}

export function zufallsSeed(): number {
  return Math.floor(Math.random() * 2 ** 48);
}
