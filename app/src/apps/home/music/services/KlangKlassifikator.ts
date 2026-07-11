/* ============================================================
 * 🐦 Klang-Klassifikator (MEGA-500 Block E, #102) — HEURISTISCH, 100 % lokal.
 * Reine Funktionen über Spektral-Merkmale (unit-testbar, Muster GestenDetektoren).
 *
 * EHRLICH: Das ist eine Klang-TYP-Erkennung (Vogel/Musik/Sprache/Lärm/Stille)
 * mit Konfidenz — KEINE sichere Arten-Bestimmung. Ein echtes Arten-Modell
 * (TensorFlow.js/BirdNET-Klasse, mehrere MB) ist ein dokumentierter
 * Dependency-Entscheid (⛔ wartet auf Betreiber-Freigabe). Der Arten-TIPP
 * unten ist als Vermutung gekennzeichnet. Kein Audio verlässt das Gerät.
 * ============================================================ */

export interface KlangMerkmale {
  energie: number; // 0..1 (RMS-artig)
  zentroidHz: number; // spektraler Schwerpunkt
  hochAnteil: number; // 0..1 Energie-Anteil über 2 kHz
  bassAnteil: number; // 0..1 Energie-Anteil unter 250 Hz
  tonig: number; // 0..1 wie „spitz" ist das Spektrum (Peak/Mittel)
  fluss: number; // 0..1 spektrale Änderung zum Vorframe
}

export type KlangTyp = "stille" | "vogel" | "musik" | "sprache" | "laerm";

export const TYP_LABEL: Record<KlangTyp, string> = {
  stille: "🤫 Stille",
  vogel: "🐦 Vogel-artig",
  musik: "🎵 Musik",
  sprache: "🗣 Sprache",
  laerm: "🌫 Lärm/Rauschen",
};

/** Merkmale aus einem Frequenz-Frame (AnalyserNode.getByteFrequencyData). */
export function merkmaleAusSpektrum(bins: Uint8Array, sampleRate: number, fftSize: number, vorher?: Uint8Array): KlangMerkmale {
  const n = bins.length;
  const hzProBin = sampleRate / fftSize;
  let sum = 0, gewSum = 0, max = 0, hoch = 0, bass = 0, flussSum = 0;
  for (let i = 0; i < n; i++) {
    const v = bins[i] / 255;
    sum += v;
    gewSum += v * i * hzProBin;
    if (v > max) max = v;
    const hz = i * hzProBin;
    if (hz >= 2000) hoch += v;
    if (hz <= 250) bass += v;
    if (vorher) flussSum += Math.abs(v - vorher[i] / 255);
  }
  const mittel = sum / n;
  return {
    energie: mittel,
    zentroidHz: sum > 0 ? gewSum / sum : 0,
    hochAnteil: sum > 0 ? hoch / sum : 0,
    bassAnteil: sum > 0 ? bass / sum : 0,
    tonig: mittel > 0 ? Math.min(1, (max - mittel) / 0.85) : 0,
    fluss: vorher ? Math.min(1, flussSum / n / 0.12) : 0,
  };
}

/** Frames (≈½–2 s) → Typ + Konfidenz 0..1. Score-basiert, Margin = Konfidenz. */
export function klassifiziere(frames: KlangMerkmale[]): { typ: KlangTyp; konfidenz: number } {
  if (!frames.length) return { typ: "stille", konfidenz: 1 };
  const mittel = (f: (m: KlangMerkmale) => number) => frames.reduce((s, m) => s + f(m), 0) / frames.length;
  const energie = mittel((m) => m.energie);
  if (energie < 0.015) return { typ: "stille", konfidenz: 1 };
  const zentroid = mittel((m) => m.zentroidHz);
  const hoch = mittel((m) => m.hochAnteil);
  const bass = mittel((m) => m.bassAnteil);
  const tonig = mittel((m) => m.tonig);
  const fluss = mittel((m) => m.fluss);
  // Energie-Schwankung (Sprache pausiert, Musik hält durch)
  const eWerte = frames.map((m) => m.energie);
  const eMax = Math.max(...eWerte);
  const eMin = Math.min(...eWerte);
  const schwankung = eMax > 0 ? (eMax - eMin) / eMax : 0;

  const scores: Record<Exclude<KlangTyp, "stille">, number> = {
    // Vogel: hoher Schwerpunkt, viel Hochton, tonal (Pfeifen), stark moduliert, kaum Bass
    vogel: (zentroid > 2000 ? 1 : zentroid / 2000) * 0.35 + hoch * 0.25 + tonig * 0.2 + fluss * 0.15 + (1 - bass) * 0.05,
    // Musik: breites Spektrum MIT Bass, gleichmäßige Energie, moderater Fluss
    musik: bass * 0.3 + (1 - schwankung) * 0.3 + Math.min(1, energie * 3) * 0.2 + (zentroid < 2500 ? 0.2 : 0.05),
    // Sprache: mittlerer Schwerpunkt (300–2500 Hz), starke Pausen-Schwankung
    sprache: (zentroid > 250 && zentroid < 2500 ? 0.4 : 0.05) + schwankung * 0.35 + tonig * 0.1 + (1 - hoch) * 0.15,
    // Lärm: breitbandig, NICHT tonal, wenig Struktur
    laerm: (1 - tonig) * 0.5 + (1 - schwankung) * 0.2 + (1 - fluss) * 0.2 + 0.1,
  };
  const sortiert = (Object.entries(scores) as [KlangTyp, number][]).sort((a, b) => b[1] - a[1]);
  const [typ, best] = sortiert[0];
  const margin = best - sortiert[1][1];
  return { typ, konfidenz: Math.max(0.05, Math.min(0.99, best * 0.55 + margin * 2)) };
}

/* ===== 🐦 Arten-TIPP (#103/#104/#109) — kleine EIGENE Wissenstabelle, ehrlich
 * als Vermutung gelabelt (keine kopierten Texte, keine sichere Bestimmung). */
export interface VogelArt {
  name: string;
  minHz: number;
  maxHz: number;
  muster: "trillert" | "pfeift" | "zwitschert" | "ruft";
  info: string; // eigener Kurz-Steckbrief
}

export const VOGEL_ARTEN: VogelArt[] = [
  { name: "Amsel", minHz: 1500, maxHz: 3500, muster: "pfeift", info: "Melodiöser, flötender Reviergesang — oft früh morgens vom Dachfirst." },
  { name: "Kohlmeise", minHz: 3000, maxHz: 5000, muster: "ruft", info: "Rhythmisches „zi-zi-däh“ — einer der häufigsten Gartenvögel der Schweiz." },
  { name: "Buchfink", minHz: 2000, maxHz: 5500, muster: "trillert", info: "Kurze, abfallende Gesangs-Strophe mit Schnörkel am Ende." },
  { name: "Rotkehlchen", minHz: 2500, maxHz: 7000, muster: "zwitschert", info: "Perlende, wehmütige Strophen — singt auch in der Dämmerung." },
  { name: "Zaunkönig", minHz: 3500, maxHz: 8000, muster: "trillert", info: "Erstaunlich laut für den winzigen Körper, mit schnellen Trillern." },
  { name: "Haussperling", minHz: 2000, maxHz: 4000, muster: "ruft", info: "Einfaches, wiederholtes Tschilpen — meist im Trupp." },
  { name: "Mauersegler", minHz: 4000, maxHz: 8000, muster: "ruft", info: "Schrille „srii-srii“-Rufe hoch am Sommerhimmel." },
  { name: "Ringeltaube", minHz: 300, maxHz: 800, muster: "ruft", info: "Dumpfes, 5-silbiges Gurren — „gu-guuu-gu, gu-gu“." },
];

/** Dominante Frequenz + Modulation → passende Arten (max. 3), als VERMUTUNG. */
export function artenTipp(dominantHz: number, fluss: number): VogelArt[] {
  const muster = fluss > 0.5 ? ["trillert", "zwitschert"] : ["pfeift", "ruft"];
  const passend = VOGEL_ARTEN.filter((a) => dominantHz >= a.minHz * 0.8 && dominantHz <= a.maxHz * 1.2);
  return passend.sort((a, b) => Number(muster.includes(b.muster)) - Number(muster.includes(a.muster))).slice(0, 3);
}
