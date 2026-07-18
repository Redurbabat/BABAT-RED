import { freqZuNote, type Note } from "./Musiktheorie";

/* ============================================================
 * 🎤 Stimmgerät (Tuner) — Tonhöhenerkennung per Autokorrelation.
 *
 * Clean-room neu geschrieben (Feature-Idee aus rhythmverse-3d, KEIN Fremdcode).
 * SICHERHEIT: Der Mikrofon-Stream geht AUSSCHLIESSLICH in einen lokalen
 * AnalyserNode — nie an einen Ausgang, nie in eine Aufnahme, nie ins Netz.
 * `stopp()` beendet den Track und gibt das Mikrofon frei.
 * ============================================================ */

export interface StimmStatus {
  laeuft: boolean;
  freq: number | null;   // erkannte Grundfrequenz (Hz) oder null (zu leise/kein Ton)
  note: Note | null;
  oktave: number;
  cents: number;         // -50 … +50 Abweichung zur nächsten Note
  a4: number;            // Referenz-Kammerton
  staerke: number;       // 0 … 1 Signalstärke (RMS-basiert)
}

type Listener = (s: StimmStatus) => void;

let ctx: AudioContext | null = null;
let stream: MediaStream | null = null;
let quelle: MediaStreamAudioSourceNode | null = null;
let analyser: AnalyserNode | null = null;
let raf: number | null = null;
let buf: Float32Array<ArrayBuffer> | null = null;
let status: StimmStatus = { laeuft: false, freq: null, note: null, oktave: 0, cents: 0, a4: 440, staerke: 0 };
const listeners = new Set<Listener>();

function melde() { const s = { ...status }; listeners.forEach((l) => l(s)); }

export function stimmSubscribe(l: Listener): () => void {
  listeners.add(l); l({ ...status });
  return () => { listeners.delete(l); };
}

export function setzeA4(a4: number) {
  status = { ...status, a4: Math.min(466, Math.max(415, Math.round(a4))) };
  melde();
}

/**
 * Autokorrelation (ACF) auf dem Zeitsignal → Grundfrequenz.
 * RMS-Gate gegen Rauschen; Parabel-Interpolation um den ACF-Peak für Sub-Bin-Genauigkeit.
 * Gibt -1 zurück, wenn kein verlässlicher Ton erkennbar ist.
 */
export function erkenneFrequenz(signal: Float32Array, sampleRate: number): number {
  const n = signal.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += signal[i] * signal[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.01) return -1; // zu leise

  // Sinnvoller Lag-Bereich: ~55 Hz (tiefes A) bis ~1500 Hz.
  const minLag = Math.max(1, Math.floor(sampleRate / 1500));
  const maxLag = Math.min(Math.floor(sampleRate / 55), n - 1);

  // ROHE Autokorrelation (nicht durch (n-lag) teilen): kürzere Lags haben mehr
  // Summanden → der Grundton-Peak ist am größten. So gewinnt der Grundton statt
  // eines gleich hohen Oberton-Peaks (vermeidet den klassischen Oktavfehler).
  const c = new Float64Array(maxLag + 2);
  for (let lag = 0; lag <= maxLag + 1 && lag < n; lag++) {
    let korr = 0;
    for (let i = 0; i < n - lag; i++) korr += signal[i] * signal[i + lag];
    c[lag] = korr;
  }

  // Von Lag 0 (Energie-Maximum) den absteigenden Teil überspringen …
  let d = 0;
  while (d < maxLag && c[d] > c[d + 1]) d++;
  // … dann das globale Maximum im gültigen Bereich suchen.
  let bestLag = -1;
  let bestKorr = -Infinity;
  for (let lag = Math.max(d, minLag); lag <= maxLag; lag++) {
    if (c[lag] > bestKorr) { bestKorr = c[lag]; bestLag = lag; }
  }
  if (bestLag < minLag || bestKorr <= 0) return -1;

  // Parabel-Interpolation um bestLag für feinere Frequenz.
  const y1 = c[bestLag - 1] ?? bestKorr;
  const y2 = c[bestLag];
  const y3 = c[bestLag + 1] ?? bestKorr;
  const nenner = 2 * (2 * y2 - y1 - y3);
  const shift = nenner !== 0 ? (y3 - y1) / nenner : 0;
  const lag = bestLag + Math.max(-1, Math.min(1, shift));
  return sampleRate / lag;
}

let glattFreq = 0;
let leerFrames = 0;

function schleife() {
  if (!analyser || !buf) return;
  analyser.getFloatTimeDomainData(buf);
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  const staerke = Math.min(1, Math.sqrt(rms / buf.length) * 6);
  const f = erkenneFrequenz(buf, ctx!.sampleRate);
  if (f > 0) {
    // Exponentielle Glättung → ruhigere Nadel; Ausreißer werden gedämpft.
    glattFreq = glattFreq > 0 ? glattFreq * 0.65 + f * 0.35 : f;
    leerFrames = 0;
    const { note, oktave, cents } = freqZuNote(glattFreq, status.a4);
    status = { ...status, freq: Math.round(glattFreq * 10) / 10, note, oktave, cents, staerke };
  } else if (glattFreq > 0 && leerFrames < 8) {
    // Kurzes Halten, damit die Anzeige bei kleinen Lücken nicht flackert.
    leerFrames++;
    status = { ...status, staerke };
  } else {
    glattFreq = 0;
    status = { ...status, freq: null, note: null, cents: 0, staerke };
  }
  melde();
  raf = requestAnimationFrame(schleife);
}

export async function stimmStart(): Promise<void> {
  if (status.laeuft) return;
  ctx = ctx ?? new AudioContext();
  await ctx.resume();
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  quelle = ctx.createMediaStreamSource(stream);
  analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  buf = new Float32Array(analyser.fftSize);
  quelle.connect(analyser); // NUR in den Analyser — kein Ausgang!
  status = { ...status, laeuft: true };
  melde();
  raf = requestAnimationFrame(schleife);
}

export function stimmStopp() {
  glattFreq = 0; leerFrames = 0;
  if (raf != null) { cancelAnimationFrame(raf); raf = null; }
  quelle?.disconnect();
  stream?.getTracks().forEach((t) => t.stop()); // Mikrofon freigeben
  stream = null; quelle = null; analyser = null; buf = null;
  status = { ...status, laeuft: false, freq: null, note: null, cents: 0 };
  melde();
}
