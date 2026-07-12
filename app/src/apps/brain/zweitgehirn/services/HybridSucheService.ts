import type { WissenNotiz } from "../../../../database/schema";
import { parseTags } from "../../wissen/services/WissenService";
import { sucheRelevant, tokenisiere } from "../../../../utils/textRelevanz";

/* ============================================================
 * 🔎 Hybrid-Suche (RRF) — für RED Zweitgehirn.
 *
 * Idee aus secondbrain-ai (MIT) portiert, aber BROWSER-ONLY & clean-room:
 * dort werden Volltext- und Vektor-Rangliste per Reciprocal-Rank-Fusion (RRF)
 * verschmolzen. RED hat KEINEN Vektorspeicher (Local-First-Boden) — statt der
 * semantischen Liste fusionieren wir zwei komplementäre lexikalische Ränge:
 *   A) BM25 über den GANZEN Notiztext (Recall)
 *   B) BM25 nur über Titel + #tags (Präzision)
 * RRF: score = Σ 1/(K + rang_i). Danach leichte Metadaten-Gewichte
 * (Frische, Favorit) wie in der Kopf-Hybrid-Formel. Deterministisch, synchron.
 * ============================================================ */

const K = 60; // RRF-Standardkonstante (secondbrain-ai retrieval/hybrid).

export interface HybridTreffer {
  notiz: WissenNotiz;
  score: number;
  /** Bester belegender Textausschnitt (für Snippet/Extraktiv-Antwort). */
  beleg: string;
}

function volltext(n: WissenNotiz): string {
  return `${n.titel} ${parseTags(n.inhalt).join(" ")} ${n.inhalt}`;
}
function titelText(n: WissenNotiz): string {
  return `${n.titel} ${parseTags(n.inhalt).join(" ")}`;
}

/** Tage seit letzter Änderung → sanfter Frische-Bonus (0…0.25). */
function frischeBonus(n: WissenNotiz): number {
  const t = Date.parse(n.geaendert || n.erstellt || "");
  if (!Number.isFinite(t)) return 0;
  const tage = (Date.now() - t) / 86_400_000;
  if (tage <= 7) return 0.25;
  if (tage <= 30) return 0.15;
  if (tage <= 90) return 0.07;
  return 0;
}

function rangKarte(sortiert: WissenNotiz[]): Map<string, number> {
  const m = new Map<string, number>();
  sortiert.forEach((n, i) => m.set(n.id, i + 1));
  return m;
}

/** Bester belegender Satz einer Notiz zur Anfrage (für Snippet / Extraktiv-Antwort). */
export function besterBeleg(notiz: WissenNotiz, frage: string, maxLen = 240): string {
  const begriffe = new Set(tokenisiere(frage));
  const saetze = (notiz.inhalt || "")
    .replace(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g, "$1")
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  let best = "";
  let bestScore = -1;
  for (const s of saetze) {
    const toks = new Set(tokenisiere(s));
    let score = 0;
    for (const b of begriffe) if ([...toks].some((t) => t.includes(b))) score++;
    if (score > bestScore) { bestScore = score; best = s; }
  }
  if (!best) best = saetze[0] || notiz.titel;
  return best.length > maxLen ? best.slice(0, maxLen - 1).trimEnd() + "…" : best;
}

/**
 * Hybrid-Suche über Notizen. Leere Anfrage ⇒ [] (die View zeigt dann Zuletzt-Notizen).
 */
export function hybridSuche(notizen: WissenNotiz[], frage: string, limit = 20): HybridTreffer[] {
  if (!frage.trim() || !notizen.length) return [];

  const listeA = sucheRelevant(notizen, frage, volltext);
  const listeB = sucheRelevant(notizen, frage, titelText);
  const rangA = rangKarte(listeA);
  const rangB = rangKarte(listeB);

  const ids = new Set<string>([...rangA.keys(), ...rangB.keys()]);
  const byId = new Map(notizen.map((n) => [n.id, n]));

  const treffer: HybridTreffer[] = [];
  for (const id of ids) {
    const n = byId.get(id);
    if (!n) continue;
    let rrf = 0;
    if (rangA.has(id)) rrf += 1 / (K + rangA.get(id)!);
    if (rangB.has(id)) rrf += 1 / (K + rangB.get(id)!);
    const score = rrf * (1 + frischeBonus(n)) * (n.favorit ? 1.15 : 1);
    treffer.push({ notiz: n, score, beleg: besterBeleg(n, frage) });
  }
  treffer.sort((a, b) => b.score - a.score);
  return treffer.slice(0, limit);
}
