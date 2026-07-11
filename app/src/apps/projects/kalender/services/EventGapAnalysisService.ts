import type { KalenderEvent } from "../../../../database/schema";

// Berechnet die DURCHSCHNITTLICHE Lücke zwischen aufeinanderfolgenden Terminen
// eines Tages ("wie voll ist der Tag im Schnitt?") — reine Minuten-Arithmetik
// auf "HH:MM"-Strings, deterministisch.
// ⚠️ Nicht zu verwechseln mit KnapperUebergangService.ts (dort: EINZELNE knappe
// Übergänge unter einer Schwelle werden als Warnung markiert). Dieser Dienst
// aggregiert ALLE Lücken eines Tages zu einem Durchschnittswert.

export interface LueckenAnalyse {
  durchschnittLueckeMin: number;
  anzahlLuecken: number;
}

function parseMinuten(zeit: string | undefined | null): number | null {
  if (!zeit) return null;
  const teile = zeit.split(":");
  if (teile.length !== 2) return null;
  const stunden = Number(teile[0]);
  const minuten = Number(teile[1]);
  if (!Number.isFinite(stunden) || !Number.isFinite(minuten)) return null;
  return stunden * 60 + minuten;
}

export function berechneDurchschnittsLuecke(
  events: KalenderEvent[],
  dateIso: string,
): LueckenAnalyse | null {
  const kandidaten = events
    .filter((e) => e.date === dateIso)
    .map((e) => ({ start: parseMinuten(e.time), ende: parseMinuten(e.endTime) }))
    .filter((e): e is { start: number; ende: number } => e.start !== null && e.ende !== null)
    .sort((a, b) => a.start - b.start);

  if (kandidaten.length < 2) return null;

  const luecken: number[] = [];
  for (let i = 0; i < kandidaten.length - 1; i++) {
    const lueckeMin = kandidaten[i + 1].start - kandidaten[i].ende;
    if (lueckeMin > 0) {
      luecken.push(lueckeMin);
    }
  }

  if (luecken.length === 0) return null;

  const summe = luecken.reduce((a, b) => a + b, 0);
  const durchschnittLueckeMin = Math.round(summe / luecken.length);

  return { durchschnittLueckeMin, anzahlLuecken: luecken.length };
}
