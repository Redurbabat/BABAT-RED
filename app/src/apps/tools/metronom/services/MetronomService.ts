/* ============================================================
 * 🎼 RED Metronom — Takt & Tempo (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Wandelt BPM in das Schlag-Intervall in Millisekunden. bpm<=0 -> Infinity. */
export function bpmZuIntervallMs(bpm: number): number {
  if (!Number.isFinite(bpm) || bpm <= 0) return Infinity;
  return 60000 / bpm;
}

/** Wandelt ein Intervall (ms) zurück in BPM. ms<=0 -> 0. */
export function intervallZuBpm(ms: number): number {
  if (!Number.isFinite(ms) || ms <= 0) return 0;
  return 60000 / ms;
}

/**
 * Tap-Tempo: mittelt die letzten <=4 Abstände aus den Zeitstempeln (ms)
 * und leitet daraus die BPM ab. null wenn weniger als 2 Werte.
 * Ergebnis auf ganze BPM gerundet.
 */
export function tapTempo(zeitstempelMs: number[]): number | null {
  if (!Array.isArray(zeitstempelMs) || zeitstempelMs.length < 2) return null;
  // Abstände zwischen aufeinanderfolgenden Taps.
  const abstaende: number[] = [];
  for (let i = 1; i < zeitstempelMs.length; i++) {
    abstaende.push(zeitstempelMs[i] - zeitstempelMs[i - 1]);
  }
  // Nur die letzten 4 Abstände verwenden.
  const letzte = abstaende.slice(-4);
  const summe = letzte.reduce((a, b) => a + b, 0);
  const mittel = summe / letzte.length;
  if (!Number.isFinite(mittel) || mittel <= 0) return null;
  return Math.round(60000 / mittel);
}

/** Begrenzt BPM auf [30,300] und rundet auf ganze Zahl. */
export function klemmeBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return 30;
  return Math.round(Math.max(30, Math.min(300, bpm)));
}

/** true, wenn der Schlag betont ist (Betonung auf Takt-1: schlag % schlaegeProTakt === 0). */
export function istBetont(schlag: number, schlaegeProTakt: number): boolean {
  if (!Number.isFinite(schlaegeProTakt) || schlaegeProTakt <= 0) return false;
  return schlag % schlaegeProTakt === 0;
}
