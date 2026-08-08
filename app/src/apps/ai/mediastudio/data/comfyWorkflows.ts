import type { MedienAuftrag } from "../services/MediaEngine";

/* ============================================================
 * 🎬 Workflow-Bibliothek (ComfyUI-API-Format) — Team Comfy.
 * Die Graphen werden hier SELBST gebaut (kein ComfyUI-Code kopiert):
 * das API-Format ist ein öffentliches JSON-Schema {nodeId: {class_type,
 * inputs}}. Jeder Builder ist eine reine Funktion Auftrag → Graph.
 * Video/ControlNet/IP-Adapter brauchen Custom-Nodes bzw. Video-Modelle
 * beim Nutzer → über „eigene Workflows" (JSON-Import) sofort nutzbar,
 * fest verdrahtete Builder folgen, sobald ein Standard feststeht (ehrlich
 * dokumentiert in docs/RED_STUDIO_COMFYUI.md).
 * ============================================================ */

export type ComfyGraph = Record<string, { class_type: string; inputs: Record<string, unknown> }>;

export interface WorkflowInfo {
  id: string;
  name: string;
  emoji: string;
  hinweis: string;
  /** braucht ein Quellbild (img2img/upscale/inpaint)? */
  brauchtBild?: boolean;
}

export const WORKFLOWS: WorkflowInfo[] = [
  { id: "txt2img", name: "Text → Bild", emoji: "✍️", hinweis: "Klassische Generierung aus einem Prompt." },
  { id: "img2img", name: "Bild → Bild", emoji: "🖼", hinweis: "Ein Quellbild wird per Prompt umgestaltet (Denoise = Stärke).", brauchtBild: true },
  { id: "upscale", name: "Upscaling", emoji: "🔍", hinweis: "Quellbild mit einem Upscale-Modell vergrößern (kein Sampling).", brauchtBild: true },
  { id: "inpaint", name: "Inpainting", emoji: "🩹", hinweis: "Maskierten Bereich neu generieren (Maske im ComfyUI-Upload-Bild, z. B. per Alpha).", brauchtBild: true },
  { id: "controlnet", name: "ControlNet (Canny)", emoji: "🕹", hinweis: "Komposition eines Quellbilds per Canny-Kanten steuern (native Nodes, braucht ein ControlNet-Modell).", brauchtBild: true },
];

/** Prompt-Wildcards `{rot|grün|blau}` → EINE zufällige Option je Aufruf.
 * `{motiv}`-Platzhalter (ohne `|`) bleibt unangetastet. Wird pro Job
 * ausgewertet, damit Variationen echt variieren. */
export function expandiereWildcards(text: string, zufall: () => number = Math.random): string {
  return text.replace(/\{([^{}]*\|[^{}]*)\}/g, (_ganz, grp: string) => {
    const opt = grp.split("|").map((s) => s.trim()).filter(Boolean);
    return opt.length ? opt[Math.floor(zufall() * opt.length)] : "";
  });
}

export function workflowInfo(id: string): WorkflowInfo | undefined {
  return WORKFLOWS.find((w) => w.id === id);
}

/* ---------- gemeinsame Bausteine ---------- */

/** Checkpoint + optionale LoRA-Kette. Liefert die Referenzen für model/clip/vae. */
function modellKette(g: ComfyGraph, a: MedienAuftrag): { model: [string, number]; clip: [string, number]; vae: [string, number] } {
  g["4"] = { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: a.modell || "" } };
  let model: [string, number] = ["4", 0];
  let clip: [string, number] = ["4", 1];
  if (a.lora) {
    g["20"] = {
      class_type: "LoraLoader",
      inputs: { lora_name: a.lora, strength_model: a.loraStaerke ?? 0.8, strength_clip: a.loraStaerke ?? 0.8, model, clip },
    };
    model = ["20", 0];
    clip = ["20", 1];
  }
  return { model, clip, vae: ["4", 2] };
}

function prompts(g: ComfyGraph, a: MedienAuftrag, clip: [string, number]) {
  g["6"] = { class_type: "CLIPTextEncode", inputs: { text: a.prompt, clip } };
  g["7"] = { class_type: "CLIPTextEncode", inputs: { text: a.negativ || "", clip } };
}

function sampler(g: ComfyGraph, a: MedienAuftrag, model: [string, number], latent: [string, number], denoise: number) {
  g["3"] = {
    class_type: "KSampler",
    inputs: {
      seed: a.seed, steps: a.steps, cfg: a.cfg,
      sampler_name: a.sampler || "euler", scheduler: a.scheduler || "normal", denoise,
      model, positive: ["6", 0], negative: ["7", 0], latent_image: latent,
    },
  };
}

function ausgabe(g: ComfyGraph, vae: [string, number]) {
  g["8"] = { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae } };
  g["9"] = { class_type: "SaveImage", inputs: { filename_prefix: "RED", images: ["8", 0] } };
}

/* ---------- die Builder ---------- */

export function bauTxt2Img(a: MedienAuftrag): ComfyGraph {
  const g: ComfyGraph = {};
  const { model, clip, vae } = modellKette(g, a);
  prompts(g, a, clip);
  g["5"] = { class_type: "EmptyLatentImage", inputs: { width: a.breite, height: a.hoehe, batch_size: a.batch ?? 1 } };
  sampler(g, a, model, ["5", 0], 1);
  ausgabe(g, vae);
  return g;
}

export function bauImg2Img(a: MedienAuftrag): ComfyGraph {
  const g: ComfyGraph = {};
  const { model, clip, vae } = modellKette(g, a);
  prompts(g, a, clip);
  g["10"] = { class_type: "LoadImage", inputs: { image: a.quellBild || "" } };
  g["11"] = { class_type: "VAEEncode", inputs: { pixels: ["10", 0], vae } };
  sampler(g, a, model, ["11", 0], a.denoise ?? 0.6);
  ausgabe(g, vae);
  return g;
}

export function bauInpaint(a: MedienAuftrag): ComfyGraph {
  const g: ComfyGraph = {};
  const { model, clip, vae } = modellKette(g, a);
  prompts(g, a, clip);
  g["10"] = { class_type: "LoadImage", inputs: { image: a.quellBild || "" } };
  g["11"] = {
    class_type: "VAEEncodeForInpaint",
    inputs: { pixels: ["10", 0], vae, mask: ["10", 1], grow_mask_by: 6 },
  };
  sampler(g, a, model, ["11", 0], a.denoise ?? 1);
  ausgabe(g, vae);
  return g;
}

/** ControlNet über native Nodes (Canny-Kantenerkennung → ControlNetApplyAdvanced).
 * Depth/Pose/Segmentation brauchen Zusatz-Nodes (comfyui_controlnet_aux) → über
 * eigene Workflows (API-JSON-Import). Braucht ein ControlNet-Modell (a.controlnet). */
export function bauControlNet(a: MedienAuftrag): ComfyGraph {
  const g: ComfyGraph = {};
  const { model, clip, vae } = modellKette(g, a);
  prompts(g, a, clip);
  g["10"] = { class_type: "LoadImage", inputs: { image: a.quellBild || "" } };
  g["14"] = { class_type: "Canny", inputs: { image: ["10", 0], low_threshold: 0.4, high_threshold: 0.8 } };
  g["15"] = { class_type: "ControlNetLoader", inputs: { control_net_name: a.controlnet || "" } };
  g["16"] = {
    class_type: "ControlNetApplyAdvanced",
    inputs: {
      positive: ["6", 0], negative: ["7", 0], control_net: ["15", 0], image: ["14", 0],
      strength: a.controlnetStaerke ?? 0.8, start_percent: 0, end_percent: 1,
    },
  };
  g["5"] = { class_type: "EmptyLatentImage", inputs: { width: a.breite, height: a.hoehe, batch_size: a.batch ?? 1 } };
  g["3"] = {
    class_type: "KSampler",
    inputs: {
      seed: a.seed, steps: a.steps, cfg: a.cfg, sampler_name: a.sampler || "euler", scheduler: a.scheduler || "normal", denoise: 1,
      model, positive: ["16", 0], negative: ["16", 1], latent_image: ["5", 0],
    },
  };
  ausgabe(g, vae);
  return g;
}

/** Upscaling ohne Sampling — braucht nur Upscale-Modell + Quellbild.
 * a.modell trägt hier den Namen des Upscale-Modells. */
export function bauUpscale(a: MedienAuftrag): ComfyGraph {
  return {
    "10": { class_type: "LoadImage", inputs: { image: a.quellBild || "" } },
    "12": { class_type: "UpscaleModelLoader", inputs: { model_name: a.modell || "" } },
    "13": { class_type: "ImageUpscaleWithModel", inputs: { upscale_model: ["12", 0], image: ["10", 0] } },
    "9": { class_type: "SaveImage", inputs: { filename_prefix: "RED-up", images: ["13", 0] } },
  };
}

/** Auftrag → Graph. Eigene Workflows (API-JSON) werden 1:1 durchgereicht,
 * nur Seed-Felder werden ersetzt, damit jeder Lauf variiert. */
export function bauGraph(a: MedienAuftrag): ComfyGraph {
  if (a.eigenesJson) {
    const g = JSON.parse(a.eigenesJson) as ComfyGraph;
    for (const node of Object.values(g)) {
      if (node && typeof node === "object" && node.inputs && typeof node.inputs.seed === "number") node.inputs.seed = a.seed;
    }
    return g;
  }
  switch (a.workflow) {
    case "img2img": return bauImg2Img(a);
    case "inpaint": return bauInpaint(a);
    case "upscale": return bauUpscale(a);
    case "controlnet": return bauControlNet(a);
    default: return bauTxt2Img(a);
  }
}
