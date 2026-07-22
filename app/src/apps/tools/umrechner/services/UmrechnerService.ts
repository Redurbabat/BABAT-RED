/* ============================================================
 * 📐 RED Umrechner — Größen-Umrechner (tools-Domäne).
 * Reine, testbare Faktor-Umrechnung über mehrere Kategorien.
 * Ergänzt RED Rechner (Länge/Gewicht/Temperatur/Tempo) um
 * Fläche, Volumen, Datenmengen, Energie, Druck, Kochen. Kein Speicher.
 * ============================================================ */

export interface Einheit { id: string; label: string; faktor: number; } // faktor = Wert einer Einheit in Basiseinheit
export interface Kategorie { id: string; name: string; basis: string; einheiten: Einheit[]; }

export const KATEGORIEN: Kategorie[] = [
  { id: "flaeche", name: "📐 Fläche", basis: "m²", einheiten: [
    { id: "mm2", label: "mm²", faktor: 1e-6 }, { id: "cm2", label: "cm²", faktor: 1e-4 },
    { id: "m2", label: "m²", faktor: 1 }, { id: "a", label: "Are (a)", faktor: 100 },
    { id: "ha", label: "Hektar (ha)", faktor: 10_000 }, { id: "km2", label: "km²", faktor: 1e6 },
    { id: "ft2", label: "Fuss² (ft²)", faktor: 0.09290304 }, { id: "acre", label: "Acre", faktor: 4046.8564224 },
  ] },
  { id: "volumen", name: "🧪 Volumen", basis: "Liter", einheiten: [
    { id: "ml", label: "ml", faktor: 0.001 }, { id: "cl", label: "cl", faktor: 0.01 },
    { id: "dl", label: "dl", faktor: 0.1 }, { id: "l", label: "Liter", faktor: 1 },
    { id: "m3", label: "m³", faktor: 1000 }, { id: "gal", label: "Gallone (US)", faktor: 3.785411784 },
    { id: "pint", label: "Pint (US)", faktor: 0.473176473 },
  ] },
  { id: "kochen", name: "🥄 Kochen", basis: "ml", einheiten: [
    { id: "tl", label: "Teelöffel (TL)", faktor: 5 }, { id: "el", label: "Esslöffel (EL)", faktor: 15 },
    { id: "tasse", label: "Tasse", faktor: 240 }, { id: "ml", label: "ml", faktor: 1 },
    { id: "dl", label: "dl", faktor: 100 }, { id: "prise", label: "Prise", faktor: 0.3 },
  ] },
  { id: "daten", name: "💾 Datenmengen", basis: "Byte", einheiten: [
    { id: "b", label: "Byte", faktor: 1 }, { id: "kb", label: "KB", faktor: 1024 },
    { id: "mb", label: "MB", faktor: 1024 ** 2 }, { id: "gb", label: "GB", faktor: 1024 ** 3 },
    { id: "tb", label: "TB", faktor: 1024 ** 4 }, { id: "bit", label: "Bit", faktor: 0.125 },
  ] },
  { id: "energie", name: "⚡ Energie", basis: "Joule", einheiten: [
    { id: "j", label: "Joule", faktor: 1 }, { id: "kj", label: "kJ", faktor: 1000 },
    { id: "cal", label: "Kalorie (cal)", faktor: 4.184 }, { id: "kcal", label: "kcal", faktor: 4184 },
    { id: "wh", label: "Wattstunde (Wh)", faktor: 3600 }, { id: "kwh", label: "kWh", faktor: 3_600_000 },
  ] },
  { id: "druck", name: "🌡 Druck", basis: "Pascal", einheiten: [
    { id: "pa", label: "Pascal", faktor: 1 }, { id: "hpa", label: "hPa", faktor: 100 },
    { id: "bar", label: "bar", faktor: 100_000 }, { id: "psi", label: "psi", faktor: 6894.757293 },
    { id: "atm", label: "Atmosphäre (atm)", faktor: 101_325 }, { id: "mmhg", label: "mmHg", faktor: 133.322387 },
  ] },
];

export function kategorieVonId(id: string): Kategorie {
  return KATEGORIEN.find((k) => k.id === id) ?? KATEGORIEN[0];
}

export interface Ergebnis { id: string; label: string; wert: number; }
/** Wert von einer Einheit in ALLE Einheiten derselben Kategorie umrechnen. */
export function umrechne(kategorieId: string, wert: number, vonEinheitId: string): Ergebnis[] {
  const kat = kategorieVonId(kategorieId);
  const von = kat.einheiten.find((e) => e.id === vonEinheitId);
  if (!von || !isFinite(wert)) return [];
  const basis = wert * von.faktor;
  return kat.einheiten.map((e) => ({ id: e.id, label: e.label, wert: basis / e.faktor }));
}

/** Zahl lesbar formatieren (viele Stellen bei sehr kleinen Werten). */
export function formatWert(n: number): string {
  if (!isFinite(n)) return "—";
  if (n !== 0 && Math.abs(n) < 0.001) return n.toExponential(3);
  return n.toLocaleString("de-CH", { maximumFractionDigits: 6 });
}
