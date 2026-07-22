export interface Lesezeichen {
  id: string;
  titel: string;
  url: string;
  tag: string;
}

const KEY = "redOs.lesezeichen";
const CAP = 200;

/** Ergänzt "https://", falls die URL kein Schema hat. */
export function normalisiereUrl(url: string): string {
  const t = url.trim();
  if (t === "") return t;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(t)) return t;
  return "https://" + t;
}

function istGueltig(x: unknown): x is Lesezeichen {
  if (typeof x !== "object" || x === null) return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    typeof l.titel === "string" &&
    typeof l.url === "string" &&
    typeof l.tag === "string"
  );
}

export function lese(): Lesezeichen[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter(istGueltig) : [];
  } catch {
    return [];
  }
}

export function speichere(list: Lesezeichen[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP)));
  } catch {
    /* Speicher voll */
  }
}

/** Fügt ein neues Lesezeichen vorne hinzu (rein, ohne Mutation). */
export function fuegeHinzu(
  list: Lesezeichen[],
  eintrag: { titel: string; url: string; tag: string },
  id: string,
): Lesezeichen[] {
  const neu: Lesezeichen = {
    id,
    titel: eintrag.titel.trim(),
    url: normalisiereUrl(eintrag.url),
    tag: eintrag.tag.trim(),
  };
  return [neu, ...list];
}

/** Entfernt ein Lesezeichen anhand der id (rein, ohne Mutation). */
export function entferne(list: Lesezeichen[], id: string): Lesezeichen[] {
  return list.filter((l) => l.id !== id);
}

/** Filtert case-insensitiv über titel, url und tag. */
export function filter(list: Lesezeichen[], suche: string): Lesezeichen[] {
  const s = suche.trim().toLowerCase();
  if (s === "") return list;
  return list.filter(
    (l) =>
      l.titel.toLowerCase().includes(s) ||
      l.url.toLowerCase().includes(s) ||
      l.tag.toLowerCase().includes(s),
  );
}
