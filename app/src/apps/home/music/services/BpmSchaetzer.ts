/* ============================================================
 * 🥁 BPM-Schätzer (MEGA-500 K5 #119) — reine Funktion, unit-testbar.
 * Autokorrelation über die Amplituden-Hüllkurve (feste Abtastrate in fps).
 * EHRLICH: eine Schätzung für gleichmäßige Beats — kein Profi-Analyzer.
 * ============================================================ */

/** Hüllkurve (Amplitude je Frame) + Frames/Sekunde → BPM-Schätzung oder null. */
export function schaetzeBpm(huellkurve: number[], fps: number): { bpm: number; staerke: number } | null {
  const n = huellkurve.length;
  if (n < fps * 4) return null; // mindestens ~4 s Material
  // Mittelwert abziehen (nur die Schwankung zählt)
  const mittel = huellkurve.reduce((s, v) => s + v, 0) / n;
  const x = huellkurve.map((v) => v - mittel);
  const energie = x.reduce((s, v) => s + v * v, 0);
  if (energie < 1e-6) return null; // praktisch konstant — kein Beat

  // Autokorrelation für Lags im Bereich 60–180 BPM
  const minLag = Math.max(2, Math.round((60 / 180) * fps));
  const maxLag = Math.min(n - 2, Math.round((60 / 60) * fps));
  let bestLag = 0;
  let bestWert = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i + lag < n; i++) s += x[i] * x[i + lag];
    const norm = s / energie;
    if (norm > bestWert) { bestWert = norm; bestLag = lag; }
  }
  if (!bestLag || bestWert < 0.25) return null; // zu unregelmäßig
  return { bpm: Math.round((60 * fps) / bestLag), staerke: Math.min(1, bestWert) };
}
