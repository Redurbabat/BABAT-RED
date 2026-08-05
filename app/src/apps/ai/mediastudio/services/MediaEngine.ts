import type { DB } from "../../../../database/schema";

/* ============================================================
 * 🎬 RED Media Studio — MediaEngine-Abstraktion (Team Comfy).
 * RED wird bewusst KEINE „ComfyUI-App": das UI spricht nur dieses
 * Interface; welche Engine dahinter arbeitet (ComfyUI heute, Forge/
 * A1111/InvokeAI später), ist austauschbar. Jede Engine läuft als
 * Sidecar beim Nutzer — RED betreibt nichts, dockt nur an
 * (Muster SidecarService, offizielle APIs, kein Fremdcode im Repo).
 * ============================================================ */

/** Auftrag an die Engine — bewusst engine-neutral gehalten. */
export interface MedienAuftrag {
  workflow: string;          // Template-Id (txt2img/img2img/upscale/inpaint) oder "eigene:<id>"
  prompt: string;
  negativ?: string;
  seed: number;
  steps: number;
  cfg: number;
  breite: number;
  hoehe: number;
  modell?: string;
  lora?: string;
  loraStaerke?: number;
  sampler?: string;
  scheduler?: string;
  denoise?: number;
  /** Quellbild (img2img/upscale/inpaint/controlnet) — bereits zur Engine hochgeladen (Dateiname). */
  quellBild?: string;
  /** ControlNet-Modellname (nur workflow "controlnet"). */
  controlnet?: string;
  controlnetStaerke?: number;
  /** Roh-JSON eines eigenen Workflows (API-Format) — Engine-spezifisch. */
  eigenesJson?: string;
  batch?: number;
}

/** Status eines laufenden/abgeschlossenen Jobs bei der Engine. */
export interface EngineJobStatus {
  fertig: boolean;
  fehler?: string;
  /** 0–100, wenn die Engine Fortschritt meldet. */
  fortschritt?: number;
  /** Position in der Warteschlange (0 = läuft). */
  position?: number;
  /** Referenzen auf fertige Bilder (engine-intern, via bild() abholbar). */
  bilder: EngineBildRef[];
}

export interface EngineBildRef {
  filename: string;
  subfolder: string;
  typ: string;
}

/** Verfügbare Bausteine der Engine (Model Manager liest das). */
export interface EngineModelle {
  checkpoints: string[];
  loras: string[];
  vaes: string[];
  upscaler: string[];
  controlnets: string[];
  sampler: string[];
  scheduler: string[];
  embeddings: string[];
}

/** System-/GPU-Status (GPU-Manager liest das). */
export interface EngineSystem {
  version?: string;
  os?: string;
  python?: string;
  ramTotal?: number;
  ramFrei?: number;
  geraete: { name: string; typ: string; vramTotal?: number; vramFrei?: number }[];
  queueLaeuft: number;
  queueWartet: number;
}

/** DER Vertrag. Eine Engine = eine Implementierung dieses Interfaces. */
export interface MediaEngine {
  id: string;
  name: string;
  /** Erreichbar + konfiguriert? */
  bereit(db: DB): Promise<boolean>;
  modelle(db: DB): Promise<EngineModelle>;
  system(db: DB): Promise<EngineSystem>;
  /** Auftrag einreihen → engine-eigene Job-Id. */
  starte(db: DB, auftrag: MedienAuftrag): Promise<string>;
  status(db: DB, jobId: string): Promise<EngineJobStatus>;
  abbrechen(db: DB, jobId: string): Promise<void>;
  /** Fertiges Bild als Blob abholen. */
  bild(db: DB, ref: EngineBildRef): Promise<Blob>;
  /** Quellbild zur Engine hochladen (img2img/inpaint) → Dateiname. */
  ladeBildHoch(db: DB, datei: File): Promise<string>;
  /** Optional: Live-Fortschritt (z. B. WebSocket). Rückgabe = Aufräum-Funktion.
   * Best effort — das Polling in StudioService bleibt die Wahrheit. */
  beobachte?(db: DB, jobId: string, onFortschritt: (pct: number) => void): (() => void) | undefined;
  /** Optional: VRAM/Modelle freigeben (GPU-Manager). */
  gibSpeicherFrei?(db: DB): Promise<void>;
}

/* Registry — heute nur ComfyUI; weitere Engines hier ergänzen,
 * das UI bleibt unverändert. */
import { comfyUiEngine } from "./ComfyUiEngine";

export const ENGINES: MediaEngine[] = [comfyUiEngine];

export function aktiveEngine(): MediaEngine {
  return ENGINES[0];
}
