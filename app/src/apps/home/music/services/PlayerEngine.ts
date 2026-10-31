import { markMusicActivity, MUSIC_PLAYER_STORAGE_KEY } from "./musicActivity";
/* ============================================================
 * ▶️ Player-Engine (MEGA-500 Block A+B) — EIN Player für die lokale Bibliothek.
 * HTMLAudioElement (= echte Hintergrund-Wiedergabe, auch Bildschirm aus) +
 * Warteschlange (K1 #6/#7/#8), Shuffle/Repeat (#4/#5), Tempo (#10), ±10 s (#11),
 * A-B-Loop (#14), Stopp-nach-Song (#21), Verlauf (#15), Weiter-wo-aufgehört (#16),
 * Balance/Mono (#24/#25 via WebAudio), Media Session (K2 #26–#28/#48).
 * Singleton außerhalb React (Muster SoundEngine) — läuft beim Modul-Wechsel weiter.
 * ============================================================ */
import { dbStore } from "../../../../database/store";
import type { DB } from "../../../../database/schema";
import { musicState } from "./MusicService";
import { verbucheFokusMinute } from "./FokusStatistik";
import { holeBlob } from "./LokalAudio";

export interface PlayerTrack {
  id: string; // = LokalAudio-Id
  titel: string;
}

export interface PlayerStatus {
  queue: PlayerTrack[];
  index: number; // -1 = nichts geladen
  spielt: boolean;
  positionS: number;
  dauerS: number;
  repeat: "aus" | "track" | "liste";
  shuffle: boolean;
  tempo: number; // 0.5..2 (#10)
  stoppNachSong: boolean; // #21
  abLoop: { a: number; b: number } | null; // #14
  balance: number; // -1..1 (#25)
  mono: boolean; // #24
}

type Listener = (s: PlayerStatus) => void;

let audio: HTMLAudioElement | null = null;
let objectUrl: string | null = null;
let status: PlayerStatus = {
  queue: [], index: -1, spielt: false, positionS: 0, dauerS: 0,
  repeat: "aus", shuffle: false, tempo: 1, stoppNachSong: false, abLoop: null, balance: 0, mono: false,
};
const listeners = new Set<Listener>();
let minutenTimer: ReturnType<typeof setInterval> | null = null;

/* WebAudio-Kette (lazy, nur für Balance/Mono/Boost/Visualizer):
 * Element → Panner → Gain → Analyser → Ausgang. */
let pCtx: AudioContext | null = null;
let panner: StereoPannerNode | null = null;
let pGain: GainNode | null = null;
let pAnalyser: AnalyserNode | null = null;
let boostAn = false;

function melde() {
  if (status.index >= 0 && status.queue.length) markMusicActivity();
  const snap = { ...status, queue: [...status.queue] };
  listeners.forEach((l) => l(snap));
}
export function playerSubscribe(l: Listener): () => void {
  listeners.add(l);
  l({ ...status, queue: [...status.queue] });
  return () => listeners.delete(l);
}
export function playerStatus(): PlayerStatus {
  return { ...status, queue: [...status.queue] };
}
/** Analyser des Players (für Visualizer) — null bis zur ersten Wiedergabe. */
export function playerAnalyser(): AnalyserNode | null {
  return pAnalyser;
}

const LS_KEY = MUSIC_PLAYER_STORAGE_KEY;

function speichereZustand() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({
      queue: status.queue, index: status.index, positionS: Math.floor(status.positionS),
      repeat: status.repeat, shuffle: status.shuffle, tempo: status.tempo, balance: status.balance, mono: status.mono,
    }));
  } catch { /* voll/privat — egal */ }
}

/** #16/#46/#47: Queue + Position vom letzten Mal wiederherstellen (OHNE Autoplay). */
export function stelleZustandHer() {
  try {
    const roh = localStorage.getItem(LS_KEY);
    if (!roh) return;
    const z = JSON.parse(roh) as Partial<PlayerStatus>;
    status = {
      ...status,
      queue: Array.isArray(z.queue) ? z.queue.filter((t) => t && t.id && t.titel).slice(0, 200) : [],
      index: typeof z.index === "number" ? z.index : -1,
      positionS: typeof z.positionS === "number" ? z.positionS : 0,
      repeat: z.repeat === "track" || z.repeat === "liste" ? z.repeat : "aus",
      shuffle: !!z.shuffle,
      tempo: typeof z.tempo === "number" && z.tempo >= 0.5 && z.tempo <= 2 ? z.tempo : 1,
      balance: typeof z.balance === "number" ? Math.max(-1, Math.min(1, z.balance)) : 0,
      mono: !!z.mono,
    };
    melde();
  } catch { /* kaputt — frisch starten */ }
}

function stelleAudioSicher(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "auto";
  audio.addEventListener("timeupdate", () => {
    status = { ...status, positionS: audio!.currentTime, dauerS: audio!.duration || 0 };
    // #14 A-B-Loop: am Punkt B zurück zu A
    if (status.abLoop && audio!.currentTime >= status.abLoop.b) audio!.currentTime = status.abLoop.a;
    setzePositionState();
    melde();
  });
  audio.addEventListener("ended", () => void beiEnde());
  audio.addEventListener("error", () => {
    status = { ...status, spielt: false };
    melde();
  });
  return audio;
}

/** Balance/Mono brauchen WebAudio — lazy (erste Nutzer-Geste), sonst bleibt das
 * Element pur (robusteste Hintergrund-Wiedergabe). */
function stelleGraphSicher() {
  if (pCtx || !audio) return;
  try {
    pCtx = new AudioContext();
    const src = pCtx.createMediaElementSource(audio);
    panner = pCtx.createStereoPanner();
    pGain = pCtx.createGain();
    pAnalyser = pCtx.createAnalyser();
    pAnalyser.fftSize = 256;
    src.connect(panner);
    panner.connect(pGain);
    pGain.connect(pAnalyser);
    pAnalyser.connect(pCtx.destination);
    panner.pan.value = status.balance;
    pGain.gain.value = boostAn ? 1.35 : 1;
  } catch { pCtx = null; }
}

function setzePositionState() {
  try {
    if (!("mediaSession" in navigator) || !audio || !isFinite(audio.duration)) return;
    navigator.mediaSession.setPositionState({ duration: audio.duration, playbackRate: audio.playbackRate, position: Math.min(audio.currentTime, audio.duration) });
  } catch { /* nicht unterstützt */ }
}

/** K2 #26–#28: Sperrbildschirm/Medientasten — Titel, Play/Pause, Skip, Seek. */
function setzeMediaSession(track: PlayerTrack | null) {
  try {
    if (!("mediaSession" in navigator)) return;
    if (!track) { navigator.mediaSession.metadata = null; return; }
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.titel, artist: "RED Musik — eigene Bibliothek", album: "BABAT RED" });
    navigator.mediaSession.setActionHandler("play", () => playerWeiter());
    navigator.mediaSession.setActionHandler("pause", () => playerPause());
    navigator.mediaSession.setActionHandler("previoustrack", () => void zurueck());
    navigator.mediaSession.setActionHandler("nexttrack", () => void weiterSchalten());
    navigator.mediaSession.setActionHandler("seekbackward", () => springe(-10));
    navigator.mediaSession.setActionHandler("seekforward", () => springe(10));
    try { navigator.mediaSession.setActionHandler("seekto", (d) => { if (audio && typeof d.seekTime === "number") audio.currentTime = d.seekTime; }); } catch { /* alte Browser */ }
  } catch { /* nicht unterstützt */ }
}

/** K13/#15: Titel-Start in den Hörverlauf (redOs.music.hoerVerlauf, Kappe 20). */
export function verbucheHoerStart(titel: string, quelle: "lokal" | "youtube") {
  return (db: DB) => {
    const m = musicState(db);
    if (!m.hoerVerlauf) m.hoerVerlauf = [];
    m.hoerVerlauf.unshift({ titel, quelle, zeit: new Date().toISOString() });
    if (m.hoerVerlauf.length > 20) m.hoerVerlauf.length = 20;
  };
}

async function ladeUndSpiele(index: number, startBei = 0) {
  const track = status.queue[index];
  if (!track) return;
  const blob = await holeBlob(track.id);
  if (!blob) { // Datei gelöscht → aus der Queue nehmen
    status = { ...status, queue: status.queue.filter((_, i) => i !== index), index: -1, spielt: false };
    speichereZustand(); melde();
    return;
  }
  const el = stelleAudioSicher();
  stelleGraphSicher();
  if (pCtx?.state === "suspended") void pCtx.resume();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(blob);
  el.src = objectUrl;
  el.playbackRate = status.tempo;
  el.currentTime = startBei;
  status = { ...status, index, spielt: true, positionS: startBei, abLoop: null };
  setzeMediaSession(track);
  try { dbStore.update(verbucheHoerStart(track.titel, "lokal")); } catch { /* nie die Wiedergabe brechen */ }
  starteMinuten();
  speichereZustand();
  melde();
  try { await el.play(); } catch { status = { ...status, spielt: false }; melde(); }
}

async function beiEnde() {
  if (status.repeat === "track") { void ladeUndSpiele(status.index); return; }
  if (status.stoppNachSong) { status = { ...status, stoppNachSong: false, spielt: false }; stoppeMinuten(); melde(); return; } // #21
  await weiterSchalten(true);
}

/* ===== Öffentliche Steuerung ===== */

/** Queue ersetzen und ab Index spielen. */
export function spieleQueue(tracks: PlayerTrack[], ab = 0) {
  status = { ...status, queue: [...tracks] };
  void ladeUndSpiele(ab);
}
/** #8 „Als Nächstes" bzw. ans Ende der Warteschlange. */
export function inQueue(track: PlayerTrack, alsNaechstes = false) {
  const q = [...status.queue];
  if (alsNaechstes && status.index >= 0) q.splice(status.index + 1, 0, track);
  else q.push(track);
  status = { ...status, queue: q };
  speichereZustand();
  melde();
}
/** #7 Warteschlange umsortieren (von → nach). */
export function sortiereQueue(von: number, nach: number) {
  const q = [...status.queue];
  if (von < 0 || von >= q.length || nach < 0 || nach >= q.length) return;
  const [t] = q.splice(von, 1);
  q.splice(nach, 0, t);
  let index = status.index;
  if (von === index) index = nach;
  else if (von < index && nach >= index) index--;
  else if (von > index && nach <= index) index++;
  status = { ...status, queue: q, index };
  speichereZustand();
  melde();
}
export function entferneAusQueue(i: number) {
  const entferntAktuellen = i === status.index;
  const q = status.queue.filter((_, x) => x !== i);
  let index = status.index;
  if (i < index) index--;
  else if (i === index) index = Math.min(index, q.length - 1);
  status = { ...status, queue: q, index: q.length ? index : -1 };
  if (!q.length) playerStopp();
  // Der GERADE SPIELENDE Titel wurde entfernt → Nachrücker wirklich starten,
  // sonst zeigen UI/Queue den Nachfolger, während akustisch der alte weiterläuft
  // (und beiEnde() würde den Nachrücker überspringen).
  else if (entferntAktuellen) { speichereZustand(); void ladeUndSpiele(index); }
  else { speichereZustand(); melde(); }
}
export function spieleIndex(i: number) {
  void ladeUndSpiele(i);
}
export function playerPause() {
  if (!audio || !status.spielt) return;
  audio.pause();
  status = { ...status, spielt: false };
  stoppeMinuten();
  speichereZustand();
  melde();
}
export function playerWeiter() {
  if (!audio) { // Kaltstart nach Reload (#16): Position wiederherstellen
    if (status.index >= 0) void ladeUndSpiele(status.index, status.positionS);
    return;
  }
  if (pCtx?.state === "suspended") void pCtx.resume();
  void audio.play().then(() => {
    status = { ...status, spielt: true };
    starteMinuten();
    melde();
  }).catch(() => undefined);
}
export function playerStopp() {
  audio?.pause();
  if (audio) audio.src = "";
  if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  status = { ...status, queue: [], index: -1, spielt: false, positionS: 0, dauerS: 0, abLoop: null };
  setzeMediaSession(null);
  stoppeMinuten();
  speichereZustand();
  melde();
}
/** #11: ±10 s springen. */
export function springe(deltaS: number) {
  if (!audio) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration || Infinity, audio.currentTime + deltaS));
}
/** #2: springbarer Fortschritt (0..1). */
export function springeZu(anteil: number) {
  if (!audio || !isFinite(audio.duration)) return;
  audio.currentTime = Math.max(0, Math.min(1, anteil)) * audio.duration;
}
/* K9 #216: Ablenkungs-Warnung — ≥5 manuelle Skips in 10 Min → Event
 * (die View zeigt den Toast; danach zählt der Zähler neu). */
let skipZeiten: number[] = [];
function verbucheSkip() {
  const jetzt = Date.now();
  skipZeiten = skipZeiten.filter((t) => jetzt - t < 10 * 60_000);
  skipZeiten.push(jetzt);
  if (skipZeiten.length >= 5) {
    skipZeiten = [];
    try { window.dispatchEvent(new CustomEvent("red-musik-ablenkung")); } catch { /* SSR/Test */ }
  }
}

export async function weiterSchalten(auto = false) {
  const n = status.queue.length;
  if (!n) return;
  if (!auto) verbucheSkip();
  let next: number;
  if (status.shuffle && n > 1) {
    do { next = Math.floor(Math.random() * n); } while (next === status.index);
  } else {
    next = status.index + 1;
    if (next >= n) {
      if (status.repeat === "liste") next = 0; // #5
      else if (auto) { status = { ...status, spielt: false }; stoppeMinuten(); melde(); return; } // Liste zu Ende
      else next = 0;
    }
  }
  await ladeUndSpiele(next);
}
export async function zurueck() {
  if (audio && audio.currentTime > 3) { audio.currentTime = 0; return; } // Standard-Verhalten
  const prev = status.index > 0 ? status.index - 1 : 0;
  await ladeUndSpiele(prev);
}
/** #23: Zufalls-Song aus der Queue. */
export function zufallsSong() {
  if (!status.queue.length) return;
  void ladeUndSpiele(Math.floor(Math.random() * status.queue.length));
}
export function setzeRepeat(r: PlayerStatus["repeat"]) { status = { ...status, repeat: r }; speichereZustand(); melde(); }
export function setzeShuffle(an: boolean) { status = { ...status, shuffle: an }; speichereZustand(); melde(); }
export function setzeStoppNachSong(an: boolean) { status = { ...status, stoppNachSong: an }; melde(); }
/** #10: Wiedergabe-Tempo (0.5–2×). */
export function setzeTempo(t: number) {
  const tempo = Math.max(0.5, Math.min(2, t));
  status = { ...status, tempo };
  if (audio) audio.playbackRate = tempo;
  speichereZustand();
  melde();
}
/** #14: A-B-Loop — A setzen, dann B; nochmal = aus. */
export function toggleAbLoop() {
  if (!audio) return;
  if (!status.abLoop) status = { ...status, abLoop: { a: audio.currentTime, b: audio.duration || audio.currentTime + 30 } };
  else if (status.abLoop.b > (audio.duration || 0) - 0.5 && audio.currentTime > status.abLoop.a) status = { ...status, abLoop: { a: status.abLoop.a, b: audio.currentTime } };
  else status = { ...status, abLoop: null };
  melde();
}
/** #25 Balance (−1..1) / #24 Mono. Mono = Balance-Mitte + beidseitig (StereoPanner
 * kann kein echtes Downmix ohne extra Knoten — ehrlich: Balance neutralisieren). */
export function setzeBalance(v: number) {
  status = { ...status, balance: Math.max(-1, Math.min(1, v)) };
  stelleGraphSicher();
  if (panner) panner.pan.value = status.mono ? 0 : status.balance;
  speichereZustand();
  melde();
}
/** K10 #236: Gym-Lautstärke-Boost (+35 % via WebAudio-Gain — Vorsicht Gehör!). */
export function setzeBoost(an: boolean) {
  boostAn = an;
  stelleGraphSicher();
  if (pGain) pGain.gain.value = an ? 1.35 : 1;
}
export function boostAktiv(): boolean {
  return boostAn;
}
export function setzeMono(an: boolean) {
  status = { ...status, mono: an };
  stelleGraphSicher();
  if (panner) panner.pan.value = an ? 0 : status.balance;
  speichereZustand();
  melde();
}

/* Fokus-Minuten zählen auch beim Player (gemeinsame Statistik mit den Klangwelten). */
function starteMinuten() {
  if (minutenTimer) return;
  minutenTimer = setInterval(() => {
    try { dbStore.update(verbucheFokusMinute()); } catch { /* nie die Wiedergabe brechen */ }
  }, 60_000);
}
function stoppeMinuten() {
  if (minutenTimer) { clearInterval(minutenTimer); minutenTimer = null; }
}

/* Debug-Handle für E2E (Projekt-Muster __redSound). */
declare global {
  interface Window {
    __redPlayer?: {
      status: () => PlayerStatus;
      spieleQueue: (t: PlayerTrack[], ab?: number) => void;
      inQueue: (t: PlayerTrack, n?: boolean) => void;
      pause: () => void; weiter: () => void; stopp: () => void;
      next: () => Promise<void>; sortiere: (v: number, n: number) => void;
    };
  }
}
if (typeof window !== "undefined") {
  window.__redPlayer = {
    status: playerStatus, spieleQueue, inQueue,
    pause: playerPause, weiter: playerWeiter, stopp: playerStopp,
    next: weiterSchalten, sortiere: sortiereQueue,
  };
  stelleZustandHer();
}
