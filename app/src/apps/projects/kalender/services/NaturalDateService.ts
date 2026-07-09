import { iso } from "../../../../utils/date";

/** Wochentags-Index wie `Date.getDay()` (0 = Sonntag … 6 = Samstag). */
const WOCHENTAGE: Record<string, number> = {
  sonntag: 0,
  montag: 1,
  dienstag: 2,
  mittwoch: 3,
  donnerstag: 4,
  freitag: 5,
  samstag: 6,
};

function tagesBasis(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addTage(base: Date, delta: number): Date {
  const d = tagesBasis(base);
  d.setDate(d.getDate() + delta);
  return d;
}

/** Nächstes Auftreten von `zielTag` (Date.getDay()-Index) strikt NACH `base`. */
function naechsterWochentag(base: Date, zielTag: number): Date {
  const diff = ((zielTag - base.getDay() + 7) % 7) || 7;
  return addTage(base, diff);
}

const WOCHENTAG_MUSTER = Object.keys(WOCHENTAGE).join("|");
const WOCHENTAG_REGEX = new RegExp(`^(?:n(?:ä|ae)chsten\\s+)?(${WOCHENTAG_MUSTER})$`);
const IN_TAGEN_REGEX = /^in\s+(\d+)\s+tag(?:en)?$/;
const IN_WOCHEN_REGEX = /^in\s+(\d+)\s+wochen$/;
const LITERAL_DATUM_REGEX = /^(\d{1,2})\.(\d{1,2})\.(\d{4})?$/;

/**
 * Parst gängige deutsche Datumsphrasen relativ zu `base` und liefert ein
 * ISO-Datum ("YYYY-MM-DD") oder `null`, falls die Eingabe nicht erkannt wird.
 * Alles wird deterministisch aus `base` berechnet (kein `Date.now()`/`new Date()` ohne Argument).
 */
export function parseNaturalDate(input: string, base: Date): string | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;

  if (s === "heute") return iso(base);
  if (s === "morgen") return iso(addTage(base, 1));
  if (s === "übermorgen" || s === "uebermorgen") return iso(addTage(base, 2));
  if (s === "gestern") return iso(addTage(base, -1));

  const wochentagMatch = s.match(WOCHENTAG_REGEX);
  if (wochentagMatch) {
    const zielTag = WOCHENTAGE[wochentagMatch[1]];
    return iso(naechsterWochentag(base, zielTag));
  }

  const inTagenMatch = s.match(IN_TAGEN_REGEX);
  if (inTagenMatch) {
    return iso(addTage(base, Number(inTagenMatch[1])));
  }

  const inWochenMatch = s.match(IN_WOCHEN_REGEX);
  if (inWochenMatch) {
    return iso(addTage(base, Number(inWochenMatch[1]) * 7));
  }

  const literalMatch = s.match(LITERAL_DATUM_REGEX);
  if (literalMatch) {
    const tag = Number(literalMatch[1]);
    const monat = Number(literalMatch[2]);
    if (tag < 1 || tag > 31 || monat < 1 || monat > 12) return null;

    const heute = tagesBasis(base);
    let jahr = literalMatch[3] ? Number(literalMatch[3]) : heute.getFullYear();
    let kandidat = new Date(jahr, monat - 1, tag);

    if (!literalMatch[3] && kandidat < heute) {
      jahr += 1;
      kandidat = new Date(jahr, monat - 1, tag);
    }

    // Ungültige Tag/Monat-Kombination (z. B. 31.02.) abfangen: JS würde in den Folgemonat rollen.
    if (kandidat.getMonth() !== monat - 1) return null;

    return iso(kandidat);
  }

  return null;
}
