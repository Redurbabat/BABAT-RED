/* ============================================================
 * 🎼 Musiktheorie — Skalen, Akkorde, Quintenzirkel, Ton↔Frequenz.
 *
 * Clean-room aus allgemeinem Musiktheorie-Wissen neu geschrieben (Feature-Idee
 * inspiriert von rhythmverse-3d, aber KEIN Fremdcode — jene App ist AGPL).
 * Reine Funktionen/Daten, deterministisch, kein Audio (das macht die View).
 * ============================================================ */

export const NOTEN = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export type Note = (typeof NOTEN)[number];

export interface Skala { id: string; name: string; schritte: number[] }
export const SKALEN: Skala[] = [
  { id: "dur", name: "Dur (Ionisch)", schritte: [0, 2, 4, 5, 7, 9, 11] },
  { id: "moll", name: "Natürlich Moll (Äolisch)", schritte: [0, 2, 3, 5, 7, 8, 10] },
  { id: "harmonisch-moll", name: "Harmonisch Moll", schritte: [0, 2, 3, 5, 7, 8, 11] },
  { id: "melodisch-moll", name: "Melodisch Moll", schritte: [0, 2, 3, 5, 7, 9, 11] },
  { id: "dorisch", name: "Dorisch", schritte: [0, 2, 3, 5, 7, 9, 10] },
  { id: "phrygisch", name: "Phrygisch", schritte: [0, 1, 3, 5, 7, 8, 10] },
  { id: "lydisch", name: "Lydisch", schritte: [0, 2, 4, 6, 7, 9, 11] },
  { id: "mixolydisch", name: "Mixolydisch", schritte: [0, 2, 4, 5, 7, 9, 10] },
  { id: "pentatonik-dur", name: "Pentatonik Dur", schritte: [0, 2, 4, 7, 9] },
  { id: "pentatonik-moll", name: "Pentatonik Moll", schritte: [0, 3, 5, 7, 10] },
  { id: "lokrisch", name: "Lokrisch", schritte: [0, 1, 3, 5, 6, 8, 10] },
  { id: "harmonisch-dur", name: "Harmonisch Dur", schritte: [0, 2, 4, 5, 7, 8, 11] },
  { id: "ungarisch-moll", name: "Ungarisch Moll (Zigeuner)", schritte: [0, 2, 3, 6, 7, 8, 11] },
  { id: "doppelt-harmonisch", name: "Doppelt Harmonisch (arabisch)", schritte: [0, 1, 4, 5, 7, 8, 11] },
  { id: "neapolitanisch-moll", name: "Neapolitanisch Moll", schritte: [0, 1, 3, 5, 7, 8, 11] },
  { id: "ganzton", name: "Ganzton", schritte: [0, 2, 4, 6, 8, 10] },
  { id: "blues", name: "Blues", schritte: [0, 3, 5, 6, 7, 10] },
  { id: "chromatisch", name: "Chromatisch", schritte: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
];

export interface Akkord { id: string; name: string; kurz: string; schritte: number[] }
export const AKKORDE: Akkord[] = [
  { id: "dur", name: "Dur", kurz: "", schritte: [0, 4, 7] },
  { id: "moll", name: "Moll", kurz: "m", schritte: [0, 3, 7] },
  { id: "dim", name: "Vermindert", kurz: "dim", schritte: [0, 3, 6] },
  { id: "aug", name: "Übermäßig", kurz: "aug", schritte: [0, 4, 8] },
  { id: "sus2", name: "Sus2", kurz: "sus2", schritte: [0, 2, 7] },
  { id: "sus4", name: "Sus4", kurz: "sus4", schritte: [0, 5, 7] },
  { id: "maj7", name: "Major 7", kurz: "maj7", schritte: [0, 4, 7, 11] },
  { id: "min7", name: "Moll 7", kurz: "m7", schritte: [0, 3, 7, 10] },
  { id: "dom7", name: "Dominant 7", kurz: "7", schritte: [0, 4, 7, 10] },
  { id: "min7b5", name: "Halbvermindert", kurz: "m7♭5", schritte: [0, 3, 6, 10] },
  { id: "dim7", name: "Vermindert 7", kurz: "dim7", schritte: [0, 3, 6, 9] },
  { id: "power", name: "Powerchord (5)", kurz: "5", schritte: [0, 7] },
  { id: "dur6", name: "Sixte (6)", kurz: "6", schritte: [0, 4, 7, 9] },
  { id: "moll6", name: "Moll 6", kurz: "m6", schritte: [0, 3, 7, 9] },
  { id: "add9", name: "Add 9", kurz: "add9", schritte: [0, 4, 7, 14] },
  { id: "dom9", name: "Dominant 9", kurz: "9", schritte: [0, 4, 7, 10, 14] },
  { id: "maj9", name: "Major 9", kurz: "maj9", schritte: [0, 4, 7, 11, 14] },
  { id: "dom7sus4", name: "7 Sus4", kurz: "7sus4", schritte: [0, 5, 7, 10] },
];

/** Quintenzirkel (im Uhrzeigersinn, Dur-Tonarten). */
export const QUINTENZIRKEL: Note[] = ["C", "G", "D", "A", "E", "B", "F#", "C#", "G#", "D#", "A#", "F"];

/** Index einer Note (0–11), robust gegen Enharmonik (Db→C# etc.). */
export function noteIndex(note: string): number {
  const map: Record<string, number> = {
    "C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4, "FB": 4,
    "F": 5, "E#": 5, "F#": 6, "GB": 6, "G": 7, "G#": 8, "AB": 8, "A": 9,
    "A#": 10, "BB": 10, "B": 11, "CB": 11,
  };
  const k = note.trim().toUpperCase().replace("♯", "#").replace("♭", "B");
  return map[k] ?? 0;
}

/** Töne einer Skala/Akkords ab einem Grundton (als Notennamen). */
export function toeneAus(grundton: string, schritte: number[]): Note[] {
  const basis = noteIndex(grundton);
  return schritte.map((s) => NOTEN[(basis + s) % 12]);
}

/** MIDI-Notennummer → Frequenz (gleichstufig, A4 = 440 Hz bei MIDI 69). */
export function midiZuFreq(midi: number, a4 = 440): number {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

/** Note + Oktave → Frequenz (C4 = mittleres C, MIDI 60). */
export function noteZuFreq(note: string, oktave = 4, a4 = 440): number {
  const midi = 12 * (oktave + 1) + noteIndex(note);
  return midiZuFreq(midi, a4);
}

/** Frequenz → nächste Note + Cent-Abweichung (für das Stimmgerät). */
export function freqZuNote(freq: number, a4 = 440): { note: Note; oktave: number; cents: number; midi: number } {
  const midiExakt = 69 + 12 * Math.log2(freq / a4);
  const midi = Math.round(midiExakt);
  const cents = Math.round((midiExakt - midi) * 100);
  return { note: NOTEN[((midi % 12) + 12) % 12], oktave: Math.floor(midi / 12) - 1, cents, midi };
}

/** Akkord-Umkehrungen: Grundstellung + jede Umkehrung (unterster Ton nach oben). */
export function umkehrungen(toene: Note[]): Note[][] {
  const out: Note[][] = [];
  for (let i = 0; i < toene.length; i++) out.push([...toene.slice(i), ...toene.slice(0, i)]);
  return out;
}

const LETTER_INDEX: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
/**
 * Position einer Note im Notensystem (reine Funktion): Ganzzahl, 0 = unterste
 * Linie. Violinschlüssel unterste Linie = E4, Bassschlüssel = G2. Jede Stufe =
 * ein halber Zeilenabstand (Linie/Zwischenraum). Für den Noten-Lese-Trainer.
 */
export function notenPosition(note: string, oktave: number, schluessel: "violin" | "bass" = "violin"): number {
  const letter = note.trim().charAt(0).toUpperCase();
  const dia = (LETTER_INDEX[letter] ?? 0) + oktave * 7;
  const basis = schluessel === "violin" ? 2 + 4 * 7 : 4 + 2 * 7; // E4 bzw. G2
  return dia - basis;
}

/** Enharmonische b-Schreibweise einer #-Note (C# → Db …); sonst unverändert. */
const ENHARM_B: Record<string, string> = { "C#": "Db", "D#": "Eb", "F#": "Gb", "G#": "Ab", "A#": "Bb" };
export function enharmonName(note: string): string {
  return ENHARM_B[note] ?? note;
}

/** Computertaste → Halbton über dem Grund-C (0…12), sonst null. Für ein Klavier. */
const TASTEN: Record<string, number> = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12,
};
export function tastaturZuNote(key: string): number | null {
  const v = TASTEN[key.toLowerCase()];
  return v === undefined ? null : v;
}

/**
 * Akkordsymbol → Notenmenge (reine Funktion): „Am7" → [A, C, E, G]. Erkennt
 * Grundton A–G (#/b) + gängige Suffixe; unbekannt → []. Nutzt die AKKORDE-Tabelle.
 */
export function akkordToene(symbol: string): Note[] {
  const m = /^([A-G][#b♯♭]?)(.*)$/.exec((symbol || "").trim());
  if (!m) return [];
  const root = m[1].replace("♯", "#").replace("♭", "b");
  const suffix = m[2].trim().toLowerCase();
  const map: Record<string, string> = {
    "": "dur", "maj": "dur", "m": "moll", "min": "moll", "dim": "dim", "°": "dim",
    "aug": "aug", "+": "aug", "sus2": "sus2", "sus4": "sus4", "maj7": "maj7",
    "m7": "min7", "min7": "min7", "7": "dom7", "dom7": "dom7", "m7b5": "min7b5",
    "dim7": "dim7", "6": "dur6", "m6": "moll6", "add9": "add9", "9": "dom9",
    "maj9": "maj9", "7sus4": "dom7sus4", "5": "power",
  };
  const id = map[suffix];
  const akk = AKKORDE.find((a) => a.id === id);
  return akk ? toeneAus(root, akk.schritte) : [];
}

/** Solfège-Silben (bewegliches Do) je chromatischem Halbton über dem Grundton. */
const SOLFEGE = ["Do", "Ra", "Re", "Me", "Mi", "Fa", "Fi", "Sol", "Le", "La", "Te", "Ti"];
/** Solfège-Silbe für eine Note relativ zum Grundton (bewegliches Do). Reine Funktion. */
export function solfege(grundton: string, note: string): string {
  const ht = ((noteIndex(note) - noteIndex(grundton)) % 12 + 12) % 12;
  return SOLFEGE[ht];
}

/** Kurzname des Intervalls einer Note über dem Grundton (P1, g3, P5 …). */
export function intervallAb(grundton: string, note: string): string {
  const ht = ((noteIndex(note) - noteIndex(grundton)) % 12 + 12) % 12;
  return INTERVALLE.find((iv) => iv.halbton === ht)?.kurz ?? "";
}

/** Transponiert eine Notenfolge um `halbtoene` (auf-/abwärts, wrappt im Oktavraum). */
export function transponiere(toene: Note[], halbtoene: number): Note[] {
  return toene.map((t) => NOTEN[((noteIndex(t) + halbtoene) % 12 + 12) % 12]);
}

/**
 * Transponiert Akkord-SYMBOLE in einem Text um `halbtoene` (z. B. „C G Am F"
 * → „D A Bm G"). Erkennt Grundton A–G mit optionalem #/♯/b/♭, lässt Suffixe
 * (m, maj7, sus4, /E …) unverändert. Reine Funktion, testbar.
 */
export function transponiereAkkordText(text: string, halbtoene: number): string {
  return (text || "").replace(/([A-G])([#b♯♭]?)/g, (_m, letter: string, acc: string) => {
    const norm = acc === "b" || acc === "♭" ? "b" : acc === "#" || acc === "♯" ? "#" : "";
    return NOTEN[((noteIndex(letter + norm) + halbtoene) % 12 + 12) % 12];
  });
}

/** Halbton-Klassen einer Notenmenge relativ zu einem Grundton (sortiert, dedupliziert). */
function klassenAb(grund: number, noten: number[]): number[] {
  return [...new Set(noten.map((n) => ((n - grund) % 12 + 12) % 12))].sort((a, b) => a - b);
}

/**
 * Akkord-Erkennung: welche Akkorde passen zu einer gespielten Notenmenge?
 * Probiert jeden Ton als möglichen Grundton und vergleicht die Intervall-Klassen
 * mit den bekannten Akkordtypen. Reine Funktion, deterministisch (testbar).
 */
export function erkenneAkkord(noten: string[]): { grund: Note; name: string; kurz: string }[] {
  const idxe = [...new Set(noten.map(noteIndex))];
  if (idxe.length < 2) return [];
  const treffer: { grund: Note; name: string; kurz: string }[] = [];
  for (const grund of idxe) {
    const klassen = klassenAb(grund, idxe).join(",");
    for (const a of AKKORDE) {
      const soll = [...new Set(a.schritte.map((x) => x % 12))].sort((x, y) => x - y).join(",");
      if (soll === klassen) treffer.push({ grund: NOTEN[grund], name: a.name, kurz: NOTEN[grund] + a.kurz });
    }
  }
  return treffer;
}

export interface Progression { id: string; name: string; stufen: number[] }
export const PROGRESSIONEN: Progression[] = [
  { id: "1-4-5", name: "I–IV–V", stufen: [0, 3, 4] },
  { id: "2-5-1", name: "ii–V–I", stufen: [1, 4, 0] },
  { id: "1-5-6-4", name: "I–V–vi–IV (Pop)", stufen: [0, 4, 5, 3] },
  { id: "1-6-4-5", name: "I–vi–IV–V (50er)", stufen: [0, 5, 3, 4] },
  { id: "6-4-1-5", name: "vi–IV–I–V", stufen: [5, 3, 0, 4] },
  { id: "blues", name: "12-Takt-Blues", stufen: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4] },
];

export interface Intervall { halbton: number; name: string; kurz: string }
export const INTERVALLE: Intervall[] = [
  { halbton: 0, name: "Prime", kurz: "P1" },
  { halbton: 1, name: "kleine Sekunde", kurz: "k2" },
  { halbton: 2, name: "große Sekunde", kurz: "g2" },
  { halbton: 3, name: "kleine Terz", kurz: "k3" },
  { halbton: 4, name: "große Terz", kurz: "g3" },
  { halbton: 5, name: "Quarte", kurz: "P4" },
  { halbton: 6, name: "Tritonus", kurz: "TT" },
  { halbton: 7, name: "Quinte", kurz: "P5" },
  { halbton: 8, name: "kleine Sexte", kurz: "k6" },
  { halbton: 9, name: "große Sexte", kurz: "g6" },
  { halbton: 10, name: "kleine Septime", kurz: "k7" },
  { halbton: 11, name: "große Septime", kurz: "g7" },
  { halbton: 12, name: "Oktave", kurz: "P8" },
];

/** Relative Tonart: Dur → parallele Molltonart (−3 Halbtöne) bzw. umgekehrt (+3). */
export function relativeTonart(grundton: string, istDur: boolean): Note {
  const idx = noteIndex(grundton);
  return NOTEN[((idx + (istDur ? -3 : 3)) % 12 + 12) % 12];
}

/**
 * Errät die wahrscheinlichste Tonart zu einer Menge von Akkord-Grundtönen:
 * zählt, wie viele Grundtöne diatonisch in jeder Dur-Tonart liegen (reine
 * Funktion, testbar). Gibt die Dur-Tonart + relative Molltonart + Trefferzahl.
 */
export function erkenneTonart(grundtoene: string[]): { dur: Note; moll: Note; treffer: number } | null {
  const idxe = [...new Set(grundtoene.map(noteIndex))];
  if (!idxe.length) return null;
  const durSchritte = SKALEN.find((s) => s.id === "dur")!.schritte;
  let best = -1, bestKey = 0;
  for (let key = 0; key < 12; key++) {
    const diat = new Set(durSchritte.map((s) => (key + s) % 12));
    const treffer = idxe.filter((i) => diat.has(i)).length;
    if (treffer > best) { best = treffer; bestKey = key; }
  }
  return { dur: NOTEN[bestKey], moll: relativeTonart(NOTEN[bestKey], true), treffer: best };
}

// Vorzeichen je Dur-Tonart (positiv = Kreuze ♯, negativ = Bes ♭), nach Notenindex.
const DUR_VORZEICHEN: Record<number, number> = { 0: 0, 1: -5, 2: 2, 3: -3, 4: 4, 5: -1, 6: 6, 7: 1, 8: -4, 9: 3, 10: -2, 11: 5 };
/** Vorzeichen der Tonart: >0 Anzahl ♯, <0 Anzahl ♭, 0 = keine. Reine Funktion. */
export function tonartVorzeichen(grundton: string, istDur = true): number {
  const idx = istDur ? noteIndex(grundton) : (noteIndex(grundton) + 3) % 12; // Moll → relative Dur
  return DUR_VORZEICHEN[idx] ?? 0;
}
/** Menschlich lesbar: „2 ♯", „3 ♭", „keine Vorzeichen". */
export function vorzeichenText(anzahl: number): string {
  if (anzahl === 0) return "keine Vorzeichen";
  return `${Math.abs(anzahl)} ${anzahl > 0 ? "♯" : "♭"}`;
}

/** Vergleicht zwei Skalen (Schrittlisten ab gleichem Grundton): gemeinsame/eigene Halbtöne. */
export function skalenVergleich(schritteA: number[], schritteB: number[]): { gemeinsam: number[]; nurA: number[]; nurB: number[] } {
  const a = new Set(schritteA.map((s) => s % 12));
  const b = new Set(schritteB.map((s) => s % 12));
  const gemeinsam = [...a].filter((x) => b.has(x)).sort((x, y) => x - y);
  const nurA = [...a].filter((x) => !b.has(x)).sort((x, y) => x - y);
  const nurB = [...b].filter((x) => !a.has(x)).sort((x, y) => x - y);
  return { gemeinsam, nurA, nurB };
}

export interface StufenAkkord { stufe: number; symbol: string; typ: "dur" | "moll" | "dim" | "aug" | "?"; toene: Note[] }
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** Diatonische Stufenakkorde einer 7-Ton-Skala (Terzschichtung) mit Stufensymbol. */
export function diatonischeAkkorde(grundton: string, schritte: number[]): StufenAkkord[] {
  if (schritte.length !== 7) return []; // nur 7-Ton-Skalen (Dur/Moll/Modi)
  const basis = noteIndex(grundton);
  const noten = schritte.map((s) => (basis + s) % 12);
  return schritte.map((_, i) => {
    const t1 = noten[i], t2 = noten[(i + 2) % 7], t3 = noten[(i + 4) % 7];
    const terz = (t2 - t1 + 12) % 12;
    const quinte = (t3 - t1 + 12) % 12;
    let typ: StufenAkkord["typ"] = "?", symbol = ROMAN[i];
    if (terz === 4 && quinte === 7) { typ = "dur"; symbol = ROMAN[i]; }
    else if (terz === 3 && quinte === 7) { typ = "moll"; symbol = ROMAN[i].toLowerCase(); }
    else if (terz === 3 && quinte === 6) { typ = "dim"; symbol = ROMAN[i].toLowerCase() + "°"; }
    else if (terz === 4 && quinte === 8) { typ = "aug"; symbol = ROMAN[i] + "+"; }
    return { stufe: i + 1, symbol, typ, toene: [NOTEN[t1], NOTEN[t2], NOTEN[t3]] };
  });
}

/** Instrumenten-Stimmungen (Saite → Note+Oktave, tief → hoch). */
export interface Saite { note: Note; oktave: number }
export interface Stimmung { id: string; name: string; saiten: Saite[] }
const s = (note: Note, oktave: number): Saite => ({ note, oktave });
export const STIMMUNGEN: Stimmung[] = [
  { id: "gitarre", name: "Gitarre (E-Standard)", saiten: [s("E", 2), s("A", 2), s("D", 3), s("G", 3), s("B", 3), s("E", 4)] },
  { id: "gitarre-drop-d", name: "Gitarre (Drop D)", saiten: [s("D", 2), s("A", 2), s("D", 3), s("G", 3), s("B", 3), s("E", 4)] },
  { id: "bass", name: "Bass (4-Saiter)", saiten: [s("E", 1), s("A", 1), s("D", 2), s("G", 2)] },
  { id: "ukulele", name: "Ukulele (GCEA)", saiten: [s("G", 4), s("C", 4), s("E", 4), s("A", 4)] },
  { id: "geige", name: "Geige (GDAE)", saiten: [s("G", 3), s("D", 4), s("A", 4), s("E", 5)] },
  { id: "cello", name: "Cello (CGDA)", saiten: [s("C", 2), s("G", 2), s("D", 3), s("A", 3)] },
];

/** Notenname am `bund`-ten Bund einer Saite (0 = Leersaite). Reine Funktion. */
export function noteAmBund(saite: Saite, bund: number): Note {
  return NOTEN[(noteIndex(saite.note) + bund) % 12];
}

/** Transponiert eine ganze Stimmung um `halbtoene` (z. B. Kapodaster). Reine Funktion. */
export function transponierStimmung(stimmung: Stimmung, halbtoene: number): Stimmung {
  const saiten = stimmung.saiten.map((sa) => {
    const midi = 12 * (sa.oktave + 1) + noteIndex(sa.note) + halbtoene;
    return { note: NOTEN[((midi % 12) + 12) % 12], oktave: Math.floor(midi / 12) - 1 };
  });
  return { id: stimmung.id + "+" + halbtoene, name: `${stimmung.name} ${halbtoene >= 0 ? "+" : ""}${halbtoene}`, saiten };
}

/** Zu einer erkannten Frequenz die nächstgelegene Ziel-Saite + Cent-Abweichung zu IHR. */
export function naechsteSaite(freq: number, stimmung: Stimmung, a4 = 440): { index: number; saite: Saite; cents: number } {
  let best = 0, bestDiff = Infinity, bestCents = 0;
  stimmung.saiten.forEach((sa, i) => {
    const ziel = noteZuFreq(sa.note, sa.oktave, a4);
    const cents = 1200 * Math.log2(freq / ziel);
    if (Math.abs(cents) < bestDiff) { bestDiff = Math.abs(cents); best = i; bestCents = cents; }
  });
  return { index: best, saite: stimmung.saiten[best], cents: Math.round(bestCents) };
}
