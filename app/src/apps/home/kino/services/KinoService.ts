/* ============================================================
 * 🎬 RED Kino — Film- & Serien-Sammlung (home-Domäne).
 * Reine, testbare Logik (CRUD, Filter, Sortierung, Statistik) +
 * gerätelokaler Store (localStorage `redOs.kino`). Dazu ein
 * kuratierter Katalog gefeierter Titel (data/filmKatalog.ts).
 * ============================================================ */

export type FilmTyp = "film" | "serie";
export type FilmStatus = "gesehen" | "geplant";

export interface Film {
  id: string;
  titel: string;
  jahr: number;       // 0 = unbekannt
  typ: FilmTyp;
  genre: string;
  regie: string;      // Regisseur:in, "" = unbekannt
  bewertung: number;  // 0–10, 0 = nicht bewertet
  status: FilmStatus;
  notiz: string;
  gesehenAm: string;  // ISO oder ""
}

export interface FilmEingabe {
  titel: string;
  jahr?: number;
  typ?: FilmTyp;
  genre?: string;
  regie?: string;
  bewertung?: number;
  status?: FilmStatus;
  notiz?: string;
  gesehenAm?: string;
}

const KEY = "redOs.kino";
const CAP = 2000;

const klemmBewertung = (n: number): number => {
  if (typeof n !== "number" || isNaN(n)) return 0;
  return Math.max(0, Math.min(10, Math.round(n)));
};

/** Film hinzufügen (rein, kein Mutieren). */
export function fuegeHinzu(list: Film[], e: FilmEingabe, id: string): Film[] {
  const titel = e.titel.trim();
  if (!titel) return list;
  return [{
    id, titel,
    jahr: typeof e.jahr === "number" && e.jahr > 0 ? Math.floor(e.jahr) : 0,
    typ: e.typ === "serie" ? "serie" : "film",
    genre: (e.genre ?? "").trim(),
    regie: (e.regie ?? "").trim(),
    bewertung: klemmBewertung(e.bewertung ?? 0),
    status: e.status === "geplant" ? "geplant" : "gesehen",
    notiz: (e.notiz ?? "").trim(),
    gesehenAm: e.gesehenAm ?? "",
  }, ...list];
}

export function entferne(list: Film[], id: string): Film[] {
  return list.filter((f) => f.id !== id);
}
export function aktualisiere(list: Film[], id: string, patch: Partial<Film>): Film[] {
  return list.map((f) => (f.id === id ? { ...f, ...patch, bewertung: patch.bewertung != null ? klemmBewertung(patch.bewertung) : f.bewertung } : f));
}
export function setzeBewertung(list: Film[], id: string, n: number): Film[] {
  return list.map((f) => (f.id === id ? { ...f, bewertung: klemmBewertung(n) } : f));
}
export function setzeStatus(list: Film[], id: string, status: FilmStatus): Film[] {
  return list.map((f) => (f.id === id ? { ...f, status } : f));
}

export interface FilmFilter { typ?: FilmTyp; status?: FilmStatus; genre?: string; suche?: string; }
export function filter(list: Film[], k: FilmFilter): Film[] {
  const s = (k.suche ?? "").trim().toLowerCase();
  return list.filter((f) => {
    if (k.typ && f.typ !== k.typ) return false;
    if (k.status && f.status !== k.status) return false;
    if (k.genre && f.genre.toLowerCase() !== k.genre.toLowerCase()) return false;
    if (s && !(`${f.titel} ${f.genre} ${f.regie} ${f.notiz}`.toLowerCase().includes(s))) return false;
    return true;
  });
}

export type SortModus = "bewertung" | "jahr" | "titel" | "regie" | "neu";
export function sortiere(list: Film[], modus: SortModus): Film[] {
  const a = list.slice();
  if (modus === "bewertung") a.sort((x, y) => y.bewertung - x.bewertung || x.titel.localeCompare(y.titel, "de"));
  else if (modus === "jahr") a.sort((x, y) => y.jahr - x.jahr || x.titel.localeCompare(y.titel, "de"));
  else if (modus === "titel") a.sort((x, y) => x.titel.localeCompare(y.titel, "de"));
  else if (modus === "regie") a.sort((x, y) => (x.regie || "￿").localeCompare(y.regie || "￿", "de") || x.titel.localeCompare(y.titel, "de"));
  // "neu" = Einfügereihenfolge (neueste zuerst, bleibt wie in der Liste)
  return a;
}

/** Alle vorkommenden Genres (sortiert, ohne Leere). */
export function genresAus(list: Film[]): string[] {
  return [...new Set(list.map((f) => f.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
}

export interface KinoStatistik {
  gesamt: number; gesehen: number; geplant: number; filme: number; serien: number;
  schnittBewertung: number; topGenre: string; topRegie: string; besteFilme: Film[];
}
const topAus = (list: Film[], feld: (f: Film) => string): string => {
  const zahl = new Map<string, number>();
  for (const f of list) { const v = feld(f); if (v) zahl.set(v, (zahl.get(v) ?? 0) + 1); }
  return [...zahl.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de"))[0]?.[0] ?? "—";
};
export function statistik(list: Film[]): KinoStatistik {
  const gesehen = list.filter((f) => f.status === "gesehen");
  const bewertet = list.filter((f) => f.bewertung > 0);
  const schnitt = bewertet.length ? Math.round((bewertet.reduce((s, f) => s + f.bewertung, 0) / bewertet.length) * 10) / 10 : 0;
  const besteFilme = list.slice().filter((f) => f.bewertung > 0).sort((a, b) => b.bewertung - a.bewertung).slice(0, 3);
  return {
    gesamt: list.length, gesehen: gesehen.length, geplant: list.length - gesehen.length,
    filme: list.filter((f) => f.typ === "film").length, serien: list.filter((f) => f.typ === "serie").length,
    schnittBewertung: schnitt, topGenre: topAus(list, (f) => f.genre), topRegie: topAus(list, (f) => f.regie), besteFilme,
  };
}

/** Prüfen, ob ein Titel (Jahr) schon in der Sammlung ist (für Katalog-Übernahme). */
export function schonInSammlung(list: Film[], titel: string, jahr: number): boolean {
  const t = titel.trim().toLowerCase();
  return list.some((f) => f.titel.trim().toLowerCase() === t && (jahr === 0 || f.jahr === 0 || f.jahr === jahr));
}

/** RED sucht aus: ein zufälliger geplanter Titel (rng injizierbar, im Test deterministisch). */
export function zufallsVorschlag(list: Film[], rng: () => number = Math.random): Film | null {
  const geplant = list.filter((f) => f.status === "geplant");
  if (!geplant.length) return null;
  return geplant[Math.floor(rng() * geplant.length)] ?? null;
}

// ---- Export / Import (Backup, Portabilität) ----
export interface KinoExport { typ: "red-kino"; version: 1; filme: Film[]; }
export function exportiere(list: Film[]): KinoExport {
  return { typ: "red-kino", version: 1, filme: list };
}
/** Parst Roh-JSON (Objekt mit `filme` ODER blankes Array), übernimmt gültige,
 * nicht-doppelte Titel mit frischen Ids. Rein & robust. */
export function importiere(list: Film[], roh: unknown, mkId: (i: number) => string): { liste: Film[]; neu: number } {
  const arr: unknown[] = Array.isArray(roh) ? roh
    : (roh && typeof roh === "object" && Array.isArray((roh as { filme?: unknown }).filme)) ? (roh as { filme: unknown[] }).filme
    : [];
  let liste = list.slice();
  let neu = 0;
  arr.forEach((r, i) => {
    if (!r || typeof r !== "object") return;
    const f = r as Partial<Film>;
    const titel = typeof f.titel === "string" ? f.titel.trim() : "";
    if (!titel) return;
    const jahr = Number(f.jahr) || 0;
    if (schonInSammlung(liste, titel, jahr)) return;
    liste = fuegeHinzu(liste, {
      titel, jahr, typ: f.typ === "serie" ? "serie" : "film",
      genre: typeof f.genre === "string" ? f.genre : "",
      regie: typeof f.regie === "string" ? f.regie : "",
      bewertung: Number(f.bewertung) || 0,
      status: f.status === "geplant" ? "geplant" : "gesehen",
      notiz: typeof f.notiz === "string" ? f.notiz : "",
      gesehenAm: typeof f.gesehenAm === "string" ? f.gesehenAm : "",
    }, mkId(i));
    neu++;
  });
  return { liste, neu };
}

// ---- gerätelokaler Store ----
export function lese(): Film[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return arr.filter((f) => f && typeof f.titel === "string").map((f) => ({
      id: String(f.id), titel: String(f.titel), jahr: Number(f.jahr) || 0,
      typ: f.typ === "serie" ? "serie" : "film", genre: String(f.genre ?? ""),
      regie: String(f.regie ?? ""),
      bewertung: klemmBewertung(Number(f.bewertung) || 0),
      status: f.status === "geplant" ? "geplant" : "gesehen",
      notiz: String(f.notiz ?? ""), gesehenAm: String(f.gesehenAm ?? ""),
    } as Film));
  } catch { return []; }
}
export function speichere(list: Film[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP))); } catch { /* voll */ }
}
