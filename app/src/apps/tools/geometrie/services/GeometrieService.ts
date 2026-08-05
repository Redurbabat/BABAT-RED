/* ============================================================
 * 📐 RED Geometrie — Geometrie-Rechner (tools-Domäne).
 * Reine, testbare Formeln: Flächen, Umfang, Volumen, Pythagoras.
 * Praktisch fürs Ausmessen (Baustelle/Handwerk). Kern-Werte gerundet
 * erst in der UI. Kein Speicher.
 * ============================================================ */

export interface FlaecheUmfang { flaeche: number; umfang: number; }
export interface VolumenOberflaeche { volumen: number; oberflaeche: number; }

const ok = (...n: number[]) => n.every((x) => typeof x === "number" && isFinite(x) && x >= 0);

/** Rechteck. */
export function rechteck(laenge: number, breite: number): FlaecheUmfang | null {
  if (!ok(laenge, breite)) return null;
  return { flaeche: laenge * breite, umfang: 2 * (laenge + breite) };
}

/** Kreis (r). */
export function kreis(r: number): FlaecheUmfang | null {
  if (!ok(r)) return null;
  return { flaeche: Math.PI * r * r, umfang: 2 * Math.PI * r };
}

/** Dreieck aus drei Seiten (Heron). Null wenn Dreiecksungleichung verletzt. */
export function dreieck(a: number, b: number, c: number): (FlaecheUmfang & { rechtwinklig: boolean }) | null {
  if (!ok(a, b, c) || a <= 0 || b <= 0 || c <= 0) return null;
  if (a + b <= c || a + c <= b || b + c <= a) return null;
  const s = (a + b + c) / 2;
  const flaeche = Math.sqrt(s * (s - a) * (s - b) * (s - c));
  const seiten = [a, b, c].sort((x, y) => x - y);
  const rechtwinklig = Math.abs(seiten[0] ** 2 + seiten[1] ** 2 - seiten[2] ** 2) < 1e-9;
  return { flaeche, umfang: a + b + c, rechtwinklig };
}

/** Trapez (parallele Seiten a, c; Höhe h). */
export function trapez(a: number, c: number, h: number): number | null {
  if (!ok(a, c, h)) return null;
  return ((a + c) / 2) * h;
}

/** Pythagoras: fehlende Seite berechnen. Genau EINEN Wert 0/leer lassen. */
export function pythagoras(a: number, b: number, c: number): { seite: "a" | "b" | "c"; wert: number } | null {
  const fehltA = !a, fehltB = !b, fehltC = !c;
  const anzahl = [fehltA, fehltB, fehltC].filter(Boolean).length;
  if (anzahl !== 1) return null;
  if (fehltC) { if (!ok(a, b)) return null; return { seite: "c", wert: Math.sqrt(a * a + b * b) }; }
  // Kathete: Hypotenuse muss größer sein
  if (fehltA) { if (!ok(b, c) || c <= b) return null; return { seite: "a", wert: Math.sqrt(c * c - b * b) }; }
  if (!ok(a, c) || c <= a) return null;
  return { seite: "b", wert: Math.sqrt(c * c - a * a) };
}

/** Quader (l, b, h). */
export function quader(l: number, b: number, h: number): VolumenOberflaeche | null {
  if (!ok(l, b, h)) return null;
  return { volumen: l * b * h, oberflaeche: 2 * (l * b + l * h + b * h) };
}

/** Zylinder (r, h). */
export function zylinder(r: number, h: number): VolumenOberflaeche | null {
  if (!ok(r, h)) return null;
  return { volumen: Math.PI * r * r * h, oberflaeche: 2 * Math.PI * r * (r + h) };
}

/** Zahl runden (Anzeige). */
export function r2(n: number, stellen = 2): number {
  const f = 10 ** stellen;
  return Math.round(n * f) / f;
}
