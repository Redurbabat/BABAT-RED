/* 🌱 LX-066 Etymologie: kuratierte Herkunfts-Notizen aus ku.wiktionary.org
 * (CC BY-SA 4.0), Zwei-Schichten-Muster wie das Basis-Lexikon — statisches
 * JSON-Asset (public/lexikon/etymologie.json), lazy per fetch geladen und
 * im Modul gecacht, NIE in localStorage. Erzeugt von
 * tools/lexikon/etymologie-ku.mjs — reine Textextraktion aus echten
 * Wiktionary-Daten, nichts erfunden; Wörter ohne parsbare Etymologie fehlen
 * bewusst statt geraten zu werden. */

type EtymologieDatei = {
  meta: { quelle: string; eintraege: number; erzeugt: string; hinweis: string };
  eintraege: Record<string, string>;
};

let cache: EtymologieDatei | null = null;
let laufend: Promise<EtymologieDatei | null> | null = null;

export function ladeEtymologie(): Promise<EtymologieDatei | null> {
  if (cache) return Promise.resolve(cache);
  if (laufend) return laufend;
  const p = fetch("lexikon/etymologie.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((d: EtymologieDatei | null) => {
      if (d && d.eintraege) { cache = d; return d; }
      return null;
    })
    .catch(() => null)
    .finally(() => { laufend = null; });
  laufend = p;
  return p;
}

/** Synchroner Zugriff für Render-Pfade (nach dem Laden). */
export function etymologieVon(lemma: string): string | null {
  return cache?.eintraege[lemma] ?? null;
}
