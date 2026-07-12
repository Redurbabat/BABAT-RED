import type { PaketWort } from "./SprachpaketeService";

/* ============================================================
 * 🎯 Lernwerkzeug für Sprach-Pakete — Merkliste (Favoriten) + Mini-Quiz.
 * Merkliste in localStorage (klein, pro Sprache); Basis-Wörterbuch bleibt Asset.
 * ============================================================ */

const KEY = "redOs.sprachpaketeMerk";

type MerkMap = Record<string, string[]>;

function leseMap(): MerkMap {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
function schreibeMap(m: MerkMap) {
  try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* Speicher voll — egal */ }
}

export function merkListe(code: string): string[] {
  return leseMap()[code] ?? [];
}

export function istGemerkt(code: string, lemma: string): boolean {
  return merkListe(code).includes(lemma);
}

/** Umschalten; gibt die neue Merkliste der Sprache zurück. */
export function toggleMerk(code: string, lemma: string): string[] {
  const m = leseMap();
  const liste = m[code] ?? [];
  m[code] = liste.includes(lemma) ? liste.filter((w) => w !== lemma) : [lemma, ...liste].slice(0, 500);
  schreibeMap(m);
  return m[code];
}

export interface QuizFrage { wort: string; frageUe: string; optionen: string[]; richtig: number }

/** Baut ein Multiple-Choice-Quiz (Fremdwort → richtige dt. Bedeutung unter 4 Optionen). */
export function baueQuiz(woerter: PaketWort[], anzahl = 10): QuizFrage[] {
  const brauchbar = woerter.filter((w) => w.ue[0] && w.ue[0].length > 0);
  if (brauchbar.length < 4) return [];
  const gemischt = [...brauchbar].sort(() => Math.random() - 0.5);
  const auswahl = gemischt.slice(0, Math.min(anzahl, gemischt.length));
  const alleUe = brauchbar.map((w) => w.ue[0]);

  return auswahl.map((w) => {
    const richtige = w.ue[0];
    const distraktoren = new Set<string>();
    let versuche = 0;
    while (distraktoren.size < 3 && versuche < 50) {
      const kand = alleUe[Math.floor(Math.random() * alleUe.length)];
      if (kand !== richtige) distraktoren.add(kand);
      versuche++;
    }
    const optionen = [richtige, ...distraktoren].sort(() => Math.random() - 0.5);
    return { wort: w.w, frageUe: richtige, optionen, richtig: optionen.indexOf(richtige) };
  });
}
