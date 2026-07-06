/* 🎨 Gemeinsame Canvas-Helfer (Konstitution Regel 6: keine Duplikate).
 * EINE Quelle für die deterministischen Bausteine aller Canvas-Engines
 * (Universum-Graph, Gargantua, Realm, Wortuniversum, Wissenskarte). */

/** Deterministischer FNV-1a-Hash → [0, 1). Kein Zufall: gleiche Eingabe,
 * gleiche Position — Grundlage aller reproduzierbaren Layouts. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

/** Zeitbasierter Glättungsfaktor für Kamera-/Positions-Lerp:
 * fps-unabhängig (`1 − basis^(dt/16.7)`), damit Animationen auf langsamen
 * Geräten (SwiftShader!) gleich schnell konvergieren. basis: 0.9 = straffer,
 * 0.92 = weicher. */
export function glaettung(dt: number, basis = 0.92): number {
  return 1 - Math.pow(basis, dt / 16.7);
}
