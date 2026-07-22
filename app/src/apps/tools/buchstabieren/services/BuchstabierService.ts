/* ============================================================
 * 🔤 RED Buchstabieren — Text ins Buchstabieralphabet (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** NATO-Buchstabieralphabet (A–Z + 0–9). Schlüssel sind Grossbuchstaben. */
export const NATO: Record<string, string> = {
  A: "Alfa",
  B: "Bravo",
  C: "Charlie",
  D: "Delta",
  E: "Echo",
  F: "Foxtrot",
  G: "Golf",
  H: "Hotel",
  I: "India",
  J: "Juliett",
  K: "Kilo",
  L: "Lima",
  M: "Mike",
  N: "November",
  O: "Oscar",
  P: "Papa",
  Q: "Quebec",
  R: "Romeo",
  S: "Sierra",
  T: "Tango",
  U: "Uniform",
  V: "Victor",
  W: "Whiskey",
  X: "X-ray",
  Y: "Yankee",
  Z: "Zulu",
  "0": "Zero",
  "1": "One",
  "2": "Two",
  "3": "Three",
  "4": "Four",
  "5": "Five",
  "6": "Six",
  "7": "Seven",
  "8": "Eight",
  "9": "Nine",
};

/** Deutsches Buchstabieralphabet (A–Z, Umlaute, ß + 0–9). Schlüssel sind Grossbuchstaben. */
export const DEUTSCH: Record<string, string> = {
  A: "Anton",
  B: "Berta",
  C: "Cäsar",
  D: "Dora",
  E: "Emil",
  F: "Friedrich",
  G: "Gustav",
  H: "Heinrich",
  I: "Ida",
  J: "Julius",
  K: "Kaufmann",
  L: "Ludwig",
  M: "Martha",
  N: "Nordpol",
  O: "Otto",
  P: "Paula",
  Q: "Quelle",
  R: "Richard",
  S: "Samuel",
  T: "Theodor",
  U: "Ulrich",
  V: "Viktor",
  W: "Wilhelm",
  X: "Xanthippe",
  Y: "Ypsilon",
  Z: "Zacharias",
  Ä: "Ärger",
  Ö: "Ökonom",
  Ü: "Übermut",
  ß: "Eszett",
  "0": "Null",
  "1": "Eins",
  "2": "Zwei",
  "3": "Drei",
  "4": "Vier",
  "5": "Fünf",
  "6": "Sechs",
  "7": "Sieben",
  "8": "Acht",
  "9": "Neun",
};

/**
 * Setzt einen Text buchstabenweise anhand einer Tabelle um.
 * Grossschreibung egal; unbekannte Zeichen werden übersprungen.
 * Wörter werden mit einem Leerzeichen getrennt.
 */
function umsetzen(text: string, tabelle: Record<string, string>): string {
  if (typeof text !== "string") return "";
  const teile: string[] = [];
  for (const zeichen of text) {
    // Original-Zeichen zuerst (ß.toUpperCase() = "SS" bräche die ß-Suche), dann Grossform.
    const wort = tabelle[zeichen] ?? tabelle[zeichen.toUpperCase()];
    if (wort) teile.push(wort);
  }
  return teile.join(" ");
}

/** Text ins NATO-Alphabet umsetzen (unbekannte Zeichen übersprungen). */
export function textZuNato(text: string): string {
  return umsetzen(text, NATO);
}

/** Text ins deutsche Buchstabieralphabet umsetzen (unbekannte Zeichen übersprungen). */
export function textZuDeutsch(text: string): string {
  return umsetzen(text, DEUTSCH);
}
