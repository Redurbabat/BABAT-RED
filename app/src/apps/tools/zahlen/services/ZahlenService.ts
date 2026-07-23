/* ============================================================
 * 🔢 RED Zahlen — Zahlen-Werkzeuge (tools-Domäne).
 * Reine, testbare Funktionen: Basis-Umrechnung, Zahl in Worten
 * (deutsch), Primzahl/Primfaktoren, Teiler, ggT/kgV. Kein Speicher.
 * ============================================================ */

/** Zahl in andere Basen (2/8/16) + Rückumrechnung-Hinweis. */
export function basen(n: number): { bin: string; okt: string; hex: string; dez: string } | null {
  if (!Number.isInteger(n) || n < 0) return null;
  return { dez: String(n), bin: n.toString(2), okt: n.toString(8), hex: n.toString(16).toUpperCase() };
}

/** Aus einer Basis (2..36) nach Dezimal. */
export function ausBasis(text: string, basis: number): number | null {
  const t = text.trim().toLowerCase();
  if (!t || basis < 2 || basis > 36) return null;
  const gueltig = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, basis);
  if (![...t].every((c) => gueltig.includes(c))) return null;
  const n = parseInt(t, basis);
  return isNaN(n) ? null : n;
}

const EINER = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
const ZEHNER = ["", "", "zwanzig", "dreissig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
const BESONDERS: Record<number, string> = { 10: "zehn", 11: "elf", 12: "zwölf", 13: "dreizehn", 14: "vierzehn", 15: "fünfzehn", 16: "sechzehn", 17: "siebzehn", 18: "achtzehn", 19: "neunzehn" };

function unter100(n: number): string {
  if (n < 10) return EINER[n];
  if (n < 20) return BESONDERS[n];
  const z = Math.floor(n / 10), e = n % 10;
  if (e === 0) return ZEHNER[z];
  return `${e === 1 ? "einund" : EINER[e] + "und"}${ZEHNER[z]}`;
}
function unter1000(n: number): string {
  if (n < 100) return unter100(n);
  const h = Math.floor(n / 100), r = n % 100;
  return `${h === 1 ? "ein" : EINER[h]}hundert${r ? unter100(r) : ""}`;
}

/** Ganzzahl 0..999'999'999 in deutschen Worten (für Beträge). */
export function inWorten(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) return "0 bis 999'999'999 (ganze Zahl)";
  if (n === 0) return "null";
  const mio = Math.floor(n / 1_000_000);
  const tsd = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  let out = "";
  if (mio) out += (mio === 1 ? "eine Million " : `${unter1000(mio)} Millionen `);
  if (tsd) out += (tsd === 1 ? "eintausend" : `${unter1000(tsd)}tausend`);
  if (rest) out += unter1000(rest);
  return out.trim();
}

/** Primzahl-Test (deterministisch für sichere Grössen). */
export function istPrim(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n % 2 === 0) return n === 2;
  if (n % 3 === 0) return n === 3;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

/** Primfaktor-Zerlegung als sortierte Liste. */
export function primfaktoren(n: number): number[] {
  if (!Number.isInteger(n) || n < 2) return [];
  const out: number[] = [];
  let rest = n;
  for (let f = 2; f * f <= rest; f++) {
    while (rest % f === 0) { out.push(f); rest /= f; }
  }
  if (rest > 1) out.push(rest);
  return out;
}

/** Primfaktoren als „2² · 3 · 5"-String. */
export function primfaktorenText(n: number): string {
  const f = primfaktoren(n);
  if (!f.length) return "—";
  const hoch = ["", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
  const zaehler = new Map<number, number>();
  for (const p of f) zaehler.set(p, (zaehler.get(p) ?? 0) + 1);
  return [...zaehler.entries()].map(([p, e]) => (e > 1 ? `${p}${hoch[e] ?? "^" + e}` : `${p}`)).join(" · ");
}

/** Alle Teiler (aufsteigend). */
export function teiler(n: number): number[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const klein: number[] = [], gross: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) { klein.push(i); if (i !== n / i) gross.push(n / i); }
  }
  return [...klein, ...gross.reverse()];
}

/** Grösster gemeinsamer Teiler. */
export function ggT(a: number, b: number): number {
  a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
  while (b) { [a, b] = [b, a % b]; }
  return a;
}
/** Kleinstes gemeinsames Vielfaches. */
export function kgV(a: number, b: number): number {
  a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
  if (!a || !b) return 0;
  return (a / ggT(a, b)) * b;
}
