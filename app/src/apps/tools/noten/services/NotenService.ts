/* ============================================================
 * 🎵 RED Noten & Frequenz — Töne, Frequenzen, Stimmen (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Die 12 chromatischen Notennamen (B = englisch H). */
export const NOTEN: string[] = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

/**
 * Zerlegt einen Notennamen wie "A4" oder "C#3" in { index, oktave }.
 * Gibt null bei ungültiger Eingabe zurück.
 */
function parseNote(note: string): { index: number; oktave: number } | null {
  if (typeof note !== "string") return null;
  const m = note.trim().match(/^([A-Ga-g])(#|b)?(-?\d+)$/);
  if (!m) return null;
  const grundName = m[1].toUpperCase();
  const vorzeichen = m[2] ?? "";
  const oktave = Number(m[3]);
  if (!Number.isInteger(oktave)) return null;

  let index = NOTEN.indexOf(grundName);
  if (index < 0) return null;
  if (vorzeichen === "#") index += 1;
  else if (vorzeichen === "b") index -= 1;
  // Wrap in den 0..11-Bereich (z.B. Cb -> B der tieferen Oktave ignorieren wir bewusst nicht)
  index = ((index % 12) + 12) % 12;
  return { index, oktave };
}

/**
 * Wandelt einen Notennamen (Name + Oktave) in seine Frequenz in Hz um.
 * MIDI = (oktave + 1) * 12 + index; f = 440 * 2^((midi - 69) / 12).
 * Gibt null bei ungültiger Eingabe zurück.
 */
export function noteZuFrequenz(note: string): number | null {
  const parsed = parseNote(note);
  if (!parsed) return null;
  const midi = (parsed.oktave + 1) * 12 + parsed.index;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Findet zur gegebenen Frequenz die nächstliegende Note samt Cent-Abweichung.
 * Gibt null bei hz <= 0 zurück.
 */
export function frequenzZuNote(
  hz: number,
): { note: string; frequenz: number; centAbweichung: number } | null {
  if (typeof hz !== "number" || !Number.isFinite(hz) || hz <= 0) return null;
  const midiExakt = 69 + 12 * Math.log2(hz / 440);
  const midi = Math.round(midiExakt);
  const index = ((midi % 12) + 12) % 12;
  const oktave = Math.floor(midi / 12) - 1;
  const name = NOTEN[index] + String(oktave);
  const frequenz = 440 * Math.pow(2, (midi - 69) / 12);
  const centAbweichung = Math.round((midiExakt - midi) * 100);
  return { note: name, frequenz, centAbweichung };
}

/**
 * Verschiebt eine Note um n Halbtöne (positiv = höher, negativ = tiefer).
 * Gibt den neuen Notennamen zurück oder null bei ungültiger Eingabe.
 */
export function transponiere(note: string, halbtoene: number): string | null {
  const parsed = parseNote(note);
  if (!parsed) return null;
  if (!Number.isInteger(halbtoene)) return null;
  const midi = (parsed.oktave + 1) * 12 + parsed.index + halbtoene;
  const index = ((midi % 12) + 12) % 12;
  const oktave = Math.floor(midi / 12) - 1;
  return NOTEN[index] + String(oktave);
}
