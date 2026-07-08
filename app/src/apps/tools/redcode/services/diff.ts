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

/** Längste gemeinsame Teilfolge über Zeilen → kompakter Diff. */
export function zeilenDiff(alt: string, neu: string): DiffZeile[] {
  const a = alt.split("\n");
  const b = neu.split("\n");
  const n = a.length;
  const m = b.length;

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
