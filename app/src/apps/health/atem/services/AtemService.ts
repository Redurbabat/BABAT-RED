/* ============================================================
 * 🧘 RED Atem — Atem-Übungen (health-Domäne).
 * Reine, testbare Muster- und Phasen-Logik. Kein Speicher.
 * Die laufende Animation steuert der Component.
 * ============================================================ */

export type PhasenArt = "ein" | "haltenVoll" | "aus" | "haltenLeer";
export interface Phase { art: PhasenArt; sekunden: number; }
export interface AtemMuster {
  id: string;
  name: string;
  beschreibung: string;
  phasen: Phase[];
  standardZyklen: number;
}

export const PHASEN_LABEL: Record<PhasenArt, string> = {
  ein: "Einatmen",
  haltenVoll: "Halten",
  aus: "Ausatmen",
  haltenLeer: "Halten",
};

/** Kuratierte Atem-Muster (Sekunden je Phase). 0-Sekunden-Phasen werden entfernt. */
export const ATEM_MUSTER: AtemMuster[] = [
  { id: "box", name: "Box-Atmung (4-4-4-4)", beschreibung: "Ruhe & Fokus — gleich lange Phasen.",
    phasen: [{ art: "ein", sekunden: 4 }, { art: "haltenVoll", sekunden: 4 }, { art: "aus", sekunden: 4 }, { art: "haltenLeer", sekunden: 4 }], standardZyklen: 6 },
  { id: "478", name: "4-7-8 (Entspannung)", beschreibung: "Zum Runterkommen und Einschlafen.",
    phasen: [{ art: "ein", sekunden: 4 }, { art: "haltenVoll", sekunden: 7 }, { art: "aus", sekunden: 8 }], standardZyklen: 4 },
  { id: "koherenz", name: "Kohärenz (5-5)", beschreibung: "Gleichmässig ein und aus — Herzratenvariabilität.",
    phasen: [{ art: "ein", sekunden: 5 }, { art: "aus", sekunden: 5 }], standardZyklen: 10 },
  { id: "energie", name: "Energie (6-0-2)", beschreibung: "Langes Ein, kurzes Aus — wach werden.",
    phasen: [{ art: "ein", sekunden: 6 }, { art: "aus", sekunden: 2 }], standardZyklen: 8 },
  { id: "tief", name: "Tief & langsam (4-2-6)", beschreibung: "Beruhigend, längeres Ausatmen.",
    phasen: [{ art: "ein", sekunden: 4 }, { art: "haltenVoll", sekunden: 2 }, { art: "aus", sekunden: 6 }], standardZyklen: 6 },
];

export function musterVonId(id: string): AtemMuster {
  return ATEM_MUSTER.find((m) => m.id === id) ?? ATEM_MUSTER[0];
}

/** Nutzbare Phasen eines Musters (0-Sekunden-Phasen entfernt). */
export function aktivePhasen(muster: AtemMuster): Phase[] {
  return muster.phasen.filter((p) => p.sekunden > 0);
}

/** Sekunden eines Zyklus. */
export function zyklusSekunden(muster: AtemMuster): number {
  return aktivePhasen(muster).reduce((a, p) => a + p.sekunden, 0);
}

/** Gesamtdauer in Sekunden für `zyklen` Durchläufe. */
export function gesamtSekunden(muster: AtemMuster, zyklen: number): number {
  return zyklusSekunden(muster) * Math.max(0, Math.floor(zyklen));
}

/** mm:ss-Formatierung für Sekunden. */
export function mmss(sekunden: number): string {
  const s = Math.max(0, Math.round(sekunden));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Ziel-Skalierung des Atem-Kreises für eine Phase (0 = klein/leer, 1 = gross/voll).
 * Einatmen 0→1, Ausatmen 1→0, Halten-voll = 1, Halten-leer = 0.
 */
export function skalaZiel(art: PhasenArt): number {
  if (art === "ein" || art === "haltenVoll") return 1;
  return 0; // aus, haltenLeer
}
