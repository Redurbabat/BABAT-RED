export interface Baustein {
  id: string;
  name: string;
  text: string;
}

const KEY = "redOs.textbausteine";
const CAP = 100;

let idZaehler = 0;
function neueId(): string {
  idZaehler += 1;
  return `tb_${Date.now().toString(36)}_${idZaehler}`;
}

export function beispiele(): Baustein[] {
  return [
    {
      id: "beispiel_absage",
      name: "Termin-Absage",
      text: "Guten Tag {{name}},\n\nleider muss ich unseren Termin am {{datum}} absagen. Ich melde mich, um einen neuen Termin zu vereinbaren.\n\nFreundliche Grüsse",
    },
    {
      id: "beispiel_rueckruf",
      name: "Rückruf-Bitte",
      text: "Hallo {{name}},\n\nkönnten Sie mich bitte unter {{telefon}} zurückrufen? Es geht um {{thema}}.\n\nBesten Dank!",
    },
    {
      id: "beispiel_bestaetigung",
      name: "Termin-Bestätigung",
      text: "Guten Tag {{name}},\n\nhiermit bestätige ich unseren Termin am {{datum}} um {{uhrzeit}} Uhr.\n\nFreundliche Grüsse",
    },
  ];
}

export function lese(): Baustein[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return beispiele();
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (b): b is Baustein =>
        !!b &&
        typeof b === "object" &&
        typeof b.id === "string" &&
        typeof b.name === "string" &&
        typeof b.text === "string",
    );
  } catch {
    return [];
  }
}

export function speichere(list: Baustein[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP)));
  } catch {
    /* Speicher voll */
  }
}

export function fuegeHinzu(
  list: Baustein[],
  eintrag: { name: string; text: string },
  id?: string,
): Baustein[] {
  const baustein: Baustein = {
    id: id ?? neueId(),
    name: eintrag.name,
    text: eintrag.text,
  };
  return [baustein, ...list];
}

export function entferne(list: Baustein[], id: string): Baustein[] {
  return list.filter((b) => b.id !== id);
}

export function aendere(
  list: Baustein[],
  id: string,
  patch: { name?: string; text?: string },
): Baustein[] {
  return list.map((b) =>
    b.id === id
      ? {
          ...b,
          name: patch.name ?? b.name,
          text: patch.text ?? b.text,
        }
      : b,
  );
}

export function filter(list: Baustein[], suche: string): Baustein[] {
  const q = suche.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (b) =>
      b.name.toLowerCase().includes(q) || b.text.toLowerCase().includes(q),
  );
}

export function variablenErsetzen(
  text: string,
  werte: Record<string, string>,
): string {
  return text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (ganz, key: string) => {
    const wert = werte[key];
    return wert !== undefined ? wert : ganz;
  });
}

export function platzhalter(text: string): string[] {
  const gefunden: string[] = [];
  const regex = /\{\{\s*([^}]+?)\s*\}\}/g;
  let treffer: RegExpExecArray | null;
  while ((treffer = regex.exec(text)) !== null) {
    const key = treffer[1];
    if (!gefunden.includes(key)) gefunden.push(key);
  }
  return gefunden;
}
