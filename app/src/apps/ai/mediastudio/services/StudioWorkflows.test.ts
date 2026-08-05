import { describe, it, expect } from "vitest";
import { bauGraph, bauTxt2Img, bauUpscale, bauControlNet, expandiereWildcards } from "../data/comfyWorkflows";
import { istApiWorkflow, jobZuAuftrag, toggleFavorit, istFavorit, loescheJob, studioState, baueConfigExport, importiereConfig } from "./StudioService";
import { presetPrompt, STIL_PRESETS, stilPreset } from "../data/stilPresets";
import type { MedienAuftrag } from "./MediaEngine";
import type { DB, StudioJob } from "../../../../database/schema";
import { liesPngText, liesPngWorkflow } from "./pngMeta";

/* 🎬 Team Comfy — deterministische Kerne: Graph-Builder (API-Format),
 * Workflow-Import-Prüfung, Preset-Platzhalter. */

const BASIS: MedienAuftrag = {
  workflow: "txt2img", prompt: "a red vintage car in the rain", negativ: "blurry",
  seed: 42, steps: 28, cfg: 6, breite: 1024, hoehe: 768, modell: "sd15.safetensors", sampler: "euler",
};

describe("comfyWorkflows", () => {
  it("txt2img: vollständiger, verdrahteter Graph", () => {
    const g = bauTxt2Img(BASIS);
    expect(g["4"].class_type).toBe("CheckpointLoaderSimple");
    expect(g["4"].inputs.ckpt_name).toBe("sd15.safetensors");
    expect(g["6"].inputs.text).toBe(BASIS.prompt);
    expect(g["7"].inputs.text).toBe("blurry");
    expect(g["3"].inputs.seed).toBe(42);
    expect(g["3"].inputs.denoise).toBe(1);
    expect(g["5"].inputs.width).toBe(1024);
    expect(g["9"].class_type).toBe("SaveImage");
  });

  it("LoRA wird zwischen Checkpoint und Sampler/CLIP gekettet", () => {
    const g = bauTxt2Img({ ...BASIS, lora: "style.safetensors", loraStaerke: 0.7 });
    expect(g["20"].class_type).toBe("LoraLoader");
    expect(g["20"].inputs.strength_model).toBe(0.7);
    expect(g["3"].inputs.model).toEqual(["20", 0]);
    expect(g["6"].inputs.clip).toEqual(["20", 1]);
  });

  it("img2img/inpaint/upscale über bauGraph", () => {
    const i2i = bauGraph({ ...BASIS, workflow: "img2img", quellBild: "in.png", denoise: 0.5 });
    expect(i2i["11"].class_type).toBe("VAEEncode");
    expect(i2i["3"].inputs.denoise).toBe(0.5);
    const inp = bauGraph({ ...BASIS, workflow: "inpaint", quellBild: "in.png" });
    expect(inp["11"].class_type).toBe("VAEEncodeForInpaint");
    expect(inp["11"].inputs.mask).toEqual(["10", 1]);
    const up = bauUpscale({ ...BASIS, workflow: "upscale", quellBild: "in.png", modell: "esrgan.pth" });
    expect(up["12"].inputs.model_name).toBe("esrgan.pth");
    expect(up["13"].class_type).toBe("ImageUpscaleWithModel");
  });

  it("controlnet: Canny → ControlNetApplyAdvanced → Sampler", () => {
    const g = bauControlNet({ ...BASIS, workflow: "controlnet", quellBild: "in.png", controlnet: "canny-sdxl.safetensors", controlnetStaerke: 0.7 });
    expect(g["14"].class_type).toBe("Canny");
    expect(g["14"].inputs.image).toEqual(["10", 0]);
    expect(g["15"].inputs.control_net_name).toBe("canny-sdxl.safetensors");
    expect(g["16"].class_type).toBe("ControlNetApplyAdvanced");
    expect(g["16"].inputs.strength).toBe(0.7);
    expect(g["3"].inputs.positive).toEqual(["16", 0]);
    expect(g["3"].inputs.negative).toEqual(["16", 1]);
  });

  it("eigenes JSON wird durchgereicht, nur Seeds neu gewürfelt", () => {
    const eigen = JSON.stringify({ "1": { class_type: "KSampler", inputs: { seed: 1, steps: 5 } }, "2": { class_type: "SaveImage", inputs: { images: ["1", 0] } } });
    const g = bauGraph({ ...BASIS, eigenesJson: eigen, seed: 999 });
    expect(g["1"].inputs.seed).toBe(999);
    expect(g["1"].inputs.steps).toBe(5);
  });
});

describe("expandiereWildcards", () => {
  it("wählt eine Option je Gruppe (deterministisch mit Fake-Zufall)", () => {
    // zufall()=0 → immer erste Option
    expect(expandiereWildcards("ein {rot|grün|blau} Auto", () => 0)).toBe("ein rot Auto");
    expect(expandiereWildcards("{a|b} und {c|d}", () => 0.99)).toBe("b und d");
  });
  it("lässt Nicht-Wildcards ({motiv}) unangetastet", () => {
    expect(expandiereWildcards("photo of {motiv}", () => 0)).toBe("photo of {motiv}");
  });
  it("ohne Wildcards unverändert", () => {
    expect(expandiereWildcards("a red car", () => 0)).toBe("a red car");
  });
});

describe("istApiWorkflow", () => {
  it("akzeptiert nur API-Format-Graphen", () => {
    expect(istApiWorkflow('{"3":{"class_type":"KSampler","inputs":{}}}')).toBe(true);
    expect(istApiWorkflow('{"nodes":[],"links":[]}')).toBe(false); // UI-Format, nicht API
    expect(istApiWorkflow("kein json")).toBe(false);
    expect(istApiWorkflow("{}")).toBe(false);
  });
});

function mkJob(over: Partial<StudioJob> = {}): StudioJob {
  return { id: "job-1", zeit: "2026-07-11T10:00:00Z", status: "fertig", engine: "comfyui", workflow: "txt2img", prompt: "a cat", seed: 7, steps: 20, cfg: 6, breite: 512, hoehe: 512, modell: "m.safetensors", bilder: ["job-1/0"], ...over };
}
function mkDb(state: Partial<import("../../../../database/schema").MediaStudioState> = {}): DB {
  return { redOs: { mediaStudio: { jobs: [], prompts: [], ...state } } } as unknown as DB;
}

describe("jobZuAuftrag", () => {
  it("rekonstruiert Standard-Job", () => {
    const { auftrag, meta } = jobZuAuftrag(mkDb(), mkJob({ preset: "portrait" }));
    expect(auftrag.workflow).toBe("txt2img");
    expect(auftrag.prompt).toBe("a cat");
    expect(auftrag.seed).toBe(7);
    expect(meta.preset).toBe("portrait");
    expect(meta.eigeneId).toBeUndefined();
  });
  it("löst eigenen Workflow aus der Bibliothek auf", () => {
    const db = mkDb({ eigeneWorkflows: [{ id: "w1", name: "X", json: '{"3":{"class_type":"KSampler","inputs":{}}}' }] });
    const { auftrag, meta } = jobZuAuftrag(db, mkJob({ workflow: "eigene:w1" }));
    expect(meta.eigeneId).toBe("w1");
    expect(auftrag.eigenesJson).toContain("KSampler");
  });
  it("wirft, wenn der eigene Workflow fehlt", () => {
    expect(() => jobZuAuftrag(mkDb(), mkJob({ workflow: "eigene:weg" }))).toThrow();
  });
});

describe("Favoriten schützen Blobs vor Eviction", () => {
  it("toggle setzt/entfernt und istFavorit stimmt", () => {
    const db = mkDb();
    toggleFavorit("job-1/0", { prompt: "a cat", seed: 7, zeit: "z", job: "job-1" })(db);
    expect(istFavorit(db, "job-1/0")).toBe(true);
    toggleFavorit("job-1/0", { prompt: "a cat", seed: 7, zeit: "z", job: "job-1" })(db);
    expect(istFavorit(db, "job-1/0")).toBe(false);
  });
  it("loescheJob behält Blob-Key in favoriten (kein Verlust)", () => {
    const db = mkDb({ jobs: [mkJob()] });
    toggleFavorit("job-1/0", { prompt: "a cat", seed: 7, zeit: "z", job: "job-1" })(db);
    loescheJob("job-1")(db);
    expect(studioState(db).jobs.length).toBe(0);
    expect(istFavorit(db, "job-1/0")).toBe(true); // Favorit überlebt Job-Löschung
  });
});

describe("Config Export/Import", () => {
  it("Export → Import mergt duplikatsicher", () => {
    const quelle = mkDb({
      prompts: [{ id: "p1", name: "A", prompt: "castle at night" }],
      eigeneWorkflows: [{ id: "w1", name: "WF", json: '{"3":{"class_type":"KSampler","inputs":{}}}' }],
    });
    const exp = baueConfigExport(quelle);
    expect(exp.typ).toBe("red-media-studio");

    // Ziel hat den Prompt schon → nur der Workflow ist neu
    const ziel = mkDb({ prompts: [{ id: "x", name: "A", prompt: "castle at night" }] });
    const { mutator, neuPrompts, neuWorkflows } = importiereConfig(ziel, JSON.stringify(exp));
    expect(neuPrompts).toBe(0);
    expect(neuWorkflows).toBe(1);
    mutator(ziel);
    expect(studioState(ziel).eigeneWorkflows?.length).toBe(1);
  });
  it("weist Fremd-JSON ab", () => {
    expect(() => importiereConfig(mkDb(), '{"typ":"something-else"}')).toThrow();
    expect(() => importiereConfig(mkDb(), "nope")).toThrow();
  });
});

describe("pngMeta", () => {
  // Minimales PNG: Signatur + tEXt-Chunk (keyword\0text) + IEND. CRC egal (Parser überspringt sie).
  function baueTextChunk(key: string, val: string): number[] {
    const daten = [...key].map((c) => c.charCodeAt(0)).concat(0).concat([...val].map((c) => c.charCodeAt(0)));
    const len = daten.length;
    const typ = [0x74, 0x45, 0x58, 0x74]; // "tEXt"
    return [(len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255, ...typ, ...daten, 0, 0, 0, 0];
  }
  function bauePng(chunks: number[]): Uint8Array {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const iend = [0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0, 0, 0, 0];
    return new Uint8Array([...sig, ...chunks, ...iend]);
  }

  it("liest tEXt-Schlüssel", () => {
    const png = bauePng(baueTextChunk("prompt", '{"3":{"class_type":"KSampler","inputs":{}}}'));
    const t = liesPngText(png);
    expect(t.prompt).toContain("KSampler");
  });
  it("liesPngWorkflow zieht den API-Graphen", () => {
    const png = bauePng([...baueTextChunk("prompt", '{"3":{"class_type":"KSampler","inputs":{}}}'), ...baueTextChunk("workflow", '{"nodes":[]}')]);
    const w = liesPngWorkflow(png);
    expect(w.promptJson).toContain("KSampler");
    expect(w.workflowJson).toContain("nodes");
  });
  it("Nicht-PNG → leer", () => {
    expect(liesPngText(new Uint8Array([1, 2, 3]))).toEqual({});
  });
});

describe("stilPresets", () => {
  it("alle Presets haben {motiv} und plausible Maße", () => {
    for (const p of STIL_PRESETS) {
      expect(p.prompt).toContain("{motiv}");
      expect(p.breite % 8).toBe(0);
      expect(p.hoehe % 8).toBe(0);
    }
  });
  it("presetPrompt ersetzt den Platzhalter", () => {
    const p = stilPreset("portrait")!;
    expect(presetPrompt(p, "meine Katze")).toContain("meine Katze");
    expect(presetPrompt(p, "meine Katze")).not.toContain("{motiv}");
  });
});
