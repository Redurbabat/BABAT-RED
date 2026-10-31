import { markMusicActivity } from "./musicActivity";
/* ============================================================
 * 🔊 RED Sound Engine — lokal SYNTHETISIERTE Klangwelten (Web Audio API).
 *
 * 100er-Liste #43 (Konzentrations-Sounds) + Infrastruktur für #1/#9/#42/#47/
 * #51/#56/#57/#92. Alles wird im Browser ERZEUGT (gefiltertes Rauschen, LFOs,
 * Knister-Impulse) — keine Samples, kein Download, keine Lizenzfrage, offline.
 * Ehrlich: das sind Ambient-Klangwelten, KEIN Spotify-Stream (der kommt in
 * Block 2 über die offizielle API).
 *
 * Singleton außerhalb von React (Muster UniversumGraph-Engine): der Klang läuft
 * beim Modul-Wechsel weiter; React-Views abonnieren den Zustand via subscribe().
 * Debug-Handle: window.__redSound (für E2E-Tests).
 * ============================================================ */
import { dbStore } from "../../../../database/store";
import { verbucheFokusMinute } from "./FokusStatistik";

export type KlangId = "regen" | "cafe" | "meer" | "kamin" | "rauschen";

export interface Klangwelt {
  id: KlangId;
  name: string;
  icon: string;
  hinweis: string;
  farbe: string; // #58: jede Klangwelt färbt das Modul-UI (Cover-Farben folgen mit Spotify)
}

export const KLANGWELTEN: Klangwelt[] = [
  { id: "regen", name: "Regen", icon: "🌧", hinweis: "Gleichmäßiger Regen mit Tropfen — der Klassiker fürs Lernen.", farbe: "#60a5fa" },
  { id: "cafe", name: "Café", icon: "☕", hinweis: "Warmes Grundrauschen wie ein Café-Murmeln.", farbe: "#d4a057" },
  { id: "meer", name: "Meer", icon: "🌊", hinweis: "Langsame Wellen, an- und abschwellend.", farbe: "#2dd4bf" },
  { id: "kamin", name: "Kamin", icon: "🔥", hinweis: "Tiefes Glühen mit Knistern.", farbe: "#fb923c" },
  { id: "rauschen", name: "Rauschen", icon: "🌫", hinweis: "Braunes Rauschen — deckt Umgebungslärm zu.", farbe: "#a3a3a3" },
];

export interface SoundStatus {
  klang: KlangId | null;
  spielt: boolean;
  autoPausiert: boolean; // #42: durch eine Karteikarten-Frage pausiert
  sleepBis: number | null; // #9: ms-Epoch, wann der Sleep-Timer stoppt
  lautstaerke: number; // 0..1
  /** #46: Lern-Zyklus (Arbeit mit Klang → Pause in Stille), null = kein Zyklus. */
  zyklus: { phase: "arbeit" | "pause"; runde: number; runden: number; bis: number } | null;
  /** #74: Mikrofon-Ambient an? (nur lokal an den Analyser — nie aufgenommen/gesendet) */
  mikro: boolean;
}

type Listener = (s: SoundStatus) => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyserNode: AnalyserNode | null = null;
let aktiveNodes: { stop: () => void } | null = null;
let status: SoundStatus = { klang: null, spielt: false, autoPausiert: false, sleepBis: null, lautstaerke: 0.6, zyklus: null, mikro: false };
const listeners = new Set<Listener>();
let sleepTimer: ReturnType<typeof setTimeout> | null = null;
let minutenTimer: ReturnType<typeof setInterval> | null = null;
let zyklusTimer: ReturnType<typeof setTimeout> | null = null;

function melde() {
  if (status.klang) markMusicActivity();
  const snap = { ...status };
  listeners.forEach((l) => l(snap));
}
export function subscribe(l: Listener): () => void {
  listeners.add(l);
  l({ ...status });
  return () => listeners.delete(l);
}
export function soundStatus(): SoundStatus {
  return { ...status };
}
/** AnalyserNode für Visualizer (#56/#57) — null solange nichts spielt. */
export function analyser(): AnalyserNode | null {
  return analyserNode;
}

function stelleContextSicher(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = status.lautstaerke;
    analyserNode = ctx.createAnalyser();
    analyserNode.fftSize = 256;
    master.connect(analyserNode);
    analyserNode.connect(ctx.destination);
  }
  return ctx;
}

/** 2 s weißes Rauschen als Loop-Quelle (Basis aller Klangwelten). */
function rauschQuelle(c: AudioContext): AudioBufferSourceNode {
  const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  return src;
}

/** Baut die Node-Kette einer Klangwelt und startet sie. */
function baueKlang(c: AudioContext, ziel: GainNode, id: KlangId): { stop: () => void } {
  const quellen: AudioScheduledSourceNode[] = [];
  const intervalle: ReturnType<typeof setInterval>[] = [];
  const filterKette = (src: AudioNode, ...nodes: AudioNode[]): AudioNode => {
    let prev = src;
    for (const n of nodes) { prev.connect(n); prev = n; }
    return prev;
  };
  const gain = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; };
  const filter = (typ: BiquadFilterType, freq: number, q = 1) => {
    const f = c.createBiquadFilter(); f.type = typ; f.frequency.value = freq; f.Q.value = q; return f;
  };

  if (id === "regen") {
    const base = rauschQuelle(c);
    filterKette(base, filter("highpass", 500), filter("lowpass", 6500), gain(0.35)).connect(ziel);
    base.start(); quellen.push(base);
    // Tropfen: kurze Bandpass-Impulse in zufälligen Abständen
    const tropfen = rauschQuelle(c);
    const bp = filter("bandpass", 2200, 9);
    const tg = gain(0);
    filterKette(tropfen, bp, tg).connect(ziel);
    tropfen.start(); quellen.push(tropfen);
    intervalle.push(setInterval(() => {
      const t = c.currentTime;
      bp.frequency.setValueAtTime(1200 + Math.random() * 3200, t);
      tg.gain.cancelScheduledValues(t);
      tg.gain.setValueAtTime(0.5 + Math.random() * 0.4, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.06 + Math.random() * 0.08);
    }, 90));
  } else if (id === "cafe") {
    const base = rauschQuelle(c);
    filterKette(base, filter("lowpass", 450), gain(0.55)).connect(ziel);
    base.start(); quellen.push(base);
    // Murmeln: mittleres Band, langsam moduliert
    const murmel = rauschQuelle(c);
    const mg = gain(0.12);
    filterKette(murmel, filter("bandpass", 320, 1.2), mg).connect(ziel);
    murmel.start(); quellen.push(murmel);
    const lfo = c.createOscillator(); lfo.frequency.value = 0.13;
    const lfoGain = gain(0.07);
    lfo.connect(lfoGain); lfoGain.connect(mg.gain);
    lfo.start(); quellen.push(lfo);
  } else if (id === "meer") {
    const base = rauschQuelle(c);
    const wellen = gain(0.35);
    filterKette(base, filter("lowpass", 750), wellen).connect(ziel);
    base.start(); quellen.push(base);
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; // ~14 s pro Welle
    const lfoGain = gain(0.25);
    lfo.connect(lfoGain); lfoGain.connect(wellen.gain);
    lfo.start(); quellen.push(lfo);
  } else if (id === "kamin") {
    const glut = rauschQuelle(c);
    filterKette(glut, filter("lowpass", 240), gain(0.5)).connect(ziel);
    glut.start(); quellen.push(glut);
    // Knistern: kurze Hochton-Impulse, unregelmäßig
    const knister = rauschQuelle(c);
    const kg = gain(0);
    filterKette(knister, filter("highpass", 2600), kg).connect(ziel);
    knister.start(); quellen.push(knister);
    intervalle.push(setInterval(() => {
      if (Math.random() < 0.55) return; // unregelmäßig
      const t = c.currentTime;
      kg.gain.cancelScheduledValues(t);
      kg.gain.setValueAtTime(0.25 + Math.random() * 0.5, t);
      kg.gain.exponentialRampToValueAtTime(0.001, t + 0.03 + Math.random() * 0.05);
    }, 120));
  } else {
    // rauschen: braunes Rauschen (tief gefiltert)
    const base = rauschQuelle(c);
    filterKette(base, filter("lowpass", 420), gain(0.7)).connect(ziel);
    base.start(); quellen.push(base);
  }

  return {
    stop: () => {
      intervalle.forEach(clearInterval);
      quellen.forEach((q) => { try { q.stop(); } catch { /* schon gestoppt */ } });
      quellen.forEach((q) => { try { q.disconnect(); } catch { /* egal */ } });
    },
  };
}

/** Sanfte Lautstärke-Rampe am Master. */
function rampe(zu: number, sek = 0.4) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
  master.gain.linearRampToValueAtTime(zu, t + sek);
}

/** #92 Media Session — Sperrbildschirm-/Medientasten-Steuerung. */
function setzeMediaSession(k: Klangwelt | null) {
  try {
    if (!("mediaSession" in navigator)) return;
    if (!k) { navigator.mediaSession.metadata = null; return; }
    navigator.mediaSession.metadata = new MediaMetadata({ title: k.name, artist: "RED Musik — Klangwelt", album: "BABAT RED" });
    navigator.mediaSession.setActionHandler("pause", () => pausiere());
    navigator.mediaSession.setActionHandler("play", () => weiter());
    navigator.mediaSession.setActionHandler("stop", () => stoppe());
  } catch { /* nicht unterstützt — egal */ }
}

/** Klangwelt starten (ersetzt eine laufende). */
export function spiele(id: KlangId) {
  const c = stelleContextSicher();
  if (c.state === "suspended") void c.resume();
  // Läuft gerade das Sleep-AUSBLENDEN (sleepBis überschritten)? → verwaisten
  // Stopp-Timer räumen, sonst killt er den frisch gestarteten Klang nach 5 s.
  if (status.sleepBis && status.sleepBis <= Date.now()) {
    if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
    status = { ...status, sleepBis: null };
  }
  // Gleiches Muster für den Lern-Zyklus: manueller Klang-Start übernimmt — pendente
  // Phasen-/Endstopp-Timer würden den frischen Klang sonst nach Sekunden killen.
  if (zyklusTimer) { clearTimeout(zyklusTimer); zyklusTimer = null; }
  if (status.zyklus) status = { ...status, zyklus: null };
  aktiveNodes?.stop();
  aktiveNodes = baueKlang(c, master!, id);
  status = { ...status, klang: id, spielt: true, autoPausiert: false };
  rampe(status.lautstaerke);
  setzeMediaSession(KLANGWELTEN.find((k) => k.id === id) ?? null);
  starteMinutenzaehler();
  melde();
}

export function pausiere(auto = false) {
  if (!ctx || !status.spielt) return;
  rampe(0.0001, 0.3);
  // Context nur schlafen legen, wenn KEIN Mikrofon dranhängt — ein suspendierter
  // Context friert den Mikro-Analyser ein (Klatsch-/Pfeif-Geste könnte nie wieder aufwecken).
  if (!status.mikro) void ctx.suspend().catch(() => undefined);
  status = { ...status, spielt: false, autoPausiert: auto };
  stoppeMinutenzaehler();
  melde();
}

export function weiter() {
  if (!ctx || !status.klang || status.spielt) return;
  void ctx.resume().catch(() => undefined);
  rampe(status.lautstaerke, 0.3);
  status = { ...status, spielt: true, autoPausiert: false };
  starteMinutenzaehler();
  melde();
}

export function stoppe() {
  aktiveNodes?.stop();
  aktiveNodes = null;
  if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
  if (zyklusTimer) { clearTimeout(zyklusTimer); zyklusTimer = null; }
  stoppeMinutenzaehler();
  status = { ...status, klang: null, spielt: false, autoPausiert: false, sleepBis: null, zyklus: null };
  setzeMediaSession(null);
  melde();
}

/* ===== #46 Lern-Zyklus: Arbeit mit Klang → Pause in STILLE → nächste Runde.
 * Die Stille ist bewusst Teil des Lernens (Konsolidierung); am Ende der letzten
 * Runde blendet die Musik aus (#47 — das Signal, dass die Session vorbei ist). */
export function starteZyklus(id: KlangId, arbeitMin: number, pauseMin: number, runden: number) {
  if (zyklusTimer) { clearTimeout(zyklusTimer); zyklusTimer = null; }
  setzeSleep(0); // Zyklus ersetzt den einfachen Sleep-Timer
  spiele(id);
  const arbeitMs = Math.max(5_000, arbeitMin * 60_000);
  const pauseMs = Math.max(3_000, pauseMin * 60_000);
  let runde = 1;

  const arbeitsPhase = () => {
    status = { ...status, zyklus: { phase: "arbeit", runde, runden, bis: Date.now() + arbeitMs } };
    if (!status.spielt && status.klang) weiter();
    melde();
    zyklusTimer = setTimeout(() => {
      if (runde >= runden) {
        rampe(0.0001, 5); // Abschluss-Signal: ausblenden
        zyklusTimer = setTimeout(() => stoppe(), 5200);
        return;
      }
      pausenPhase();
    }, arbeitMs);
  };
  const pausenPhase = () => {
    status = { ...status, zyklus: { phase: "pause", runde, runden, bis: Date.now() + pauseMs } };
    if (status.spielt) pausiere();
    status = { ...status, zyklus: { phase: "pause", runde, runden, bis: Date.now() + pauseMs } };
    melde();
    zyklusTimer = setTimeout(() => {
      runde++;
      arbeitsPhase();
    }, pauseMs);
  };
  arbeitsPhase();
}

/** Lautstärke 0..1 (#3) — wirkt sofort, wird vom Aufrufer in redOs persistiert. */
export function setzeLautstaerke(v: number) {
  status = { ...status, lautstaerke: Math.min(1, Math.max(0, v)) };
  if (status.spielt) rampe(status.lautstaerke, 0.15);
  melde();
}

/** #9 Sleep-Timer: nach X Minuten sanft ausblenden (#47) und stoppen. 0 = aus. */
export function setzeSleep(minuten: number) {
  if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = null; }
  if (minuten <= 0) { status = { ...status, sleepBis: null }; melde(); return; }
  status = { ...status, sleepBis: Date.now() + minuten * 60_000 };
  sleepTimer = setTimeout(() => {
    rampe(0.0001, 5); // #47: Lautstärke sinkt als Signal
    // Stopp-Timer WEITER in sleepTimer tracken, damit stoppe()/setzeSleep()/
    // spiele() ihn räumen können (sonst killt er einen neu gestarteten Klang).
    sleepTimer = setTimeout(() => stoppe(), 5200);
  }, Math.max(0, minuten * 60_000 - 5000));
  melde();
}

/** #42: Während eine Karteikarten-FRAGE steht, pausiert die Musik automatisch
 * (aktives Erinnern in Stille); beim Aufdecken läuft sie weiter. */
export function setzeFrageAktiv(aktiv: boolean) {
  if (aktiv && status.spielt) pausiere(true);
  else if (!aktiv && status.autoPausiert) weiter();
}

/* ===== #74 Mikrofon-Ambient: der Visualizer reagiert auf den Raum. =====
 * Der Mikrofon-Stream geht NUR in den lokalen AnalyserNode — er wird nie
 * aufgenommen, nie gespeichert, nie gesendet und ist NICHT hörbar (keine
 * Verbindung zum Lautsprecher-Ausgang = keine Rückkopplung). */
let mikroStream: MediaStream | null = null;
let mikroQuelle: MediaStreamAudioSourceNode | null = null;
let mikroAnalyserNode: AnalyserNode | null = null;

/** Eigener Analyser NUR fürs Mikrofon (Gesten-Erkennung, Teil B) — getrennt vom
 * Haupt-Analyser, damit Klatschen/Pfeifen nicht die Musik-Amplitude mitmisst. */
export function mikroAnalyser(): AnalyserNode | null {
  return mikroAnalyserNode;
}

/** MEGA-500 Block E: der rohe Mikro-Stream für die AUFNAHME (MediaRecorder).
 * Nur nach explizitem mikrofonAn() vorhanden; Aufnahme immer sichtbar im UI. */
export function mikroMediaStream(): MediaStream | null {
  return mikroStream;
}

/** Block E: Sample-Rate des Audio-Kontexts (für Hz-genaue Spektral-Merkmale). */
export function kontextSampleRate(): number {
  return ctx?.sampleRate ?? 48000;
}

export async function mikrofonAn(): Promise<boolean> {
  if (status.mikro) return true;
  try {
    const c = stelleContextSicher();
    if (c.state === "suspended") void c.resume();
    mikroStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mikroQuelle = c.createMediaStreamSource(mikroStream);
    mikroQuelle.connect(analyserNode!); // #74 Visualizer — NICHT an c.destination!
    mikroAnalyserNode = c.createAnalyser();
    mikroAnalyserNode.fftSize = 1024;
    mikroQuelle.connect(mikroAnalyserNode); // Gesten: Mikro-only-Analyse
    status = { ...status, mikro: true };
    melde();
    return true;
  } catch {
    return false; // Berechtigung verweigert / kein Mikrofon
  }
}

export function mikrofonAus() {
  try { mikroQuelle?.disconnect(); } catch { /* egal */ }
  mikroStream?.getTracks().forEach((t) => t.stop());
  mikroStream = null;
  mikroQuelle = null;
  mikroAnalyserNode = null;
  if (status.mikro) { status = { ...status, mikro: false }; melde(); }
}

/* #51: Fokus-Minuten zählen, solange ein Klang spielt (1 Tick/Minute). */
function starteMinutenzaehler() {
  if (minutenTimer) return;
  minutenTimer = setInterval(() => {
    try { dbStore.update(verbucheFokusMinute()); } catch { /* nie den Klang brechen */ }
  }, 60_000);
}
function stoppeMinutenzaehler() {
  if (minutenTimer) { clearInterval(minutenTimer); minutenTimer = null; }
}

/* Debug-Handle für E2E (Projekt-Muster __uniGraph/__redRealm). */
declare global {
  interface Window { __redSound?: { status: () => SoundStatus; spiele: (id: KlangId) => void; stoppe: () => void; setzeFrageAktiv: (a: boolean) => void; starteZyklus: (id: KlangId, a: number, p: number, r: number) => void } }
}
if (typeof window !== "undefined") {
  window.__redSound = { status: soundStatus, spiele, stoppe, setzeFrageAktiv, starteZyklus };
}
