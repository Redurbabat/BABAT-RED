import { useSyncExternalStore } from "react";

/* ============================================================
 * 🔊 RED Sound-Design (RED OS Control Center, S7) — Standard AUS.
 * Reines WebAudio (Oszillator + Hüllkurve), keine Audio-Dateien,
 * keine Pakete. Der AudioContext wird erst erzeugt, wenn der Nutzer
 * Sound einschaltet UND der erste Klang gespielt wird (Opt-in,
 * akkuschonend, keine Autoplay-Probleme).
 * ============================================================ */

export type SoundStil = "aus" | "minimal" | "scifi";

export const SOUND_STILE: { id: SoundStil; label: string }[] = [
  { id: "aus", label: "Aus" },
  { id: "minimal", label: "Minimal" },
  { id: "scifi", label: "Sci-Fi" },
];

const KEY = "redOs.soundStil";
const GUELTIG = new Set(SOUND_STILE.map((s) => s.id));

function lese(): SoundStil {
  try {
    const v = localStorage.getItem(KEY) as SoundStil | null;
    return v && GUELTIG.has(v) ? v : "aus";
  } catch {
    return "aus";
  }
}

let aktuell: SoundStil = lese();
const listeners = new Set<() => void>();

export function getSoundStil(): SoundStil {
  return aktuell;
}

export function setSoundStil(stil: SoundStil) {
  aktuell = stil;
  try { localStorage.setItem(KEY, stil); } catch { /* Session-only */ }
  listeners.forEach((l) => l());
}

export function useSoundStil(): SoundStil {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    getSoundStil,
    getSoundStil,
  );
}

/* ---------- Klang-Erzeugung ---------- */

let audio: AudioContext | null = null;

function kontext(): AudioContext | null {
  if (aktuell === "aus") return null;
  try {
    if (!audio) audio = new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

function ton(freq: number, dauer: number, typ: OscillatorType, lautstaerke: number, start = 0) {
  const ctx = kontext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = typ;
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(lautstaerke, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dauer + 0.02);
}

/** Leiser Klick/Blip beim Space-Wechsel. */
export function spieleWechsel() {
  if (aktuell === "minimal") ton(520, 0.06, "sine", 0.05);
  else if (aktuell === "scifi") {
    ton(340, 0.09, "triangle", 0.05);
    ton(680, 0.12, "sine", 0.04, 0.05);
  }
}

/** Bestätigungston (z. B. Probe-Knopf in den Einstellungen). */
export function spieleErfolg() {
  if (aktuell === "minimal") {
    ton(523, 0.09, "sine", 0.06);
    ton(784, 0.14, "sine", 0.05, 0.08);
  } else if (aktuell === "scifi") {
    ton(392, 0.1, "triangle", 0.05);
    ton(587, 0.1, "triangle", 0.05, 0.08);
    ton(880, 0.18, "sine", 0.05, 0.16);
  }
}
