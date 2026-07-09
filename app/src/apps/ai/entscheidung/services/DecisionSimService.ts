import type { DB } from "../../../../database/schema";
import { baueKnowledgeDna } from "../../../brain/dna/services/KnowledgeDnaService";

/* ============================================================
 * ⚖️ Decision Simulator — vor einer Entscheidung simuliert RED die Optionen
 * gegen DEINE Daten (Nutzer-Vision #5). KEINE Zukunftsvorhersage, sondern ein
 * ehrlicher Abgleich: Wie stark zahlt jede Option auf deine offenen Ziele und
 * deine Knowledge-DNA-Themen ein? Deterministisch, lokal. Danach optional in
 * den AI Council (RatService) für die LLM-Debatte.
 * Privat: liest nur db.ziele + abgeleitete Themen — kein Tagebuch/Tresor.
 * ============================================================ */

const STOPP = new Set(["und","oder","der","die","das","ein","eine","mit","von","für","auf","zum","zur","aus","the","and","for","ich","mir","mein","meine","werde","will","mehr","dann","noch","aber","auch"]);

function begriffe(text: string): Set<string> {
  return new Set(
    text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOPP.has(w)),
  );
}

export interface OptionAnalyse {
  option: string;
  score: number;              // 0..100 relativ zur besten Option
  roh: number;
  zieleTreffer: string[];     // offene Ziele, auf die die Option einzahlt
  themenTreffer: string[];    // DNA-Themen, die die Option berührt
  dafuer: string[];           // „spricht dafür"
  pruefen: string[];          // „zu prüfen"
}

export interface Simulation {
  frage: string;
  optionen: OptionAnalyse[];  // absteigend nach Score
  empfehlung: string | null;
  basisZiele: number;
  basisThemen: number;
}

/* Mehr Optionen sind keine Entscheidung mehr, sondern eine Liste — und ungebremst
 * würde jede Option eine volle Begriffs-Analyse kosten. */
const MAX_OPTIONEN = 10;

export function simuliereEntscheidung(db: DB, frage: string, optionen: string[]): Simulation {
  // Leere/Ein-Zeichen-"Optionen" raus — sonst kann ein leerer String mit roh=1 die Empfehlung "gewinnen".
  const opt = optionen.map((o) => o.trim()).filter((o) => o.length >= 2).slice(0, MAX_OPTIONEN);
  const offeneZiele = (db.ziele || []).filter((z) => !z.done);
  const themen = baueKnowledgeDna(db).themen.slice(0, 12);

  const analysen: OptionAnalyse[] = opt.map((option) => {
    const w = begriffe(option);
    const zieleTreffer = offeneZiele
      .filter((z) => [...begriffe(z.txt)].some((b) => w.has(b)))
      .map((z) => z.txt).slice(0, 4);
    const themenTreffer = themen
      .filter((t) => w.has(t.tag) || [...w].some((b) => b.includes(t.tag) || t.tag.includes(b)))
      .map((t) => t.tag).slice(0, 4);

    const dafuer: string[] = [];
    if (zieleTreffer.length) dafuer.push(`zahlt auf ${zieleTreffer.length} offene(s) Ziel(e) ein`);
    if (themenTreffer.length) dafuer.push(`trifft deine Themen ${themenTreffer.map((t) => "#" + t).join(" ")}`);
    if (!dafuer.length) dafuer.push("neutral zu deinen aktuellen Zielen/Themen");

    const pruefen: string[] = [];
    if (!zieleTreffer.length) pruefen.push("kein direkter Ziel-Bezug erkennbar — bewusst?");
    if (!themenTreffer.length) pruefen.push("berührt keins deiner Kernthemen");

    const roh = zieleTreffer.length * 3 + themenTreffer.length * 2 + 1;
    return { option, score: 0, roh, zieleTreffer, themenTreffer, dafuer, pruefen };
  });

  const max = Math.max(...analysen.map((a) => a.roh), 1);
  analysen.forEach((a) => { a.score = Math.round((a.roh / max) * 100); });
  analysen.sort((a, b) => b.roh - a.roh);

  // Empfehlung nur, wenn es einen klaren Sieger gibt (nicht alle gleichauf)
  const empfehlung = analysen.length >= 2 && analysen[0].roh > analysen[1].roh ? analysen[0].option
    : analysen.length === 1 ? analysen[0].option : null;

  return { frage: frage.trim(), optionen: analysen, empfehlung, basisZiele: offeneZiele.length, basisThemen: themen.length };
}
