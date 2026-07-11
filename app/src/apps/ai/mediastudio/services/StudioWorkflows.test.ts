import { describe, it, expect } from "vitest";
import { bauGraph, bauTxt2Img, bauUpscale } from "../data/comfyWorkflows";
import { istApiWorkflow } from "./StudioService";
import { presetPrompt, STIL_PRESETS, stilPreset } from "../data/stilPresets";
import type { MedienAuftrag } from "./MediaEngine";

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

  it("eigenes JSON wird durchgereicht, nur Seeds neu gewürfelt", () => {
    const eigen = JSON.stringify({ "1": { class_type: "KSampler", inputs: { seed: 1, steps: 5 } }, "2": { class_type: "SaveImage", inputs: { images: ["1", 0] } } });
    const g = bauGraph({ ...BASIS, eigenesJson: eigen, seed: 999 });
    expect(g["1"].inputs.seed).toBe(999);
    expect(g["1"].inputs.steps).toBe(5);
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
