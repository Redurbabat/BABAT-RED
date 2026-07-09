import { parseNaturalDate } from "./NaturalDateService";

export interface SpracheingabeErgebnis {
  titel: string;
  datum: string | null;
}

const MAX_SUFFIX_WOERTER = 4;

/**
 * Zerlegt einen rohen Sprach-Transkript (Deutsch) in Titel + Datum.
 * Sucht zuerst den gesamten Text, dann zunehmend kürzere End-Phrasen
 * (letzte 1–4 Wörter) nach einer von `parseNaturalDate` erkannten
 * Datumsphrase. Wird eine gefunden, ist der Titel alles davor
 * (getrimmt); sonst ist der gesamte Text der Titel und `datum: null`.
 */
export function verarbeiteSpracheingabe(transkript: string, base: Date): SpracheingabeErgebnis {
  const text = transkript.trim();
  if (!text) return { titel: "", datum: null };

  const direkt = parseNaturalDate(text, base);
  if (direkt) return { titel: "", datum: direkt };

  const woerter = text.split(/\s+/);

  for (let n = 1; n <= Math.min(MAX_SUFFIX_WOERTER, woerter.length - 1); n++) {
    const suffix = woerter.slice(woerter.length - n).join(" ");
    const datum = parseNaturalDate(suffix, base);
    if (datum) {
      const titel = woerter.slice(0, woerter.length - n).join(" ").trim();
      return { titel, datum };
    }
  }

  return { titel: text, datum: null };
}

/** Prüft, ob die Web-Speech-API im aktuellen Browser verfügbar ist. */
export function isSpracherkennungVerfuegbar(): boolean {
  if (typeof window === "undefined") return false;
  return "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
}
