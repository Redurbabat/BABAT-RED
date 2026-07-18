/* ============================================================
 * 🎨 Widerstands-Farbcode — standardisierter Decoder (IEC 60062).
 * Wandelt 4 oder 5 Farbringe in Widerstandswert + Toleranz um.
 * Reine Nachschlage-/Rechenlogik ohne DOM — Muster wie ipSchutz.
 * ============================================================ */

/** Signifikante Ziffer je Farbe (0–9). */
export const FARB_ZIFFER: Record<string, number> = {
  schwarz: 0, braun: 1, rot: 2, orange: 3, gelb: 4,
  gruen: 5, blau: 6, violett: 7, grau: 8, weiss: 9,
};

/** Multiplikator (×10^n) je Farbe — inkl. Gold/Silber für kleine Werte. */
export const FARB_MULTI: Record<string, number> = {
  schwarz: 1, braun: 10, rot: 100, orange: 1e3, gelb: 1e4,
  gruen: 1e5, blau: 1e6, violett: 1e7, grau: 1e8, weiss: 1e9,
  gold: 0.1, silber: 0.01,
};

/** Toleranz in % je Farbe (Toleranzring). */
export const FARB_TOLERANZ: Record<string, number> = {
  braun: 1, rot: 2, gruen: 0.5, blau: 0.25, violett: 0.1, grau: 0.05,
  gold: 5, silber: 10,
};

export interface FarbMeta { id: string; name: string; hex: string; hell?: boolean }

/** Anzeige-Metadaten (Reihenfolge = physikalische Farbfolge 0…9, dann Gold/Silber). */
export const FARBEN: FarbMeta[] = [
  { id: "schwarz", name: "Schwarz", hex: "#20242a" },
  { id: "braun", name: "Braun", hex: "#7a4a29" },
  { id: "rot", name: "Rot", hex: "#b5443b" },
  { id: "orange", name: "Orange", hex: "#c47a37" },
  { id: "gelb", name: "Gelb", hex: "#cbb35a", hell: true },
  { id: "gruen", name: "Grün", hex: "#3fb950" },
  { id: "blau", name: "Blau", hex: "#4271a8" },
  { id: "violett", name: "Violett", hex: "#8a5fa8" },
  { id: "grau", name: "Grau", hex: "#8fa5ae" },
  { id: "weiss", name: "Weiss", hex: "#d8dbdf", hell: true },
  { id: "gold", name: "Gold", hex: "#c9a76a", hell: true },
  { id: "silber", name: "Silber", hex: "#b3b8bd", hell: true },
];

/** Farben, die als Ziffernring gültig sind (0–9). */
export const ZIFFER_FARBEN = FARBEN.filter((f) => FARB_ZIFFER[f.id] !== undefined);
/** Farben, die als Multiplikatorring gültig sind. */
export const MULTI_FARBEN = FARBEN.filter((f) => FARB_MULTI[f.id] !== undefined);
/** Farben, die als Toleranzring gültig sind. */
export const TOLERANZ_FARBEN = FARBEN.filter((f) => FARB_TOLERANZ[f.id] !== undefined);

/** Zahl auf max. 3 Nachkommastellen kürzen, ohne überflüssige Nullen. */
function trimZahl(n: number): string {
  return parseFloat(n.toFixed(3)).toString();
}

/** Ohm-Wert mit passendem Präfix (Ω / kΩ / MΩ / GΩ) formatieren. */
export function formatOhm(ohm: number): string {
  if (ohm >= 1e9) return `${trimZahl(ohm / 1e9)} GΩ`;
  if (ohm >= 1e6) return `${trimZahl(ohm / 1e6)} MΩ`;
  if (ohm >= 1e3) return `${trimZahl(ohm / 1e3)} kΩ`;
  return `${trimZahl(ohm)} Ω`;
}

export interface FarbcodeErgebnis {
  ohm: number;        // Widerstandswert in Ohm
  toleranz: number;   // ± in %
  anzeige: string;    // z. B. "4.7 kΩ ±5%"
  min: number;        // untere Toleranzgrenze in Ohm
  max: number;        // obere Toleranzgrenze in Ohm
  baender: number;    // 4 | 5
}

/**
 * Dekodiert 4 oder 5 Farbringe (Farb-IDs von links) → Widerstandswert.
 * 4 Ringe: Ziffer, Ziffer, Multiplikator, Toleranz.
 * 5 Ringe: Ziffer, Ziffer, Ziffer, Multiplikator, Toleranz.
 * Ungültige Ring-Kombination → null.
 */
export function farbcodeDecode(farben: string[]): FarbcodeErgebnis | null {
  const n = farben.length;
  if (n !== 4 && n !== 5) return null;
  const zifferAnzahl = n === 4 ? 2 : 3;

  let zahl = 0;
  for (let i = 0; i < zifferAnzahl; i++) {
    const z = FARB_ZIFFER[farben[i]];
    if (z === undefined) return null;
    zahl = zahl * 10 + z;
  }
  const multi = FARB_MULTI[farben[zifferAnzahl]];
  if (multi === undefined) return null;
  const toleranz = FARB_TOLERANZ[farben[n - 1]];
  if (toleranz === undefined) return null;

  const ohm = zahl * multi;
  return {
    ohm,
    toleranz,
    anzeige: `${formatOhm(ohm)} ±${toleranz}%`,
    min: ohm * (1 - toleranz / 100),
    max: ohm * (1 + toleranz / 100),
    baender: n,
  };
}

/** E12-Normreihe (Vorzugswerte je Dekade). */
export const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

export interface E12Ergebnis {
  wert: number;    // nächster E12-Wert in Ohm
  anzeige: string; // formatiert
  istNorm: boolean; // ohm entspricht (≤ 0,5 %) einem E12-Wert
}

/** Nächsten E12-Normwert zu einem Ohm-Wert finden (für Plausibilitäts-Check). */
export function naechsterE12(ohm: number): E12Ergebnis | null {
  if (!(ohm > 0) || !isFinite(ohm)) return null;
  const dekade = Math.floor(Math.log10(ohm));
  let best = E12[0] * Math.pow(10, dekade);
  for (let d = dekade - 1; d <= dekade + 1; d++) {
    for (const v of E12) {
      const kand = v * Math.pow(10, d);
      if (Math.abs(kand - ohm) < Math.abs(best - ohm)) best = kand;
    }
  }
  return {
    wert: best,
    anzeige: formatOhm(best),
    istNorm: Math.abs(best - ohm) <= ohm * 0.005,
  };
}
