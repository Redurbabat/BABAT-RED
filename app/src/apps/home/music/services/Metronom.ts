/* ============================================================
 * 🥁 Metronom (MEGA-500 K12 #283) — synthetisierte Klicks (Web Audio,
 * lizenzfrei), Lookahead-Scheduler für stabiles Timing, Akzent auf der 1.
 * Beat-Zeitstempel (performance.now) werden fürs Beat-Tap-Spiel (#453)
 * mitgeführt. Singleton außerhalb React (Muster SoundEngine).
 * ============================================================ */

export interface MetronomStatus {
  laeuft: boolean;
  bpm: number;
  schlag: number;       // 0..(taktart-1) für die UI-Anzeige
  taktart: number;      // Schläge pro Takt (Akzent auf der 1) — 2/3/4/6
  unterteilung: number; // Klicks pro Schlag: 1=Viertel, 2=Achtel, 3=Triole, 4=Sechzehntel
  swing: number;        // 0…0.6 Swing-Anteil (verzögert die „und"-Achtel)
  akzent: boolean;      // erste Zählzeit betonen?
  lautstaerke: number;  // 0…1 Gesamtlautstärke
}

/** Swing-Offset (Sekunden) für den u-ten Sub-Klick eines Schlags (rein, testbar). */
export function swingOffset(u: number, unterteilung: number, proSchlag: number, swing: number): number {
  // Swing verzögert nur die geraden Achtel (Off-Beat bei Achtel-Unterteilung).
  if (unterteilung !== 2 || u % 2 === 0 || swing <= 0) return 0;
  return (proSchlag / 2) * Math.min(0.6, swing);
}

/** Anzahl Sub-Klicks je Schlag, klemmt auf 1–4. */
export function klemmUnterteilung(n: number): number {
  return Math.max(1, Math.min(4, Math.round(n)));
}

type Listener = (s: MetronomStatus) => void;

let ctx: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let naechsterSchlagZeit = 0; // AudioContext-Zeit
let schlagNr = 0;
let status: MetronomStatus = { laeuft: false, bpm: 100, schlag: 0, taktart: 4, unterteilung: 1, swing: 0, akzent: true, lautstaerke: 1 };
const listeners = new Set<Listener>();
/** Beat-Zeitstempel (performance.now, letzte 16) — fürs Tap-Spiel. */
const beatZeiten: number[] = [];

function melde() {
  const snap = { ...status };
  listeners.forEach((l) => l(snap));
}
export function metronomSubscribe(l: Listener): () => void {
  listeners.add(l);
  l({ ...status });
  return () => listeners.delete(l);
}
export function metronomStatus(): MetronomStatus {
  return { ...status };
}
export function letzteBeatZeiten(): number[] {
  return [...beatZeiten];
}

function klick(zeit: number, akzent: boolean) {
  if (!ctx) return;
  const betont = akzent && status.akzent;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = betont ? 1600 : 1000;
  gain.gain.setValueAtTime((betont ? 0.5 : 0.3) * status.lautstaerke, zeit);
  gain.gain.exponentialRampToValueAtTime(0.001, zeit + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(zeit);
  osc.stop(zeit + 0.06);
}

/** Leiser, höher liegender Zwischen-Klick für Unterteilungen (Achtel/Triolen …). */
function subKlick(zeit: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 2000;
  gain.gain.setValueAtTime(0.14 * status.lautstaerke, zeit);
  gain.gain.exponentialRampToValueAtTime(0.001, zeit + 0.03);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(zeit);
  osc.stop(zeit + 0.04);
}

/** Lookahead-Scheduler (klassisches Web-Audio-Muster): plant 0,2 s voraus. */
function plane() {
  if (!ctx) return;
  const proSchlag = 60 / status.bpm;
  const takt = status.taktart;
  const unter = status.unterteilung;
  while (naechsterSchlagZeit < ctx.currentTime + 0.2) {
    const akzent = schlagNr % takt === 0;
    klick(naechsterSchlagZeit, akzent);
    // Zwischen-Klicks (Achtel/Triolen/Sechzehntel) — leiser, kein Akzent, mit Swing.
    for (let u = 1; u < unter; u++) {
      const subZeit = naechsterSchlagZeit + (proSchlag * u) / unter + swingOffset(u, unter, proSchlag, status.swing);
      if (subZeit < ctx.currentTime + 0.2) subKlick(subZeit);
    }
    // performance.now-Zeitstempel des Schlags (fürs Tap-Spiel)
    const deltaMs = (naechsterSchlagZeit - ctx.currentTime) * 1000;
    beatZeiten.push(performance.now() + deltaMs);
    if (beatZeiten.length > 16) beatZeiten.shift();
    const nr = schlagNr % takt;
    const anzeige = setTimeout(() => { status = { ...status, schlag: nr }; melde(); }, Math.max(0, deltaMs));
    void anzeige;
    schlagNr++;
    naechsterSchlagZeit += proSchlag;
  }
}

export function metronomStart(bpm?: number) {
  if (bpm) status = { ...status, bpm: klemmBpm(bpm) };
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  if (timer) clearInterval(timer);
  schlagNr = 0;
  beatZeiten.length = 0;
  naechsterSchlagZeit = ctx.currentTime + 0.1;
  timer = setInterval(plane, 100);
  status = { ...status, laeuft: true };
  melde();
}

export function metronomStopp() {
  if (timer) { clearInterval(timer); timer = null; }
  status = { ...status, laeuft: false, schlag: 0 };
  melde();
}

export function metronomBpm(bpm: number) {
  status = { ...status, bpm: klemmBpm(bpm) };
  melde();
}

/** Taktart setzen (Schläge pro Takt, 2–12). Der laufende Zähler wird neu ausgerichtet. */
export function metronomTaktart(n: number) {
  const takt = Math.max(2, Math.min(12, Math.round(n)));
  schlagNr = 0; // die nächste 1 fällt auf den Akzent
  status = { ...status, taktart: takt, schlag: 0 };
  melde();
}

/** Unterteilung setzen (1=Viertel, 2=Achtel, 3=Triole, 4=Sechzehntel). */
export function metronomUnterteilung(n: number) {
  status = { ...status, unterteilung: klemmUnterteilung(n) };
  melde();
}

/** Swing-Anteil setzen (0…0.6). Wirkt auf die Achtel-Unterteilung. */
export function metronomSwing(n: number) {
  status = { ...status, swing: Math.max(0, Math.min(0.6, n)) };
  melde();
}

export interface Groove { id: string; name: string; taktart: number; unterteilung: number; swing: number }
export const GROOVES: Groove[] = [
  { id: "gerade", name: "Gerade 4/4", taktart: 4, unterteilung: 1, swing: 0 },
  { id: "rock", name: "Rock (Achtel)", taktart: 4, unterteilung: 2, swing: 0 },
  { id: "shuffle", name: "Shuffle (Swing)", taktart: 4, unterteilung: 2, swing: 0.35 },
  { id: "walzer", name: "Walzer 3/4", taktart: 3, unterteilung: 1, swing: 0 },
  { id: "marsch", name: "Marsch 2/4", taktart: 2, unterteilung: 2, swing: 0 },
  { id: "sechs", name: "6/8", taktart: 6, unterteilung: 1, swing: 0 },
];

/** Akzent auf der ersten Zählzeit an-/ausschalten. */
export function metronomAkzent(an: boolean) {
  status = { ...status, akzent: an };
  melde();
}
/** Gesamtlautstärke setzen (0…1). */
export function metronomLautstaerke(v: number) {
  status = { ...status, lautstaerke: Math.max(0, Math.min(1, v)) };
  melde();
}

export interface MetronomPreset { name: string; bpm: number; taktart: number; unterteilung: number; swing: number }
const PRESET_KEY = "redOs.metronomPresets";

/** Gespeicherte eigene Metronom-Presets (localStorage). */
export function metronomPresets(): MetronomPreset[] {
  try { const v = JSON.parse(localStorage.getItem(PRESET_KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
/** Aktuelle Einstellung als Preset speichern (Name dedupliziert); gibt die neue Liste zurück. */
export function speicherePreset(name: string): MetronomPreset[] {
  const n = name.trim();
  if (!n) return metronomPresets();
  const p: MetronomPreset = { name: n, bpm: status.bpm, taktart: status.taktart, unterteilung: status.unterteilung, swing: status.swing };
  const liste = [p, ...metronomPresets().filter((x) => x.name !== n)].slice(0, 12);
  try { localStorage.setItem(PRESET_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}
export function loeschePreset(name: string): MetronomPreset[] {
  const liste = metronomPresets().filter((x) => x.name !== name);
  try { localStorage.setItem(PRESET_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}
/** Ein Preset anwenden (alle Parameter setzen). */
export function wendePresetAn(p: MetronomPreset) {
  schlagNr = 0;
  status = { ...status, bpm: klemmBpm(p.bpm), taktart: Math.max(2, Math.min(12, p.taktart)), unterteilung: klemmUnterteilung(p.unterteilung), swing: Math.max(0, Math.min(0.6, p.swing)), schlag: 0 };
  melde();
}

/** Groove-Preset anwenden (Taktart + Unterteilung + Swing gemeinsam). */
export function metronomGroove(id: string) {
  const g = GROOVES.find((x) => x.id === id);
  if (!g) return;
  schlagNr = 0;
  status = { ...status, taktart: g.taktart, unterteilung: g.unterteilung, swing: g.swing, schlag: 0 };
  melde();
}

function klemmBpm(bpm: number): number {
  return Math.max(40, Math.min(220, Math.round(bpm)));
}

/** Italienische Tempo-Bezeichnung zu einem BPM-Wert (reine Funktion, testbar). */
export function tempoName(bpm: number): string {
  if (bpm < 60) return "Largo";
  if (bpm < 76) return "Adagio";
  if (bpm < 108) return "Andante";
  if (bpm < 120) return "Moderato";
  if (bpm < 168) return "Allegro";
  if (bpm < 200) return "Presto";
  return "Prestissimo";
}

/** Tap-Tempo (reine Funktion, testbar): Zeitstempel (ms) → BPM oder null. */
export function tapTempo(taps: number[]): number | null {
  if (taps.length < 3) return null;
  const letzte = taps.slice(-6); // die letzten Taps zählen
  const abstaende: number[] = [];
  for (let i = 1; i < letzte.length; i++) abstaende.push(letzte[i] - letzte[i - 1]);
  const gueltig = abstaende.filter((a) => a > 240 && a < 2000); // 30–250 BPM plausibel
  if (gueltig.length < 2) return null;
  const mittel = gueltig.reduce((s, a) => s + a, 0) / gueltig.length;
  return klemmBpm(60000 / mittel);
}

/** Beat-Tap-Spiel (#453, reine Funktion): Tap-Offsets zu den Beats → Wertung. */
export function tapGenauigkeit(tapZeit: number, beats: number[]): number | null {
  if (!beats.length) return null;
  let best = Infinity;
  for (const b of beats) best = Math.min(best, Math.abs(tapZeit - b));
  return best === Infinity ? null : Math.round(best);
}
