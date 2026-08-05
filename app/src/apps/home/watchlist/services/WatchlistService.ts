export type WatchTyp = "film" | "serie";
export type WatchStatus = "geplant" | "gesehen";

export interface Eintrag {
  id: string;
  titel: string;
  typ: WatchTyp;
  status: WatchStatus;
  bewertung: number; // 0-5
}

export interface FilterKriterien {
  typ?: WatchTyp;
  status?: WatchStatus;
  suche?: string;
}

const KEY = "redOs.watchlist";
const CAP = 500;

function klemme05(n: number): number {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 5) return 5;
  return Math.round(n);
}

export function fuegeHinzu(
  list: Eintrag[],
  daten: { titel: string; typ: WatchTyp },
  id: string,
): Eintrag[] {
  const titel = daten.titel.trim();
  if (!titel) return list;
  const neu: Eintrag = {
    id,
    titel,
    typ: daten.typ,
    status: "geplant",
    bewertung: 0,
  };
  return [neu, ...list].slice(0, CAP);
}

export function entferne(list: Eintrag[], id: string): Eintrag[] {
  return list.filter((e) => e.id !== id);
}

export function setzeStatus(
  list: Eintrag[],
  id: string,
  status: WatchStatus,
): Eintrag[] {
  return list.map((e) => (e.id === id ? { ...e, status } : e));
}

export function setzeBewertung(
  list: Eintrag[],
  id: string,
  n: number,
): Eintrag[] {
  const wert = klemme05(n);
  return list.map((e) => (e.id === id ? { ...e, bewertung: wert } : e));
}

export function filter(list: Eintrag[], kriterien: FilterKriterien): Eintrag[] {
  const suche = (kriterien.suche ?? "").trim().toLowerCase();
  return list.filter((e) => {
    if (kriterien.typ && e.typ !== kriterien.typ) return false;
    if (kriterien.status && e.status !== kriterien.status) return false;
    if (suche && !e.titel.toLowerCase().includes(suche)) return false;
    return true;
  });
}

function istEintrag(x: unknown): x is Eintrag {
  if (!x || typeof x !== "object") return false;
  const e = x as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.titel === "string" &&
    (e.typ === "film" || e.typ === "serie") &&
    (e.status === "geplant" || e.status === "gesehen") &&
    typeof e.bewertung === "number"
  );
}

/** RED sucht aus: ein zufälliger geplanter Titel (rng injizierbar, im Test deterministisch). */
export function zufallsVorschlag(list: Eintrag[], rng: () => number = Math.random): Eintrag | null {
  const geplant = list.filter((e) => e.status === "geplant");
  if (!geplant.length) return null;
  return geplant[Math.floor(rng() * geplant.length)] ?? null;
}

export function lese(): Eintrag[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(istEintrag).slice(0, CAP);
  } catch {
    return [];
  }
}

export function speichere(v: Eintrag[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(v.slice(0, CAP)));
  } catch {
    /* voll */
  }
}
