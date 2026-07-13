/* ============================================================
 * Lokale Relevanz-Suche (BM25-lite) — EINE Quelle für alle Text-
 * Suchen in RED (Wissen/Vault, später Memory-Fakten, RAG-Kontext).
 * Kein Server, keine Embeddings, kein Vektorspeicher: reine
 * Token-Statistik über die vorhandenen Dokumente, deterministisch,
 * synchron, läuft in <1ms für ein paar tausend Notizen.
 *
 * Warum nicht nur `includes(query)` wie bisher: Substring-Suche
 * verlangt die exakte Wortfolge und findet "Garten Werkzeug" nicht
 * bei der Anfrage "Werkzeug Garten". BM25 bewertet jeden Anfrage-
 * Begriff einzeln (seltene Begriffe zählen mehr als häufige) und
 * summiert — robuster gegen Wortreihenfolge, Tippfehler in EINEM
 * Wort schaden nicht der ganzen Anfrage.
 * ============================================================ */

/** Zerlegt Text in Kleinbuchstaben-Tokens (unicode-bewusst: äöüß, êîûşç). */
export function tokenisiere(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .normalize("NFKC")
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length >= 2);
}

const K1 = 1.5;
const B = 0.75;

/** Bewertet & sortiert `items` nach BM25-Relevanz zu `q` (höchste zuerst).
 * Items ohne jeden Treffer werden herausgefiltert. Leere Anfrage ⇒ Items unverändert. */
export function sucheRelevant<T>(items: T[], q: string, getText: (item: T) => string): T[] {
  const anfrage = tokenisiere(q);
  if (!anfrage.length) return items;

  const dokTokens = items.map((it) => tokenisiere(getText(it)));
  const n = items.length;
  if (!n) return [];
  const laengen = dokTokens.map((t) => t.length);
  const avgLen = laengen.reduce((a, b) => a + b, 0) / n || 1;

  /* Substring statt exakte Token-Gleichheit: Deutsch ist stark kompositions-/flexionsfreudig
   * ("auto" soll "automatisch"/"Automobil" weiter treffen, wie es die alte includes()-Suche
   * auch tat) — ein exakter Token-Vergleich hätte hier gegenüber der alten Substring-Suche
   * einen echten Recall-Verlust bedeutet, nicht nur eine Verbesserung. */
  const treffer = (tok: string, begriff: string) => tok.includes(begriff);

  // Dokumentfrequenz je Anfrage-Begriff (in wie vielen Dokumenten kommt der Begriff vor).
  const df = new Map<string, number>();
  for (const begriff of new Set(anfrage)) {
    let count = 0;
    for (const toks of dokTokens) if (toks.some((t) => treffer(t, begriff))) count++;
    df.set(begriff, count);
  }

  const scored = items.map((item, i) => {
    const toks = dokTokens[i];
    const laenge = laengen[i];
    let score = 0;
    for (const begriff of anfrage) {
      const freq = toks.filter((t) => treffer(t, begriff)).length;
      if (!freq) continue;
      const doku = df.get(begriff) || 0;
      const idf = Math.log(1 + (n - doku + 0.5) / (doku + 0.5));
      score += idf * (freq * (K1 + 1)) / (freq + K1 * (1 - B + B * (laenge / avgLen)));
    }
    return { item, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.item);
}
