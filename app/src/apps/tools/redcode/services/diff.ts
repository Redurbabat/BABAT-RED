/* ============================================================
 * ➕➖ Zeilen-Diff (rein, testbar) — LCS-basiert, ohne externe Lib.
 * Liefert eine Sequenz von Zeilen mit Markierung gleich/hinzu/weg.
 * Bewusst schlicht (Zeilengranular) — reicht für die Editor-Vorschau.
 * ============================================================ */

export type DiffArt = "gleich" | "hinzu" | "weg";
export interface DiffZeile {
  art: DiffArt;
  text: string;
  altNr?: number;
  neuNr?: number;
}

/** Obergrenze für die LCS-Matrix (≈ 2000×2000 Zeilen). Darüber würde die volle
 * (n+1)×(m+1)-Matrix bei großen Dateien den Editor einfrieren / OOM auslösen —
 * dann greift der leichte Präfix/Suffix-Fallback (grossDiff, O(n+m) Speicher). */
export const MAX_LCS_ZELLEN = 4_000_000;

/** Längste gemeinsame Teilfolge über Zeilen → kompakter Diff. */
export function zeilenDiff(alt: string, neu: string): DiffZeile[] {
  const a = alt.split("\n");
  const b = neu.split("\n");
  const n = a.length;
  const m = b.length;

  // Schutz vor OOM/Freeze bei sehr großen Dateien: leichter Fallback statt voller Matrix.
  if ((n + 1) * (m + 1) > MAX_LCS_ZELLEN) return grossDiff(a, b);

  // LCS-Tabelle
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const out: DiffZeile[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ art: "gleich", text: a[i], altNr: i + 1, neuNr: j + 1 });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      out.push({ art: "weg", text: a[i], altNr: i + 1 });
      i++;
    } else {
      out.push({ art: "hinzu", text: b[j], neuNr: j + 1 });
      j++;
    }
  }
  while (i < n) out.push({ art: "weg", text: a[i], altNr: ++i });
  while (j < m) out.push({ art: "hinzu", text: b[j], neuNr: ++j });
  return out;
}

/** Leichter Diff für sehr große Dateien (kein O(n·m)-Speicher): gemeinsamer Präfix +
 * gemeinsamer Suffix, die abweichende Mitte als weg (alt) + hinzu (neu). Rein O(n+m).
 * Nicht so kompakt wie echtes LCS, aber usable und ohne Freeze/OOM. */
function grossDiff(a: string[], b: string[]): DiffZeile[] {
  const n = a.length;
  const m = b.length;
  let p = 0;
  const maxP = Math.min(n, m);
  while (p < maxP && a[p] === b[p]) p++;
  let sa = n - 1;
  let sb = m - 1;
  while (sa >= p && sb >= p && a[sa] === b[sb]) { sa--; sb--; }

  const out: DiffZeile[] = [];
  for (let k = 0; k < p; k++) out.push({ art: "gleich", text: a[k], altNr: k + 1, neuNr: k + 1 });
  for (let k = p; k <= sa; k++) out.push({ art: "weg", text: a[k], altNr: k + 1 });
  for (let k = p; k <= sb; k++) out.push({ art: "hinzu", text: b[k], neuNr: k + 1 });
  const suffix = n - 1 - sa; // == m - 1 - sb
  for (let k = 0; k < suffix; k++) {
    const ai = sa + 1 + k;
    const bj = sb + 1 + k;
    out.push({ art: "gleich", text: a[ai], altNr: ai + 1, neuNr: bj + 1 });
  }
  return out;
}

/** Zusammenfassung (+/- Zeilen) für Labels. */
export function diffStatistik(zeilen: DiffZeile[]): { hinzu: number; weg: number } {
  let hinzu = 0;
  let weg = 0;
  for (const z of zeilen) {
    if (z.art === "hinzu") hinzu++;
    else if (z.art === "weg") weg++;
  }
  return { hinzu, weg };
}
