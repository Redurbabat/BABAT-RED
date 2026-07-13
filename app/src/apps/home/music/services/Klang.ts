import { noteZuFreq, type Note } from "./Musiktheorie";

/* ============================================================
 * 🔊 Klang — gemeinsame Web-Audio-Wiedergabe für Theorie/Akkordfolgen.
 * Synthetisierte Töne (Dreieck-Oszillator), lizenzfrei & offline.
 * EINE Quelle für Ton-/Akkord-Wiedergabe (Regel: wiederverwenden vor neu).
 * ============================================================ */

let ctx: AudioContext | null = null;
function ac(): AudioContext { return (ctx = ctx ?? new AudioContext()); }

function ton(freq: number, t0: number, dauer: number, spitze = 0.18) {
  const c = ac();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(spitze, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osc.connect(gain); gain.connect(c.destination);
  osc.start(t0); osc.stop(t0 + dauer + 0.05);
}

/** Einzeltöne nacheinander (arpeggio) oder als Block. */
export function spieleNoten(toene: Note[], arpeggio: boolean, oktave = 4) {
  const start = ac().currentTime + 0.02;
  const dauer = arpeggio ? 0.28 : 0.9;
  toene.forEach((t, i) => ton(noteZuFreq(t, oktave), arpeggio ? start + i * dauer : start, dauer));
}

/** Frequenzfolge nacheinander (für Gehörbildung/Intervalle). */
export function spieleFreqFolge(freqs: number[], proTon = 0.7) {
  const start = ac().currentTime + 0.05;
  freqs.forEach((f, i) => ton(f, start + i * proTon, proTon));
}

/** Akkordfolge: jeder Akkord als Block, `proAkkord` Sekunden Abstand. */
export function spieleAkkorde(liste: Note[][], proAkkord = 0.85, oktave = 4) {
  const start = ac().currentTime + 0.05;
  liste.forEach((toene, ci) => {
    toene.forEach((t) => ton(noteZuFreq(t, oktave), start + ci * proAkkord, proAkkord * 0.95, 0.15));
  });
}
