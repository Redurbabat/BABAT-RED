/* ============================================================
 * 🎸 Gängige offene Gitarrengriffe (Standard-Stimmung E A D G B e).
 * `buende`: pro Saite (tief→hoch) der Bund; null = gedämpft/nicht gespielt,
 * 0 = Leersaite. Die Töne werden im Test gegen den Akkordnamen verifiziert.
 * ============================================================ */
export interface GitarreGriff { name: string; symbol: string; buende: (number | null)[] }

export const GITARRE_GRIFFE: GitarreGriff[] = [
  { name: "C-Dur", symbol: "C", buende: [null, 3, 2, 0, 1, 0] },
  { name: "G-Dur", symbol: "G", buende: [3, 2, 0, 0, 0, 3] },
  { name: "D-Dur", symbol: "D", buende: [null, null, 0, 2, 3, 2] },
  { name: "A-Dur", symbol: "A", buende: [null, 0, 2, 2, 2, 0] },
  { name: "E-Dur", symbol: "E", buende: [0, 2, 2, 1, 0, 0] },
  { name: "A-Moll", symbol: "Am", buende: [null, 0, 2, 2, 1, 0] },
  { name: "E-Moll", symbol: "Em", buende: [0, 2, 2, 0, 0, 0] },
  { name: "D-Moll", symbol: "Dm", buende: [null, null, 0, 2, 3, 1] },
  { name: "F-Dur (Barré)", symbol: "F", buende: [1, 3, 3, 2, 1, 1] },
  { name: "G7", symbol: "G7", buende: [3, 2, 0, 0, 0, 1] },
  /* ===== Inhalts-Welle L15 (2026-07-19): 15 weitere Standard-Griffe —
   * Septakkorde, Moll7, sus-Akkorde, Barré Bm und Powerchords.
   * Jeder Griff wird im Test gegen die Musiktheorie verifiziert. ===== */
  { name: "A7", symbol: "A7", buende: [null, 0, 2, 0, 2, 0] },
  { name: "D7", symbol: "D7", buende: [null, null, 0, 2, 1, 2] },
  { name: "E7", symbol: "E7", buende: [0, 2, 0, 1, 0, 0] },
  { name: "H7 (B7)", symbol: "B7", buende: [null, 2, 1, 2, 0, 2] },
  { name: "Cadd9", symbol: "Cadd9", buende: [null, 3, 2, 0, 3, 0] },
  { name: "Fmaj7", symbol: "Fmaj7", buende: [null, null, 3, 2, 1, 0] },
  { name: "A-Moll7", symbol: "Am7", buende: [null, 0, 2, 0, 1, 0] },
  { name: "E-Moll7", symbol: "Em7", buende: [0, 2, 0, 0, 0, 0] },
  { name: "D-Moll7", symbol: "Dm7", buende: [null, null, 0, 2, 1, 1] },
  { name: "Asus2", symbol: "Asus2", buende: [null, 0, 2, 2, 0, 0] },
  { name: "Asus4", symbol: "Asus4", buende: [null, 0, 2, 2, 3, 0] },
  { name: "Dsus4", symbol: "Dsus4", buende: [null, null, 0, 2, 3, 3] },
  { name: "H-Moll (Barré)", symbol: "Bm", buende: [null, 2, 4, 4, 3, 2] },
  { name: "E5 (Powerchord)", symbol: "E5", buende: [0, 2, 2, null, null, null] },
  { name: "A5 (Powerchord)", symbol: "A5", buende: [null, 0, 2, 2, null, null] },
];
