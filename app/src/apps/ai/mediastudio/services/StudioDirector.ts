import type { DB } from "../../../../database/schema";
import { ollamaEinzelAnfrage } from "../../agenten/services/OllamaService";
import { STIL_PRESETS } from "../data/stilPresets";
import { WORKFLOWS } from "../data/comfyWorkflows";

/* ============================================================
 * 🧠 AI Director (Team Comfy) — Claude/aktive RED-KI entscheidet aus einem
 * freien Ziel („Poster für mein Konzert, dunkel, kinoreif") automatisch
 * Workflow, Preset, Prompt, Negativ, Auflösung, Steps und CFG.
 * Läuft über den EINEN kiChat-Choke-Point (Ops-Trace greift automatisch);
 * JSON-Extraktion mit Codezaun-Strip + einem Reparatur-Aufruf
 * (Muster RedMaxService.ziehPlan). Rein beratend: der Nutzer sieht den
 * Vorschlag im Formular und startet selbst.
 * ============================================================ */

export interface DirectorVorschlag {
  workflow: string;
  preset?: string;
  prompt: string;
  negativ: string;
  breite: number;
  hoehe: number;
  steps: number;
  cfg: number;
  modell?: string;
  begruendung?: string;
}

function systemPrompt(checkpoints: string[]): string {
  return [
    "Du bist der AI Director eines KI-Medienstudios (Stable-Diffusion-Familie über ComfyUI).",
    `Verfügbare Workflows: ${WORKFLOWS.map((w) => w.id).join(", ")}.`,
    `Verfügbare Stil-Presets: ${STIL_PRESETS.map((p) => p.id).join(", ")}.`,
    checkpoints.length ? `Verfügbare Modelle (checkpoints): ${checkpoints.slice(0, 30).join(", ")}.` : "Modelle unbekannt — Feld modell weglassen.",
    "Antworte NUR mit einem JSON-Objekt, ohne Text davor/danach:",
    '{"workflow":"txt2img","preset":"poster","prompt":"englischer SD-Prompt","negativ":"...","breite":832,"hoehe":1216,"steps":30,"cfg":6.5,"modell":"optional","begruendung":"1 Satz deutsch"}',
    "Regeln: prompt auf Englisch, konkret und dicht (Motiv, Stil, Licht, Kamera). breite/hoehe aus {512,768,832,1024,1216,1280,1344}, zum Format des Ziels passend. steps 20–40, cfg 4–8.",
  ].join("\n");
}

function ziehJson(text: string): DirectorVorschlag | null {
  const ohneZaun = text.replace(/```(?:json)?/gi, "").trim();
  const start = ohneZaun.indexOf("{");
  const ende = ohneZaun.lastIndexOf("}");
  if (start < 0 || ende <= start) return null;
  try {
    const roh = JSON.parse(ohneZaun.slice(start, ende + 1)) as Record<string, unknown>;
    if (typeof roh.prompt !== "string" || !roh.prompt.trim()) return null;
    const zahl = (v: unknown, std: number) => (typeof v === "number" && isFinite(v) ? v : std);
    const wf = WORKFLOWS.some((w) => w.id === roh.workflow) ? String(roh.workflow) : "txt2img";
    return {
      workflow: wf,
      preset: STIL_PRESETS.some((p) => p.id === roh.preset) ? String(roh.preset) : undefined,
      prompt: roh.prompt.trim(),
      negativ: typeof roh.negativ === "string" ? roh.negativ : "",
      breite: Math.min(2048, Math.max(256, Math.round(zahl(roh.breite, 1024)))),
      hoehe: Math.min(2048, Math.max(256, Math.round(zahl(roh.hoehe, 1024)))),
      steps: Math.min(60, Math.max(10, Math.round(zahl(roh.steps, 28)))),
      cfg: Math.min(12, Math.max(1, zahl(roh.cfg, 6))),
      modell: typeof roh.modell === "string" && roh.modell ? roh.modell : undefined,
      begruendung: typeof roh.begruendung === "string" ? roh.begruendung : undefined,
    };
  } catch {
    return null;
  }
}

/** Groben Prompt zu einem dichten englischen SD-Prompt ausbauen (über kiChat).
 * Gibt bei Fehlern eine verständliche Meldung. Rein additiv — der Nutzer sieht
 * das Ergebnis im Feld und kann es überschreiben. */
export async function verbesserePrompt(db: DB, roh: string): Promise<string> {
  const sys = [
    "Du verbesserst Prompts für Stable-Diffusion-Bildgeneratoren.",
    "Nimm die (evtl. deutsche, grobe) Eingabe und gib EINEN dichten, englischen Prompt zurück:",
    "konkretes Motiv, Stil, Licht, Kamera/Objektiv, Stimmung, Qualitätsbegriffe.",
    "Antworte NUR mit dem Prompt-Text — keine Anführungszeichen, keine Erklärung, keine Zeilenumbrüche.",
  ].join("\n");
  const antwort = await ollamaEinzelAnfrage(db, sys, roh);
  const sauber = antwort.replace(/```/g, "").replace(/^["'\s]+|["'\s]+$/g, "").split("\n")[0].trim();
  if (!sauber) throw new Error("Die KI hat keinen Prompt geliefert — bitte nochmal versuchen.");
  return sauber;
}

/** Ziel → Vorschlag. Wirft mit verständlicher Meldung, wenn keine KI erreichbar ist. */
export async function direktorVorschlag(db: DB, ziel: string, checkpoints: string[]): Promise<DirectorVorschlag> {
  const sys = systemPrompt(checkpoints);
  const antwort = await ollamaEinzelAnfrage(db, sys, ziel);
  let v = ziehJson(antwort);
  if (!v) {
    const reparatur = await ollamaEinzelAnfrage(db, sys, `Deine letzte Antwort war kein gültiges JSON:\n${antwort.slice(0, 1200)}\n\nGib jetzt NUR das korrigierte JSON-Objekt aus.`);
    v = ziehJson(reparatur);
  }
  if (!v) throw new Error("Der AI Director hat kein verwertbares JSON geliefert — bitte nochmal versuchen oder manuell einstellen.");
  if (v.modell && checkpoints.length && !checkpoints.includes(v.modell)) v.modell = undefined;
  return v;
}
