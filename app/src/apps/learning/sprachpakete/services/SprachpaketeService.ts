/* ============================================================
 * 🌍 Sprach-Pakete — Loader für die PolyWorld-Inhalte (Team Integrator).
 *
 * ZWEI-SCHICHTEN-REGEL: Diese Inhalte sind STATISCHE ASSETS
 * (public/lexikon/polyworld/*.json, erzeugt von tools/lexikon/polyworld-etl.mjs)
 * und werden lazy per fetch geladen + im Modul-Cache gehalten — NIEMALS in
 * localStorage/DB (sonst sprengt es die ~5-MB-Grenze). Nur Lesen, kein Schreiben.
 * ============================================================ */

const BASIS = `${import.meta.env.BASE_URL}lexikon/polyworld`;

export interface PaketWort { w: string; ue: string[]; pos?: string; cefr?: string; ipa?: string; bsp?: { t: string; ue: string } }
export interface PaketAsset { meta: { sprache: string; name: string; richtung: string; anzahl: number; quelle: string; erzeugt: string }; eintraege: PaketWort[] }
export interface SprachInfo { code: string; name: string; anzahl: number }
export interface PaketManifest { erzeugt: string; quelle: string; woerterGesamt: number; grammatik: number; texte: number; sprachen: Record<string, { name: string; anzahl: number }> }
export interface Grammatik { id: string; sprache: string; cefr: string; kategorie: string; titel: string; md: string; tabellen: { title?: string; header: string[]; rows: string[][] }[]; ausnahmen: string[] }
export interface LeseText { id: string; sprache: string; basis: string; cefr: string; genre: string; titel: string; saetze: { text: string; translation: string }[] }
export interface Konjugation { sprache: string; lemma: string; paradigm: Record<string, Record<string, string>> }
export interface Thema { key: string; titel: string; titles: Record<string, string>; woerter: Record<string, PaketWort[]> }

let manifestCache: PaketManifest | null = null;
const paketCache: Record<string, PaketAsset> = {};
let grammatikCache: Grammatik[] | null = null;
let texteCache: LeseText[] | null = null;

async function holen<T>(datei: string): Promise<T | null> {
  try {
    const r = await fetch(`${BASIS}/${datei}`);
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

export async function ladeManifest(): Promise<PaketManifest | null> {
  if (manifestCache) return manifestCache;
  const m = await holen<PaketManifest>("manifest.json");
  if (m) manifestCache = m;
  return m;
}

export async function ladeSprachen(): Promise<SprachInfo[]> {
  const m = await ladeManifest();
  if (!m) return [];
  return Object.entries(m.sprachen).map(([code, v]) => ({ code, name: v.name, anzahl: v.anzahl }));
}

export async function ladePaket(code: string): Promise<PaketAsset | null> {
  if (paketCache[code]) return paketCache[code];
  const p = await holen<PaketAsset>(`${code}.json`);
  if (p) paketCache[code] = p;
  return p;
}

export async function ladeGrammatik(): Promise<Grammatik[]> {
  if (grammatikCache) return grammatikCache;
  grammatikCache = (await holen<Grammatik[]>("grammatik.json")) ?? [];
  return grammatikCache;
}

export async function ladeTexte(): Promise<LeseText[]> {
  if (texteCache) return texteCache;
  texteCache = (await holen<LeseText[]>("texte.json")) ?? [];
  return texteCache;
}

let konjCache: Konjugation[] | null = null;
export async function ladeKonjugationen(): Promise<Konjugation[]> {
  if (konjCache) return konjCache;
  konjCache = (await holen<Konjugation[]>("konjugationen.json")) ?? [];
  return konjCache;
}

let themenCache: Thema[] | null = null;
export async function ladeThemen(): Promise<Thema[]> {
  if (themenCache) return themenCache;
  themenCache = (await holen<Thema[]>("themen.json")) ?? [];
  return themenCache;
}

/** Wörterbuch-Suche: Lemma ODER deutsche Bedeutung, optional CEFR-Filter. */
export function sucheWoerter(eintraege: PaketWort[], q: string, cefr: string, max = 200): PaketWort[] {
  const norm = q.trim().toLowerCase();
  let treffer = eintraege;
  if (cefr) treffer = treffer.filter((e) => e.cefr === cefr);
  if (norm) {
    treffer = treffer.filter((e) =>
      e.w.toLowerCase().includes(norm) || e.ue.some((u) => u.toLowerCase().includes(norm)),
    );
  }
  return treffer.slice(0, max);
}
