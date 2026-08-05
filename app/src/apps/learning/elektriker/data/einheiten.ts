/* ============================================================
 * 🔁 Einheiten-Umrechner — elektrotechnische Größen.
 * Lineare Umrechnung über Basis-Faktoren (Strom, Spannung,
 * Leistung, Energie) + Normreihe für Leiterquerschnitte.
 * Reine Rechen-/Nachschlagelogik ohne DOM — Muster wie ipSchutz/farbcode.
 * ============================================================ */

export interface Einheit {
  id: string;     // technische Kennung, z. B. "mA"
  name: string;   // Anzeigename inkl. Symbol
  faktor: number; // Wert in Basiseinheit = wert × faktor
}

export interface EinheitKategorie {
  id: string;            // "strom" | "spannung" | ...
  label: string;         // "Strom"
  symbol: string;        // Formelzeichen, z. B. "I"
  basis: string;         // Basiseinheit-Id
  einheiten: Einheit[];
}

/** Alle umrechenbaren Kategorien mit ihren Einheiten (Faktor = Wert in Basiseinheit). */
export const KATEGORIEN: EinheitKategorie[] = [
  {
    id: "strom", label: "Strom", symbol: "I", basis: "A",
    einheiten: [
      { id: "uA", name: "Mikroampere (µA)", faktor: 1e-6 },
      { id: "mA", name: "Milliampere (mA)", faktor: 1e-3 },
      { id: "A", name: "Ampere (A)", faktor: 1 },
      { id: "kA", name: "Kiloampere (kA)", faktor: 1e3 },
    ],
  },
  {
    id: "spannung", label: "Spannung", symbol: "U", basis: "V",
    einheiten: [
      { id: "uV", name: "Mikrovolt (µV)", faktor: 1e-6 },
      { id: "mV", name: "Millivolt (mV)", faktor: 1e-3 },
      { id: "V", name: "Volt (V)", faktor: 1 },
      { id: "kV", name: "Kilovolt (kV)", faktor: 1e3 },
    ],
  },
  {
    id: "leistung", label: "Leistung", symbol: "P", basis: "W",
    einheiten: [
      { id: "mW", name: "Milliwatt (mW)", faktor: 1e-3 },
      { id: "W", name: "Watt (W)", faktor: 1 },
      { id: "kW", name: "Kilowatt (kW)", faktor: 1e3 },
      { id: "MW", name: "Megawatt (MW)", faktor: 1e6 },
    ],
  },
  {
    id: "energie", label: "Energie", symbol: "W", basis: "J",
    einheiten: [
      { id: "J", name: "Joule (J)", faktor: 1 },
      { id: "Ws", name: "Wattsekunde (Ws)", faktor: 1 },
      { id: "Wh", name: "Wattstunde (Wh)", faktor: 3600 },
      { id: "kWh", name: "Kilowattstunde (kWh)", faktor: 3.6e6 },
      { id: "MJ", name: "Megajoule (MJ)", faktor: 1e6 },
    ],
  },
];

/** Kategorie per Id finden. */
export function findeKategorie(id: string): EinheitKategorie | undefined {
  return KATEGORIEN.find((k) => k.id === id);
}

/** Einheit innerhalb einer Kategorie per Id finden. */
export function findeEinheit(kat: EinheitKategorie, id: string): Einheit | undefined {
  return kat.einheiten.find((e) => e.id === id);
}

/**
 * Rechnet einen Wert von einer Einheit in eine andere derselben Kategorie um.
 * Ergebnis = wert × (vonFaktor / nachFaktor). Ungültige Eingabe → null.
 */
export function konvertiere(kategorieId: string, wert: number, vonId: string, nachId: string): number | null {
  if (isNaN(wert) || !isFinite(wert)) return null;
  const kat = findeKategorie(kategorieId);
  if (!kat) return null;
  const von = findeEinheit(kat, vonId);
  const nach = findeEinheit(kat, nachId);
  if (!von || !nach) return null;
  return (wert * von.faktor) / nach.faktor;
}

/** Zahl lesbar formatieren: 6 signifikante Stellen, ohne überflüssige Nullen. */
export function formatZahl(n: number): string {
  if (!isFinite(n)) return "–";
  return parseFloat(n.toPrecision(6)).toString();
}

/* ===== LEITERQUERSCHNITTE (Normreihe, IEC 60228) ===== */

/** Genormte Leiterquerschnitte in mm² (Installations-/Kabelreihe). */
export const QUERSCHNITT_REIHE = [
  0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300,
];

export interface QuerschnittErgebnis {
  aufrunden: number; // kleinster Normquerschnitt ≥ Wert (Praxis: immer aufrunden)
  istNorm: boolean;  // Wert entspricht bereits genau einem Normquerschnitt
  ueberMax: boolean; // Wert liegt über dem größten Normquerschnitt
}

/**
 * Ordnet einen (berechneten) Querschnitt der Normreihe zu.
 * In der Praxis wird IMMER auf den nächstgrößeren Normwert aufgerundet.
 * Nicht-positive/ungültige Werte → null.
 */
export function naechsterQuerschnitt(mm2: number): QuerschnittErgebnis | null {
  if (!(mm2 > 0) || !isFinite(mm2)) return null;
  const istNorm = QUERSCHNITT_REIHE.some((q) => Math.abs(q - mm2) < 1e-9);
  const auf = QUERSCHNITT_REIHE.find((q) => q >= mm2 - 1e-9);
  return {
    aufrunden: auf ?? QUERSCHNITT_REIHE[QUERSCHNITT_REIHE.length - 1],
    istNorm,
    ueberMax: auf === undefined,
  };
}
