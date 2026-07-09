export interface Jahresfortschritt {
  prozentVerstrichen: number;
  tageVerstrichen: number;
  tageGesamt: number;
  tageVerbleibend: number;
}

function istSchaltjahr(jahr: number): boolean {
  return (jahr % 4 === 0 && jahr % 100 !== 0) || jahr % 400 === 0;
}

function tagDesJahres(datum: Date): number {
  const jahresstart = new Date(datum.getFullYear(), 0, 1);
  const diffMs = datum.getTime() - jahresstart.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

export function berechneJahresfortschritt(heute: string): Jahresfortschritt {
  const datum = new Date(heute);
  const jahr = datum.getFullYear();
  const tageGesamt = istSchaltjahr(jahr) ? 366 : 365;
  const tageVerstrichen = tagDesJahres(datum);
  const prozentVerstrichen = Math.round((tageVerstrichen / tageGesamt) * 1000) / 10;
  const tageVerbleibend = tageGesamt - tageVerstrichen;

  return { prozentVerstrichen, tageVerstrichen, tageGesamt, tageVerbleibend };
}
