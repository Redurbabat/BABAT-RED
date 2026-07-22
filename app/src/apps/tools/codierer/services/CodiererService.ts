/* ============================================================
 * 🔡 RED Codierer — ROT13, Cäsar, Base64 und Morse (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Morse-Tabelle für A–Z und 0–9. */
export const MORSE: Record<string, string> = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
};

/** Umgekehrte Morse-Tabelle (Code → Zeichen). */
const MORSE_INVERS: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE).map(([zeichen, code]) => [code, zeichen]),
);

/**
 * Verschiebt einen Buchstaben (A–Z / a–z) um `shift` Stellen im Alphabet.
 * Nicht-Buchstaben bleiben unverändert. Groß-/Kleinschreibung bleibt erhalten.
 */
function verschiebeZeichen(zeichen: string, shift: number): string {
  const code = zeichen.charCodeAt(0);
  // Großbuchstaben A–Z
  if (code >= 65 && code <= 90) {
    return String.fromCharCode(((((code - 65 + shift) % 26) + 26) % 26) + 65);
  }
  // Kleinbuchstaben a–z
  if (code >= 97 && code <= 122) {
    return String.fromCharCode(((((code - 97 + shift) % 26) + 26) % 26) + 97);
  }
  return zeichen;
}

/** ROT13: Cäsar mit fester Verschiebung 13 (selbstinvers). */
export function rot13(text: string): string {
  return caesar(text, 13);
}

/**
 * Cäsar-Chiffre: verschiebt nur A–Z/a–z um `shift` (mod 26, negativ erlaubt).
 * Rest bleibt unverändert, Groß-/Kleinschreibung bleibt erhalten.
 */
export function caesar(text: string, shift: number): string {
  return Array.from(text)
    .map((zeichen) => verschiebeZeichen(zeichen, shift))
    .join("");
}

/** Base64-Kodierung, UTF-8-sicher. */
export function base64Encode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binaer = "";
  for (const byte of bytes) {
    binaer += String.fromCharCode(byte);
  }
  return btoa(binaer);
}

/** Base64-Dekodierung, UTF-8-sicher. Gibt null bei ungültigem Base64 zurück. */
export function base64Decode(text: string): string | null {
  try {
    const binaer = atob(text);
    const bytes = new Uint8Array(binaer.length);
    for (let i = 0; i < binaer.length; i++) {
      bytes[i] = binaer.charCodeAt(i);
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/**
 * Morse-Kodierung: A–Z / 0–9 → Morse.
 * Leerzeichen zwischen Zeichen, " / " zwischen Wörtern. Unbekanntes wird übersprungen.
 */
export function morseEncode(text: string): string {
  return text
    .toUpperCase()
    .split(/\s+/)
    .map((wort) =>
      Array.from(wort)
        .map((zeichen) => MORSE[zeichen] ?? "")
        .filter((code) => code !== "")
        .join(" "),
    )
    .filter((wort) => wort !== "")
    .join(" / ");
}

/**
 * Morse-Dekodierung (invers). Unbekannte Codes werden ignoriert.
 * Ergebnis in Großbuchstaben.
 */
export function morseDecode(morse: string): string {
  return morse
    .trim()
    .split("/")
    .map((wort) =>
      wort
        .trim()
        .split(/\s+/)
        .map((code) => MORSE_INVERS[code] ?? "")
        .join(""),
    )
    .filter((wort) => wort !== "")
    .join(" ");
}
