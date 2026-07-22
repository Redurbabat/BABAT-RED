export interface Position {
  id: string;
  bezeichnung: string;
  menge: number;
  einzelpreis: number;
}

export interface Entwurf {
  kunde: string;
  titel: string;
  satz: number;
  positionen: Position[];
}

const KEY = "redOs.offerte";
const STANDARD_SATZ = 8.1;

function sichereZahl(n: unknown): number {
  const z = typeof n === "number" ? n : Number(n);
  return Number.isFinite(z) ? z : 0;
}

export function zeilensumme(p: Position): number {
  const menge = sichereZahl(p.menge);
  const preis = sichereZahl(p.einzelpreis);
  const summe = menge * preis;
  return summe > 0 ? summe : summe < 0 ? 0 : 0;
}

export function zwischensumme(pos: Position[]): number {
  return pos.reduce((acc, p) => acc + zeilensumme(p), 0);
}

export function mwstBetrag(netto: number, satz: number): number {
  const n = sichereZahl(netto);
  const s = sichereZahl(satz);
  return (n * s) / 100;
}

export function brutto(netto: number, satz: number): number {
  return sichereZahl(netto) + mwstBetrag(netto, satz);
}

let idZaehler = 0;
function neueId(): string {
  idZaehler += 1;
  return `pos_${Date.now().toString(36)}_${idZaehler}`;
}

export function positionHinzu(
  pos: Position[],
  daten: { bezeichnung: string; menge: number; einzelpreis: number },
  id?: string,
): Position[] {
  const neu: Position = {
    id: id ?? neueId(),
    bezeichnung: daten.bezeichnung,
    menge: sichereZahl(daten.menge),
    einzelpreis: sichereZahl(daten.einzelpreis),
  };
  return [...pos, neu];
}

export function positionEntferne(pos: Position[], id: string): Position[] {
  return pos.filter((p) => p.id !== id);
}

export function positionAendere(
  pos: Position[],
  id: string,
  patch: Partial<Omit<Position, "id">>,
): Position[] {
  return pos.map((p) => (p.id === id ? { ...p, ...patch } : p));
}

export function chf(n: number): string {
  return sichereZahl(n).toLocaleString("de-CH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Offerte als reiner Text (zum Kopieren/Versenden per Mail/WhatsApp). */
export function alsText(entwurf: Entwurf): string {
  const netto = zwischensumme(entwurf.positionen);
  const zeilen = entwurf.positionen
    .map((p) => `- ${p.bezeichnung.trim() || "(Position)"}: ${p.menge} × CHF ${chf(p.einzelpreis)} = CHF ${chf(zeilensumme(p))}`)
    .join("\n");
  return [
    entwurf.titel.trim() ? `Offerte: ${entwurf.titel.trim()}` : "Offerte",
    entwurf.kunde.trim() ? `Kunde: ${entwurf.kunde.trim()}` : "",
    "",
    zeilen || "(keine Positionen)",
    "",
    `Netto: CHF ${chf(netto)}`,
    `MwSt (${chf(entwurf.satz)}%): CHF ${chf(mwstBetrag(netto, entwurf.satz))}`,
    `Total: CHF ${chf(brutto(netto, entwurf.satz))}`,
  ].filter((z, i) => !(z === "" && i === 1)).join("\n");
}

function istPosition(x: unknown): x is Position {
  if (!x || typeof x !== "object") return false;
  const p = x as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    typeof p.bezeichnung === "string" &&
    typeof p.menge === "number" &&
    typeof p.einzelpreis === "number"
  );
}

export function leererEntwurf(): Entwurf {
  return { kunde: "", titel: "", satz: STANDARD_SATZ, positionen: [] };
}

export function lese(): Entwurf {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return leererEntwurf();
    const obj = JSON.parse(raw) as Record<string, unknown>;
    const positionen = Array.isArray(obj.positionen)
      ? obj.positionen.filter(istPosition)
      : [];
    return {
      kunde: typeof obj.kunde === "string" ? obj.kunde : "",
      titel: typeof obj.titel === "string" ? obj.titel : "",
      satz: typeof obj.satz === "number" && Number.isFinite(obj.satz) ? obj.satz : STANDARD_SATZ,
      positionen,
    };
  } catch {
    return leererEntwurf();
  }
}

export function speichere(entwurf: Entwurf): void {
  try {
    const rein: Entwurf = {
      kunde: entwurf.kunde,
      titel: entwurf.titel,
      satz: entwurf.satz,
      positionen: entwurf.positionen.slice(0, 200),
    };
    localStorage.setItem(KEY, JSON.stringify(rein));
  } catch {
    /* Speicher voll */
  }
}
