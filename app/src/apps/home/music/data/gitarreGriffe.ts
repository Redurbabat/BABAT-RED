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
];
