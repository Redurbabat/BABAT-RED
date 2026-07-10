/* ============================================================
 * 🖐 RED Gesten (Teil B, Welle 1) — Freihand-Steuerung OHNE neue Dependency:
 * 👏 Doppel-Klatschen = Play/Pause · 🎵 Pfeifen = Musik an · 📳 Schütteln =
 * Zufalls-Klang (mobil). Audio-Gesten laufen über den Mikro-only-Analyser der
 * SoundEngine — der Stream bleibt zu 100 % LOKAL (nie aufgenommen/gesendet).
 *
 * ⚠️ Ehrlich: Kamera-HANDgesten (B1/B2, Wischen/Zeigen) brauchen MediaPipe
 * (~6–10 MB Modell) = Dependency-Entscheid des Nutzers — hier bewusst NICHT
 * eingebaut. B40: bei Akku < 15 % schalten sich die Gesten selbst ab.
 * Singleton außerhalb React (Muster SoundEngine). Debug: window.__redGesten.
 * ============================================================ */
import { KlatschDetektor, PfeifDetektor, SchuettelDetektor, type Empfindlichkeit } from "./GestenDetektoren";
import {
  KLANGWELTEN, mikrofonAn, mikrofonAus, mikroAnalyser, soundStatus, spiele, pausiere, weiter,
  subscribe as soundSubscribe, type KlangId,
} from "./SoundEngine";

export interface GestenStatus {
  an: boolean;
  klatsch: boolean;
  pfeifen: boolean;
  schuetteln: boolean;
  empfindlichkeit: Empfindlichkeit;
  zuletzt: { art: string; zeit: number } | null; // B24: Live-Feedback
  hinweis: string | null; // z. B. Akku-Abschaltung (B40)
}

const SPEICHER_KEY = "redOs.gesten"; // geräte-lokale Einstellung (Muster graphStil)

function lade(): Pick<GestenStatus, "klatsch" | "pfeifen" | "schuetteln" | "empfindlichkeit"> {
  try {
    const roh = JSON.parse(localStorage.getItem(SPEICHER_KEY) ?? "{}");
    return {
      klatsch: roh.klatsch !== false,
      pfeifen: roh.pfeifen !== false,
      schuetteln: roh.schuetteln !== false,
      empfindlichkeit: ([1, 2, 3].includes(roh.empfindlichkeit) ? roh.empfindlichkeit : 2) as Empfindlichkeit,
    };
  } catch {
    return { klatsch: true, pfeifen: true, schuetteln: true, empfindlichkeit: 2 };
  }
}

let status: GestenStatus = { an: false, zuletzt: null, hinweis: null, ...lade() };
const listeners = new Set<(s: GestenStatus) => void>();
let loop: ReturnType<typeof setInterval> | null = null;
let letzterKlang: KlangId = "regen";
const klatschD = new KlatschDetektor(status.empfindlichkeit);
const pfeifD = new PfeifDetektor(status.empfindlichkeit);
const schuettelD = new SchuettelDetektor(status.empfindlichkeit);

// letzten Klang merken (fürs Pfeifen-Starten), ohne DB-Zugriff
soundSubscribe((s) => { if (s.klang) letzterKlang = s.klang; });

function melde() {
  const snap = { ...status };
  listeners.forEach((l) => l(snap));
}
export function gestenSubscribe(l: (s: GestenStatus) => void): () => void {
  listeners.add(l);
  l({ ...status });
  return () => listeners.delete(l);
}
export function gestenStatus(): GestenStatus {
  return { ...status };
}

function speichere() {
  try {
    localStorage.setItem(SPEICHER_KEY, JSON.stringify({
      klatsch: status.klatsch, pfeifen: status.pfeifen, schuetteln: status.schuetteln, empfindlichkeit: status.empfindlichkeit,
    }));
  } catch { /* voll — egal */ }
}

/* ===== Aktionen (bewusst simpel + vorhersehbar) ===== */
function fuehreAus(art: "klatsch2" | "pfeifen" | "schuetteln") {
  const s = soundStatus();
  if (art === "klatsch2") {
    if (s.spielt) pausiere();
    else if (s.klang) weiter();
    else spiele(letzterKlang);
  } else if (art === "pfeifen") {
    if (!s.spielt) { if (s.klang) weiter(); else spiele(letzterKlang); }
  } else {
    // Zufalls-Klang (ein anderer als der aktuelle)
    const kandidaten = KLANGWELTEN.filter((k) => k.id !== s.klang);
    spiele(kandidaten[Math.floor(Math.random() * kandidaten.length)].id);
  }
  status = { ...status, zuletzt: { art, zeit: Date.now() } };
  melde();
}

/* ===== Sensor-Anbindung ===== */
function onMotion(e: DeviceMotionEvent) {
  if (!status.schuetteln) return;
  const a = e.acceleration;
  if (!a) return;
  const betrag = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2);
  if (schuettelD.schritt(betrag, Date.now())) fuehreAus("schuetteln");
}

async function bitteBewegungsErlaubnis(): Promise<void> {
  // iOS verlangt eine explizite Freigabe für DeviceMotion
  const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
  try { if (typeof DME.requestPermission === "function") await DME.requestPermission(); } catch { /* abgelehnt — Schütteln bleibt stumm */ }
}

/** B40: bei Akku < 15 % Gesten automatisch abschalten (Analyse-Loop spart Strom). */
async function pruefeAkku(): Promise<boolean> {
  try {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
    if (!nav.getBattery) return true;
    const b = await nav.getBattery();
    return b.charging || b.level >= 0.15;
  } catch {
    return true;
  }
}

export async function starteGesten(): Promise<boolean> {
  if (status.an) return true;
  if (!(await pruefeAkku())) {
    status = { ...status, hinweis: "🔋 Akku unter 15 % — Gesten bleiben aus (B40)." };
    melde();
    return false;
  }
  const ok = await mikrofonAn();
  if (!ok) {
    status = { ...status, hinweis: "Mikrofon nicht verfügbar/abgelehnt — Klatschen & Pfeifen brauchen es." };
    melde();
    return false;
  }
  await bitteBewegungsErlaubnis();
  window.addEventListener("devicemotion", onMotion);
  const zeitDaten = new Uint8Array(1024);
  const freqDaten = new Uint8Array(512);
  loop = setInterval(() => {
    const a = mikroAnalyser();
    if (!a) return;
    const jetzt = Date.now();
    if (status.klatsch) {
      a.getByteTimeDomainData(zeitDaten);
      let sum = 0;
      for (let i = 0; i < zeitDaten.length; i++) { const v = (zeitDaten[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / zeitDaten.length);
      if (klatschD.schritt(rms, jetzt)) fuehreAus("klatsch2");
    }
    if (status.pfeifen) {
      a.getByteFrequencyData(freqDaten);
      const binHz = (a.context.sampleRate / 2) / freqDaten.length;
      if (pfeifD.schritt(freqDaten, binHz, jetzt)) fuehreAus("pfeifen");
    }
  }, 45);
  status = { ...status, an: true, hinweis: null };
  melde();
  return true;
}

export function stoppeGesten() {
  if (loop) { clearInterval(loop); loop = null; }
  window.removeEventListener("devicemotion", onMotion);
  mikrofonAus();
  status = { ...status, an: false };
  melde();
}

export function setzeGeste(art: "klatsch" | "pfeifen" | "schuetteln", an: boolean) {
  status = { ...status, [art]: an };
  speichere();
  melde();
}

export function setzeEmpfindlichkeit(e: Empfindlichkeit) {
  status = { ...status, empfindlichkeit: e };
  klatschD.setzeEmpfindlichkeit(e);
  pfeifD.setzeEmpfindlichkeit(e);
  schuettelD.setzeEmpfindlichkeit(e);
  speichere();
  melde();
}

/* Debug-Handle (E2E): simuliere() fährt den ECHTEN Aktions-Pfad. */
declare global {
  interface Window { __redGesten?: { status: () => GestenStatus; simuliere: (a: "klatsch2" | "pfeifen" | "schuetteln") => void } }
}
if (typeof window !== "undefined") {
  window.__redGesten = { status: gestenStatus, simuliere: fuehreAus };
}
