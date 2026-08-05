// RED Dart-Zähler — X01-Dartspiel (301/501) für zwei Spieler.
// Reine Logik + gerätelokaler Speicher (localStorage).

export interface DartWurf {
  spieler: 1 | 2;
  punkte: number;
}

export interface DartSpiel {
  start: number;
  p1: string;
  p2: string;
  rest1: number;
  rest2: number;
  historie: DartWurf[];
}

// Bekannte No-Checkouts über 2..170 (rest kann nicht in einer Aufnahme beendet werden).
const NO_CHECKOUT = new Set([169, 168, 166, 165, 163, 162, 159]);

export function neuesSpiel(start: number, p1: string, p2: string): DartSpiel {
  return {
    start,
    p1,
    p2,
    rest1: start,
    rest2: start,
    historie: [],
  };
}

// Bust: rest-punkte < 0 ODER === 1 (nicht auscheckbar) ODER punkte < 0 / NaN.
export function istBust(rest: number, punkte: number): boolean {
  if (Number.isNaN(punkte) || punkte < 0) return true;
  const neu = rest - punkte;
  if (neu < 0) return true;
  if (neu === 1) return true;
  return false;
}

export function wirf(spiel: DartSpiel, spieler: 1 | 2, punkte: number): DartSpiel {
  const rest = spieler === 1 ? spiel.rest1 : spiel.rest2;
  const bust = istBust(rest, punkte);
  const eintrag: DartWurf = { spieler, punkte: bust ? 0 : punkte };
  const historie = [...spiel.historie, eintrag];
  if (bust) {
    return { ...spiel, historie };
  }
  const neuerRest = rest - punkte;
  if (spieler === 1) {
    return { ...spiel, rest1: neuerRest, historie };
  }
  return { ...spiel, rest2: neuerRest, historie };
}

export function gewinner(spiel: DartSpiel): string | null {
  if (spiel.rest1 === 0) return spiel.p1;
  if (spiel.rest2 === 0) return spiel.p2;
  return null;
}

export function checkoutMoeglich(rest: number): boolean {
  if (rest < 2 || rest > 170) return false;
  if (NO_CHECKOUT.has(rest)) return false;
  return true;
}

// ---- gerätelokaler Speicher ----
const KEY = "redOs.dart";

function standard(): DartSpiel {
  return neuesSpiel(501, "Spieler 1", "Spieler 2");
}

function gueltig(x: unknown): x is DartSpiel {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.start === "number" &&
    typeof s.p1 === "string" &&
    typeof s.p2 === "string" &&
    typeof s.rest1 === "number" &&
    typeof s.rest2 === "number" &&
    Array.isArray(s.historie)
  );
}

export function lese(): DartSpiel {
  try {
    const roh = localStorage.getItem(KEY);
    if (!roh) return standard();
    const geparst: unknown = JSON.parse(roh);
    if (!gueltig(geparst)) return standard();
    return geparst;
  } catch {
    return standard();
  }
}

export function speichere(spiel: DartSpiel): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(spiel));
  } catch {
    // gerätelokal ignorierbar (z. B. Speicher voll / privat)
  }
}
