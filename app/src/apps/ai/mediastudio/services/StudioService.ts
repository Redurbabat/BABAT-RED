import type { DB, MediaStudioState, StudioJob, StudioPrompt, StudioFavorit } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { dbStore } from "../../../../database/store";
import { aktiveEngine, type MedienAuftrag } from "./MediaEngine";
import { speichereStudioBild, loescheStudioBilder, studioBildAlsFile } from "./studioMedia";
import { expandiereWildcards } from "../data/comfyWorkflows";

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
  return { jobs: r.mediaStudio?.jobs ?? [], prompts: r.mediaStudio?.prompts ?? [], eigeneWorkflows: r.mediaStudio?.eigeneWorkflows, favoriten: r.mediaStudio?.favoriten, defaults: r.mediaStudio?.defaults };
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

/** Bild-Keys, die von der Löschung verschont bleiben, weil sie favorisiert sind. */
function geschuetzt(s: MediaStudioState): Set<string> {
  return new Set((s.favoriten ?? []).map((f) => f.key));
}

function addJob(job: StudioJob) {
  return (db: DB) => {
    const s = studioState(db);
    s.jobs.unshift(job);
    if (s.jobs.length > JOB_CAP) {
      const raus = s.jobs.splice(JOB_CAP);
      const schutz = geschuetzt(s);
      const keys = raus.flatMap((j) => j.bilder ?? []).filter((k) => !schutz.has(k));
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
    const schutz = geschuetzt(s);
    const keys = (j?.bilder ?? []).filter((k) => !schutz.has(k));
    if (keys.length) void loescheStudioBilder(keys);
    s.jobs = s.jobs.filter((x) => x.id !== id);
  };
}

/* ---------- ⭐ Bild-Favoriten ---------- */

export function istFavorit(db: DB, key: string): boolean {
  return (leseStudio(db).favoriten ?? []).some((f) => f.key === key);
}

/** Favorit umschalten. Beim Setzen werden Metadaten aus dem Job kopiert,
 * damit die Galerie den Favoriten auch nach Job-Löschung zeigen kann. */
export function toggleFavorit(key: string, info: Omit<StudioFavorit, "key">) {
  return (db: DB) => {
    const s = studioState(db);
    if (!s.favoriten) s.favoriten = [];
    const idx = s.favoriten.findIndex((f) => f.key === key);
    if (idx >= 0) s.favoriten.splice(idx, 1);
    else s.favoriten.unshift({ key, ...info });
  };
}

/** Favorit endgültig entfernen (inkl. Blob, wenn kein Job ihn mehr hält). */
export function loescheFavorit(key: string) {
  return (db: DB) => {
    const s = studioState(db);
    s.favoriten = (s.favoriten ?? []).filter((f) => f.key !== key);
    const nochGenutzt = s.jobs.some((j) => (j.bilder ?? []).includes(key));
    if (!nochGenutzt) void loescheStudioBilder([key]);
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

/** Auftrag einreihen: Engine-Start + Job-Metadaten + Watcher. Wirft bei Ablehnung.
 * Prompt-Wildcards `{a|b}` werden HIER pro Job ausgewertet (so variieren
 * Variationen wirklich) — der gespeicherte Job zeigt den echten Prompt. */
export async function starteGenerierung(roh: MedienAuftrag, meta?: { preset?: string; eigeneId?: string }): Promise<string> {
  const engine = aktiveEngine();
  const auftrag: MedienAuftrag = { ...roh, prompt: expandiereWildcards(roh.prompt), negativ: roh.negativ ? expandiereWildcards(roh.negativ) : roh.negativ };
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

/** Job-Metadaten → Auftrag rekonstruieren (für Retry/Variation). Eigene
 * Workflows ziehen ihr JSON aus der Bibliothek; fehlt es, wirft die Funktion. */
export function jobZuAuftrag(db: DB, job: StudioJob): { auftrag: MedienAuftrag; meta: { preset?: string; eigeneId?: string } } {
  const eigeneId = job.workflow.startsWith("eigene:") ? job.workflow.slice("eigene:".length) : undefined;
  let eigenesJson: string | undefined;
  if (eigeneId) {
    const wf = (leseStudio(db).eigeneWorkflows ?? []).find((w) => w.id === eigeneId);
    if (!wf) throw new Error("Der eigene Workflow dieses Jobs existiert nicht mehr.");
    eigenesJson = wf.json;
  }
  return {
    auftrag: {
      workflow: eigeneId ? "txt2img" : job.workflow,
      prompt: job.prompt, negativ: job.negativ, seed: job.seed,
      steps: job.steps, cfg: job.cfg, breite: job.breite, hoehe: job.hoehe,
      modell: job.modell, lora: job.lora, loraStaerke: job.loraStaerke,
      sampler: job.sampler, scheduler: job.scheduler, denoise: job.denoise,
      eigenesJson,
    },
    meta: { preset: job.preset, eigeneId },
  };
}

/** Fehlgeschlagenen/abgebrochenen Job neu einreihen (frischer Seed). */
export async function wiederholeJob(db: DB, job: StudioJob): Promise<string> {
  const { auftrag, meta } = jobZuAuftrag(db, job);
  return starteGenerierung({ ...auftrag, seed: zufallsSeed() }, meta);
}

/** N Variationen desselben Auftrags mit unterschiedlichen Seeds einreihen. */
export async function starteVariationen(auftrag: MedienAuftrag, anzahl: number, meta?: { preset?: string; eigeneId?: string }): Promise<string[]> {
  const ids: string[] = [];
  const n = Math.min(8, Math.max(1, anzahl));
  for (let i = 0; i < n; i++) {
    ids.push(await starteGenerierung({ ...auftrag, seed: zufallsSeed() }, meta));
  }
  return ids;
}

/** Job abbrechen (Queue-Delete + Interrupt) und als abgebrochen markieren. */
export async function brichJobAb(jobId: string): Promise<void> {
  stoppeWatcher(jobId);
  await aktiveEngine().abbrechen(dbStore.getSnapshot(), jobId).catch(() => undefined);
  dbStore.update(updateJob(jobId, { status: "abgebrochen" }));
}

/** Alle offenen Jobs (wartet/läuft) abbrechen. Gibt die Anzahl zurück. */
export async function brichAlleAb(db: DB): Promise<number> {
  const offen = leseStudio(db).jobs.filter((j) => j.status === "wartet" || j.status === "laeuft");
  for (const j of offen) await brichJobAb(j.id);
  return offen.length;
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

/* ---------- 🔁 Iteration: ein erzeugtes Bild weiterverarbeiten ---------- */

/** Ein gespeichertes Bild erneut zur Engine laden und einreihen (img2img/upscale). */
async function ausBildEinreihen(db: DB, key: string, auftrag: Omit<MedienAuftrag, "quellBild" | "seed">): Promise<string> {
  const datei = await studioBildAlsFile(key);
  if (!datei) throw new Error("Bild nicht mehr im Speicher.");
  const quellBild = await aktiveEngine().ladeBildHoch(db, datei);
  return starteGenerierung({ ...auftrag, seed: zufallsSeed(), quellBild });
}

/** 🔍 Ein erzeugtes Bild mit dem ersten verfügbaren Upscale-Modell vergrößern. */
export async function upscaleAusBild(db: DB, key: string): Promise<string> {
  const modelle = await aktiveEngine().modelle(db);
  if (!modelle.upscaler.length) throw new Error("Kein Upscale-Modell in ComfyUI (models/upscale_models).");
  return ausBildEinreihen(db, key, { workflow: "upscale", prompt: "upscale", steps: 0, cfg: 0, breite: 0, hoehe: 0, modell: modelle.upscaler[0] });
}

/** 🎨 Ein erzeugtes Bild als img2img-Ausgangsbild weiterentwickeln (mit Prompt). */
export async function variiereAusBild(db: DB, key: string, prompt: string): Promise<string> {
  const modelle = await aktiveEngine().modelle(db);
  const d = leseStudio(db).defaults ?? {};
  return ausBildEinreihen(db, key, {
    workflow: "img2img", prompt: prompt || "high quality, detailed",
    steps: d.steps ?? 24, cfg: d.cfg ?? 6, breite: d.breite ?? 1024, hoehe: d.hoehe ?? 1024,
    modell: d.modell ?? modelle.checkpoints[0], sampler: d.sampler ?? "euler", denoise: 0.55,
  });
}

/* ---------- Config-Portabilität (Prompts + eigene Workflows) ---------- */

export interface StudioConfigExport {
  typ: "red-media-studio";
  version: 1;
  prompts: StudioPrompt[];
  eigeneWorkflows: NonNullable<MediaStudioState["eigeneWorkflows"]>;
}

export function baueConfigExport(db: DB): StudioConfigExport {
  const s = leseStudio(db);
  return { typ: "red-media-studio", version: 1, prompts: s.prompts, eigeneWorkflows: s.eigeneWorkflows ?? [] };
}

/** Import: Prompts + Workflows MERGEN (duplikatsicher über Name+Inhalt).
 * Gibt die Zahl neu übernommener Einträge zurück. Wirft bei falschem Format. */
export function importiereConfig(db: DB, roh: string): { mutator: (db: DB) => void; neuPrompts: number; neuWorkflows: number } {
  let data: StudioConfigExport;
  try {
    data = JSON.parse(roh) as StudioConfigExport;
  } catch {
    throw new Error("Kein gültiges JSON.");
  }
  if (data?.typ !== "red-media-studio" || !Array.isArray(data.prompts)) {
    throw new Error("Keine RED-Media-Studio-Konfiguration.");
  }
  const jetzt = leseStudio(db);
  const promptKeys = new Set(jetzt.prompts.map((p) => `${p.name} ${p.prompt}`));
  const wfKeys = new Set((jetzt.eigeneWorkflows ?? []).map((w) => w.json));
  const neuePrompts = data.prompts.filter((p) => p.prompt && !promptKeys.has(`${p.name} ${p.prompt}`));
  const neueWorkflows = (Array.isArray(data.eigeneWorkflows) ? data.eigeneWorkflows : [])
    .filter((w) => w.json && !wfKeys.has(w.json) && istApiWorkflow(w.json));

  const mutator = (dbi: DB) => {
    const s = studioState(dbi);
    if (!s.eigeneWorkflows) s.eigeneWorkflows = [];
    neuePrompts.forEach((p, i) => s.prompts.unshift({ ...p, id: `sp_imp_${Date.now().toString(36)}_${i}` }));
    neueWorkflows.forEach((w, i) => s.eigeneWorkflows!.unshift({ id: `wf_imp_${Date.now().toString(36)}_${i}`, name: (w.name || "Workflow").slice(0, 60), json: w.json }));
    if (s.eigeneWorkflows.length > WORKFLOW_CAP) s.eigeneWorkflows.length = WORKFLOW_CAP;
  };
  return { mutator, neuPrompts: neuePrompts.length, neuWorkflows: neueWorkflows.length };
}
