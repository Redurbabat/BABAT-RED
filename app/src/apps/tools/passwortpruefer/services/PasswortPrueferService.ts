/* ============================================================
 * 🔐 RED Passwort-Prüfer — Stärke, Entropie & Passphrasen (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Schätzt die Grösse des verwendeten Zeichenraums (Pool) eines Passworts. */
export function zeichenraum(pw: string): number {
  let raum = 0;
  if (/[a-z]/.test(pw)) raum += 26;
  if (/[A-Z]/.test(pw)) raum += 26;
  if (/[0-9]/.test(pw)) raum += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) raum += 33;
  return raum;
}

/** Entropie in Bit: Länge × log2(Zeichenraum). Leeres Passwort → 0. */
export function entropieBits(pw: string): number {
  if (!pw) return 0;
  const raum = zeichenraum(pw);
  if (raum <= 1) return 0;
  return pw.length * Math.log2(raum);
}

const LABELS = ["sehr schwach", "schwach", "mittel", "stark", "sehr stark"];

/**
 * Grobe, textuelle Schätzung, wie lange ein Brute-Force dauern würde.
 * Annahme: 10 Milliarden Versuche/Sekunde (moderne GPU-Farm).
 */
function knackDauer(bits: number): string {
  if (bits <= 0) return "sofort";
  const versucheProSek = 1e10;
  const kombinationen = Math.pow(2, bits);
  const sekunden = kombinationen / 2 / versucheProSek;
  if (sekunden < 1) return "sofort";
  if (sekunden < 60) return "Sekunden";
  if (sekunden < 3600) return "Minuten";
  if (sekunden < 86400) return "Stunden";
  if (sekunden < 2592000) return "Tage";
  if (sekunden < 31536000) return "Monate";
  if (sekunden < 3153600000) return "Jahre";
  if (sekunden < 3153600000000) return "Jahrhunderte";
  return "Jahrtausende";
}

/** Bewertet die Stärke eines Passworts anhand seiner Entropie. */
export function staerke(pw: string): {
  stufe: number;
  label: string;
  bits: number;
  schaetzung: string;
} {
  const bits = entropieBits(pw);
  let stufe: number;
  if (bits < 28) stufe = 0;
  else if (bits < 36) stufe = 1;
  else if (bits < 60) stufe = 2;
  else if (bits < 128) stufe = 3;
  else stufe = 4;
  return {
    stufe,
    label: LABELS[stufe],
    bits,
    schaetzung: knackDauer(bits),
  };
}

/** Kurze deutsche Substantive (klein) für gut merkbare Passphrasen. */
export const WORTLISTE: string[] = [
  "apfel", "berg", "blume", "brot", "brief", "dach", "eiche", "esel",
  "feder", "feld", "fisch", "flur", "garten", "glas", "hafen", "hand",
  "haus", "hund", "insel", "kabel", "katze", "kerze", "kiste", "korb",
  "lampe", "licht", "mond", "nebel", "ofen", "pfad", "quelle", "regen",
  "salz", "schnee", "see", "stein", "stern", "tal", "tanne", "tisch",
  "turm", "vogel", "wald", "wasser", "welle", "wiese", "wind", "wolke",
];

/**
 * Erzeugt eine Passphrase aus zufälligen Wörtern der WORTLISTE, mit "-" verbunden.
 * anzahl wird auf [3, 8] geklemmt. rng ist injizierbar (Standard: Math.random).
 */
export function passphrase(anzahl: number, rng: () => number = Math.random): string {
  const n = Math.max(3, Math.min(8, Math.round(anzahl)));
  const woerter: string[] = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(rng() * WORTLISTE.length) % WORTLISTE.length;
    woerter.push(WORTLISTE[idx]);
  }
  return woerter.join("-");
}
