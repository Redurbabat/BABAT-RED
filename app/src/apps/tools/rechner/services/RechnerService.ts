/* ============================================================
 * 🧮 RED Rechner — Alltags-Rechner-Sammlung (neuer Bereich, tools-Domäne).
 * Reine, testbare Funktionen (kein Speicher, keine Seiteneffekte).
 * NICHT die Elektro-Rechner (die bleiben im Elektriker-Bereich) — hier
 * geht es um Prozente, MwSt, Einheiten, BMI, Trinkgeld, Zinsen usw.
 * ============================================================ */

const z = (n: number, d = 2): string => {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("de-CH", { maximumFractionDigits: d });
};

/** X % von einem Wert. */
export function prozentVon(prozent: number, basis: number): string {
  if (isNaN(prozent) || isNaN(basis)) return "Bitte beide Werte eingeben.";
  return `${z(prozent)} % von ${z(basis)} = ${z((prozent / 100) * basis)}`;
}
/** Wie viel Prozent ist ein Teil vom Ganzen. */
export function prozentAnteil(teil: number, ganz: number): string {
  if (isNaN(teil) || isNaN(ganz) || ganz === 0) return "Bitte Teil und Ganzes (≠ 0) eingeben.";
  return `${z(teil)} von ${z(ganz)} = ${z((teil / ganz) * 100)} %`;
}
/** Prozentuale Veränderung von alt zu neu. */
export function prozentAenderung(alt: number, neu: number): string {
  if (isNaN(alt) || isNaN(neu) || alt === 0) return "Bitte Alt (≠ 0) und Neu eingeben.";
  const p = ((neu - alt) / Math.abs(alt)) * 100;
  return `Veränderung: ${p >= 0 ? "+" : ""}${z(p)} % (${p >= 0 ? "Zunahme" : "Abnahme"})`;
}

/** MwSt: aus Netto den Brutto und die Steuer. */
export function mwstAufschlag(netto: number, satz: number): string {
  if (isNaN(netto) || isNaN(satz)) return "Bitte Netto und Satz eingeben.";
  const steuer = netto * (satz / 100);
  return `Netto ${z(netto)} + ${z(satz)} % MwSt (${z(steuer)}) = Brutto ${z(netto + steuer)}`;
}
/** MwSt: aus Brutto den Netto herausrechnen. */
export function mwstHerausrechnen(brutto: number, satz: number): string {
  if (isNaN(brutto) || isNaN(satz)) return "Bitte Brutto und Satz eingeben.";
  const netto = brutto / (1 + satz / 100);
  return `Brutto ${z(brutto)} enthält ${z(brutto - netto)} MwSt → Netto ${z(netto)}`;
}
/** Rabatt: Rabattbetrag und Endpreis. */
export function rabatt(preis: number, prozent: number): string {
  if (isNaN(preis) || isNaN(prozent)) return "Bitte Preis und Rabatt-% eingeben.";
  const betrag = preis * (prozent / 100);
  return `Rabatt ${z(prozent)} % = ${z(betrag)} → Endpreis ${z(preis - betrag)}`;
}

/** Dreisatz: a → b, c → x (proportional). */
export function dreisatz(a: number, b: number, c: number): string {
  if (isNaN(a) || isNaN(b) || isNaN(c) || a === 0) return "Bitte a (≠ 0), b und c eingeben.";
  return `Wenn ${z(a)} → ${z(b)}, dann ${z(c)} → ${z((b * c) / a, 4)}`;
}

/** BMI aus Gewicht (kg) und Grösse (cm). */
export function bmi(kg: number, cm: number): string {
  if (isNaN(kg) || isNaN(cm) || cm <= 0) return "Bitte Gewicht und Grösse (cm) eingeben.";
  const m = cm / 100;
  const b = kg / (m * m);
  const kat = b < 18.5 ? "Untergewicht" : b < 25 ? "Normalgewicht" : b < 30 ? "Übergewicht" : "Adipositas";
  return `BMI = ${z(b, 1)} kg/m² → ${kat} (Richtwert, keine Diagnose)`;
}

/** Trinkgeld + Aufteilung auf Personen. */
export function trinkgeld(betrag: number, prozent: number, personen: number): string {
  if (isNaN(betrag) || isNaN(prozent)) return "Bitte Betrag und Trinkgeld-% eingeben.";
  const tip = betrag * (prozent / 100);
  const gesamt = betrag + tip;
  const p = !isNaN(personen) && personen > 0 ? personen : 1;
  return `Trinkgeld ${z(tip)} → Total ${z(gesamt)}` + (p > 1 ? ` · pro Person (${p}): ${z(gesamt / p)}` : "");
}

/** Zins: einfacher Zins und Zinseszins-Endkapital. */
export function zins(kapital: number, satz: number, jahre: number): string {
  if (isNaN(kapital) || isNaN(satz) || isNaN(jahre)) return "Bitte Kapital, Zinssatz und Jahre eingeben.";
  const einfach = kapital * (satz / 100) * jahre;
  const end = kapital * Math.pow(1 + satz / 100, jahre);
  return `Einfacher Zins: ${z(einfach)} (Endkapital ${z(kapital + einfach)})\n` +
    `Zinseszins: Endkapital ${z(end)} (Ertrag ${z(end - kapital)})`;
}

/** Temperatur umrechnen (Ausgangseinheit c|f|k). */
export function temperatur(wert: number, von: "c" | "f" | "k"): string {
  if (isNaN(wert)) return "Bitte Wert eingeben.";
  let c: number;
  if (von === "c") c = wert;
  else if (von === "f") c = (wert - 32) * (5 / 9);
  else c = wert - 273.15;
  const f = c * (9 / 5) + 32;
  const k = c + 273.15;
  return `${z(c, 2)} °C = ${z(f, 2)} °F = ${z(k, 2)} K`;
}

/** Längen umrechnen (Basis Meter). */
const LAENGE: Record<string, number> = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, mi: 1609.344 };
export function laenge(wert: number, von: string): string {
  if (isNaN(wert) || !LAENGE[von]) return "Bitte Wert und Einheit wählen.";
  const m = wert * LAENGE[von];
  return `${z(wert, 4)} ${von} = ${z(m, 4)} m = ${z(m / 1000, 4)} km = ${z(m / 0.0254, 2)} in = ${z(m / 1609.344, 4)} mi`;
}

/** Gewichte umrechnen (Basis Gramm). */
const GEWICHT: Record<string, number> = { g: 1, kg: 1000, t: 1_000_000, lb: 453.59237, oz: 28.349523 };
export function gewicht(wert: number, von: string): string {
  if (isNaN(wert) || !GEWICHT[von]) return "Bitte Wert und Einheit wählen.";
  const g = wert * GEWICHT[von];
  return `${z(wert, 4)} ${von} = ${z(g, 2)} g = ${z(g / 1000, 4)} kg = ${z(g / 453.59237, 4)} lb`;
}

/** Geschwindigkeit umrechnen (Basis m/s). */
export function geschwindigkeit(wert: number, von: "kmh" | "ms" | "mph"): string {
  if (isNaN(wert)) return "Bitte Wert eingeben.";
  let ms: number;
  if (von === "kmh") ms = wert / 3.6;
  else if (von === "mph") ms = wert * 0.44704;
  else ms = wert;
  return `${z(ms, 3)} m/s = ${z(ms * 3.6, 2)} km/h = ${z(ms / 0.44704, 2)} mph`;
}

/** Tage-Differenz zwischen zwei ISO-Daten. */
export function zeitdifferenz(datum1: string, datum2: string): string {
  const a = Date.parse(datum1), b = Date.parse(datum2);
  if (isNaN(a) || isNaN(b)) return "Bitte zwei gültige Daten wählen.";
  const tage = Math.round((b - a) / 86_400_000);
  const abs = Math.abs(tage);
  return `${abs} Tag${abs === 1 ? "" : "e"} (${z(abs / 7, 1)} Wochen · ${z(abs / 30.44, 1)} Monate)`;
}

/** Ganzzahl → römische Zahl (1–3999). */
export function roemisch(n: number): string {
  if (isNaN(n) || n < 1 || n > 3999 || n % 1 !== 0) return "Bitte eine ganze Zahl von 1 bis 3999 eingeben.";
  const tab: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let rest = n, out = "";
  for (const [v, s] of tab) { while (rest >= v) { out += s; rest -= v; } }
  return `${n} = ${out}`;
}
