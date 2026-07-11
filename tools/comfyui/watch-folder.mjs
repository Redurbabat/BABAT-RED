#!/usr/bin/env node
/* ============================================================
 * 📁 RED ComfyUI-Ordnerwächter (Team Comfy) — Automation.
 * Überwacht einen Eingangsordner; für jedes NEUE Bild:
 *   1) hochladen zu ComfyUI (/upload/image)
 *   2) den Dateinamen in ALLE LoadImage-Nodes eines API-Workflows setzen
 *   3) Job starten (POST /prompt)
 *   4) Datei nach <ordner>/verarbeitet/ verschieben
 * Der EINZIGE Ort, an dem Ordner-Watching möglich ist (Browser kann das
 * nicht) — daher ein ehrliches Node-Helferskript, kein vorgetäuschtes
 * Browser-Feature. Muster: supervisor.mjs.
 *
 *   node tools/comfyui/watch-folder.mjs <eingang> <workflow-api.json> [--comfy URL]
 *   node tools/comfyui/watch-folder.mjs --selftest   # nur die reine Logik prüfen
 *
 * Den Workflow in ComfyUI als „Save (API Format)" exportieren; er muss
 * mindestens einen LoadImage-Node enthalten (z. B. Upscale- oder
 * img2img-Graph). Doku: docs/RED_STUDIO_COMFYUI.md
 * ============================================================ */
import { readdir, readFile, rename, mkdir, stat } from "node:fs/promises";
import { join, basename, extname } from "node:path";

/** Setzt den Bild-Dateinamen in ALLE LoadImage-Nodes eines API-Graphen.
 * Reine Funktion (selftest-bar). Gibt die Zahl gesetzter Nodes zurück. */
export function setzeQuellbild(graph, dateiname) {
  let n = 0;
  for (const node of Object.values(graph)) {
    if (node && typeof node === "object" && node.class_type === "LoadImage" && node.inputs) {
      node.inputs.image = dateiname;
      n++;
    }
  }
  return n;
}

const BILD = new Set([".png", ".jpg", ".jpeg", ".webp", ".bmp"]);

function log(t) {
  console.log(`[RED ${new Date().toLocaleTimeString("de-CH")}] ${t}`);
}

async function selftest() {
  const graph = { "10": { class_type: "LoadImage", inputs: { image: "" } }, "3": { class_type: "KSampler", inputs: { seed: 1 } }, "11": { class_type: "LoadImage", inputs: { image: "" } } };
  const n = setzeQuellbild(graph, "foto.png");
  const ok = n === 2 && graph["10"].inputs.image === "foto.png" && graph["11"].inputs.image === "foto.png" && graph["3"].inputs.seed === 1;
  console.log(ok ? "✅ selftest ok (2 LoadImage-Nodes gesetzt, Rest unberührt)" : "❌ selftest fehlgeschlagen");
  process.exit(ok ? 0 : 1);
}

async function upload(comfy, pfad) {
  const buf = await readFile(pfad);
  const form = new FormData();
  form.append("image", new Blob([buf]), basename(pfad));
  const res = await fetch(`${comfy}/upload/image`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Upload fehlgeschlagen (${res.status})`);
  const data = await res.json();
  return data.subfolder ? `${data.subfolder}/${data.name}` : data.name;
}

async function starte(comfy, graph) {
  const res = await fetch(`${comfy}/prompt`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: graph }) });
  if (!res.ok) throw new Error(`/prompt abgelehnt (${res.status})`);
  const data = await res.json();
  return data.prompt_id;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--selftest")) return selftest();
  const eingang = args[0];
  const workflowPfad = args[1];
  const comfy = (args.includes("--comfy") ? args[args.indexOf("--comfy") + 1] : "http://127.0.0.1:8188").replace(/\/$/, "");
  if (!eingang || !workflowPfad) {
    console.error("Nutzung: node tools/comfyui/watch-folder.mjs <eingang> <workflow-api.json> [--comfy URL]");
    process.exit(2);
  }
  const vorlage = JSON.parse(await readFile(workflowPfad, "utf-8"));
  if (setzeQuellbild(structuredClone(vorlage), "test") === 0) {
    console.error("❌ Der Workflow enthält keinen LoadImage-Node — nichts, wo das Bild eingesetzt würde.");
    process.exit(2);
  }
  const fertig = join(eingang, "verarbeitet");
  await mkdir(fertig, { recursive: true });
  const gesehen = new Set();
  log(`Überwache ${eingang} → ComfyUI ${comfy}. Ctrl+C zum Beenden.`);

  const runde = async () => {
    let dateien;
    try { dateien = await readdir(eingang); } catch { return; }
    for (const name of dateien) {
      if (gesehen.has(name) || !BILD.has(extname(name).toLowerCase())) continue;
      const pfad = join(eingang, name);
      try {
        if (!(await stat(pfad)).isFile()) continue;
      } catch { continue; }
      gesehen.add(name);
      try {
        const hoch = await upload(comfy, pfad);
        const graph = structuredClone(vorlage);
        setzeQuellbild(graph, hoch);
        const id = await starte(comfy, graph);
        await rename(pfad, join(fertig, name)).catch(() => undefined);
        log(`✅ ${name} → Job ${id}`);
      } catch (e) {
        gesehen.delete(name); // beim nächsten Durchlauf erneut versuchen
        log(`⚠️ ${name}: ${e instanceof Error ? e.message : e}`);
      }
    }
  };

  await runde();
  setInterval(runde, 4000);
}

main().catch((e) => { console.error(e); process.exit(1); });
