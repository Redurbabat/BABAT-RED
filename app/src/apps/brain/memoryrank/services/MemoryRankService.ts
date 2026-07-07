import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseWikilinks, parseTags, notizTyp } from "../../wissen/services/WissenService";

/* ============================================================
 * 🏅 MemoryRank — „Google hat PageRank, RED hat MemoryRank" (Nutzer-Vision #1).
 * Jede Notiz bekommt einen dynamischen Wert statt nur gespeichert zu werden:
 * strukturelle Zentralität (echtes PageRank über den [[Wikilink]]-Graphen)
 * × Typ-Gewicht (Entscheidungen/Projekte zählen mehr) × Frische × Favorit.
 * Rein abgeleitet, deterministisch, offline — keine Datenhaltung, kein Server.
 * Privat: nur redOs.notizen (Tagebuch/Tresor/Intima bleiben außen vor).
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

/** Typ-Gewicht: was hat dein Denken am stärksten geprägt? */
const TYP_GEWICHT: Record<string, number> = {
  decision: 1.55, project: 1.35, research: 1.22, book: 1.15, person: 1.1,
  meeting: 1.08, topic: 1.0, daily: 0.72,
};

export interface RangEintrag {
  notiz: WissenNotiz;
  score: number;        // 0..100, normalisiert auf den Spitzenreiter
  pagerank: number;     // rohes PageRank (Summe = 1)
  eingehend: number;    // Backlinks (wie oft auf die Notiz verwiesen wird)
  ausgehend: number;    // eigene [[Links]]
  frischeTage: number;  // Tage seit letzter Änderung
  gruende: string[];    // menschenlesbare Begründung des Rangs
}

export interface HeatEintrag { tag: string; gewicht: number; anzahl: number }

export interface MemoryRankErgebnis {
  eintraege: RangEintrag[];      // absteigend nach score
  heatmap: HeatEintrag[];        // Themen (Tags) nach kumuliertem Rang
  gesamt: number;                // Anzahl gewerteter Notizen
  iterationen: number;
}

/** Tage zwischen ISO-Datum und heute (>= 0). */
function tageSeit(iso: string | undefined, heute: Date): number {
  if (!iso) return 999;
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return 999;
  return Math.max(0, Math.round((heute.getTime() - d) / 86_400_000));
}

/**
 * MemoryRank für alle Notizen. `heute` injizierbar für deterministische Tests.
 * PageRank: Power-Iteration, Dämpfung 0.85, Dangling-Knoten korrekt umverteilt.
 */
export function berechneMemoryRank(db: DB, heute: Date = new Date()): MemoryRankErgebnis {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const n = notizen.length;
  if (!n) return { eintraege: [], heatmap: [], gesamt: 0, iterationen: 0 };

  const titelIdx = new Map<string, number>();
  notizen.forEach((x, i) => titelIdx.set(norm(x.titel), i));

  // Adjazenz aus [[Wikilinks]] (auf existierende Notizen, keine Selbst-Kanten)
  const ziele: number[][] = notizen.map((x, i) => {
    const set = new Set<number>();
    for (const l of parseWikilinks(x.inhalt)) {
      const j = titelIdx.get(norm(l));
      if (j != null && j !== i) set.add(j);
    }
    return [...set];
  });
  const eingehendCount = new Array(n).fill(0);
  ziele.forEach((ts) => ts.forEach((j) => { eingehendCount[j] += 1; }));

  // PageRank-Power-Iteration
  const d = 0.85;
  let rank = new Array(n).fill(1 / n);
  let iter = 0;
  for (; iter < 40; iter++) {
    const next = new Array(n).fill((1 - d) / n);
    let dangling = 0;
    for (let i = 0; i < n; i++) {
      if (ziele[i].length === 0) { dangling += rank[i]; continue; }
      const teil = (d * rank[i]) / ziele[i].length;
      for (const j of ziele[i]) next[j] += teil;
    }
    // Dangling-Masse gleichmäßig verteilen
    const extra = (d * dangling) / n;
    for (let i = 0; i < n; i++) next[i] += extra;
    // Konvergenz?
    let delta = 0;
    for (let i = 0; i < n; i++) delta += Math.abs(next[i] - rank[i]);
    rank = next;
    if (delta < 1e-6) { iter++; break; }
  }

  const eintraege: RangEintrag[] = notizen.map((notiz, i) => {
    const frischeTage = tageSeit(notiz.geaendert || notiz.erstellt, heute);
    const frische = Math.exp(-frischeTage / 120); // 0..1, Halbwert ~83 Tage
    const typ = notizTyp(notiz);
    const typG = (typ && TYP_GEWICHT[typ]) || 1.0;
    const favG = notiz.favorit ? 1.15 : 1.0;
    const roh = rank[i] * typG * (0.55 + 0.45 * frische) * favG;

    const gruende: string[] = [];
    if (eingehendCount[i] > 0) gruende.push(`${eingehendCount[i]}× verlinkt`);
    if (ziele[i].length > 0) gruende.push(`${ziele[i].length} Verbindungen`);
    if (typ && typG > 1.1) gruende.push(TYP_LABEL_KURZ[typ] || typ);
    if (notiz.favorit) gruende.push("⭐ Favorit");
    if (frischeTage <= 7) gruende.push("kürzlich bearbeitet");
    else if (frischeTage >= 180) gruende.push("Klassiker");
    if (!gruende.length) gruende.push("Grundwert");

    return { notiz, score: roh, pagerank: rank[i], eingehend: eingehendCount[i], ausgehend: ziele[i].length, frischeTage, gruende };
  });

  // Normalisieren auf 0..100 (Spitzenreiter = 100)
  const max = Math.max(...eintraege.map((e) => e.score), 1e-9);
  eintraege.forEach((e) => { e.score = Math.round((e.score / max) * 100); });
  eintraege.sort((a, b) => b.score - a.score || b.eingehend - a.eingehend);

  // Memory-Heatmap: Themen (Tags) nach kumuliertem Rang der Notizen, die sie tragen
  const tagMap = new Map<string, { gewicht: number; anzahl: number }>();
  eintraege.forEach((e) => {
    for (const t of parseTags(e.notiz.inhalt)) {
      const cur = tagMap.get(t) || { gewicht: 0, anzahl: 0 };
      cur.gewicht += e.score;
      cur.anzahl += 1;
      tagMap.set(t, cur);
    }
  });
  const heatmap: HeatEintrag[] = [...tagMap.entries()]
    .map(([tag, v]) => ({ tag, gewicht: v.gewicht, anzahl: v.anzahl }))
    .sort((a, b) => b.gewicht - a.gewicht)
    .slice(0, 24);

  return { eintraege, heatmap, gesamt: n, iterationen: iter };
}

const TYP_LABEL_KURZ: Record<string, string> = {
  decision: "⚖️ Decision", project: "📌 Projekt", research: "🔬 Research",
  book: "📖 Buch", person: "👤 Person", meeting: "🤝 Meeting",
};
