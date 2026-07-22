export interface Geschenk {
  id: string;
  person: string;
  idee: string;
  anlass: string;
  budget: number;
  erledigt: boolean;
}

export interface GeschenkEingabe {
  person: string;
  idee: string;
  anlass: string;
  budget: number;
}

const KEY = "redOs.geschenke";
const CAP = 300;

export function lese(): Geschenk[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (g): g is Geschenk =>
          !!g &&
          typeof g.id === "string" &&
          typeof g.person === "string" &&
          typeof g.idee === "string" &&
          typeof g.anlass === "string" &&
          typeof g.budget === "number" &&
          typeof g.erledigt === "boolean",
      )
      .slice(0, CAP);
  } catch {
    return [];
  }
}

export function speichere(v: Geschenk[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(v.slice(0, CAP)));
  } catch {
    /* Speicher voll */
  }
}

export function fuegeHinzu(
  list: Geschenk[],
  eingabe: GeschenkEingabe,
  id: string,
): Geschenk[] {
  const budget =
    Number.isFinite(eingabe.budget) && eingabe.budget > 0 ? eingabe.budget : 0;
  const neu: Geschenk = {
    id,
    person: eingabe.person.trim(),
    idee: eingabe.idee.trim(),
    anlass: eingabe.anlass.trim(),
    budget,
    erledigt: false,
  };
  return [neu, ...list].slice(0, CAP);
}

export function entferne(list: Geschenk[], id: string): Geschenk[] {
  return list.filter((g) => g.id !== id);
}

export function toggleErledigt(list: Geschenk[], id: string): Geschenk[] {
  return list.map((g) =>
    g.id === id ? { ...g, erledigt: !g.erledigt } : g,
  );
}

export function filter(list: Geschenk[], suche: string): Geschenk[] {
  const q = suche.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (g) =>
      g.person.toLowerCase().includes(q) ||
      g.idee.toLowerCase().includes(q) ||
      g.anlass.toLowerCase().includes(q),
  );
}

export function summeBudget(list: Geschenk[], nurOffen: boolean): number {
  return list.reduce(
    (sum, g) => (nurOffen && g.erledigt ? sum : sum + g.budget),
    0,
  );
}
