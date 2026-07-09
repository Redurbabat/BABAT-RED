/**
 * FreeBlockFinderService
 * Findet den EINEN längsten zusammenhängenden freien Zeitblock an einem Tag
 * ("Focus Time Finder"). Reine, deterministische Funktion ohne Seiteneffekte.
 *
 * Feld-Nutzung von KalenderEvent (siehe database/schema.ts):
 * - `date`  = Tag des Termins (ISO "YYYY-MM-DD"), gefiltert gegen dateIso.
 * - `time`  = Start-Uhrzeit "HH:MM". Leer/fehlend => Termin gilt als ganztägig
 *             oder zeitlos und wird für die Blockrechnung ignoriert (nimmt
 *             laut Aufgabenstellung "keinen Zeitblock" ein).
 * - `endTime` = End-Uhrzeit "HH:MM". Falls leer/fehlend, aber `time` gesetzt,
 *             wird der Termin als 0 Minuten lang behandelt (kein zusätzlicher
 *             belegter Bereich über den Start hinaus) — es gibt kein
 *             `dauerMin`-Feld im Schema.
 */
import type { KalenderEvent } from "../../../../database/schema";

export interface FreierBlock {
  start: string;
  ende: string;
  dauerMin: number;
}

interface Intervall {
  start: number;
  ende: number;
}

function parseHHMM(zeit: string | undefined | null): number | null {
  if (!zeit) return null;
  const teile = zeit.split(":");
  if (teile.length < 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

function zuHHMM(min: number): string {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** Belegte Intervalle (in Minuten seit Mitternacht) für Termine mit parsbarer Zeit an diesem Tag. */
function belegteIntervalle(events: KalenderEvent[], dateIso: string): Intervall[] {
  return events
    .filter((e) => e.date === dateIso)
    .map((e) => {
      const start = parseHHMM(e.time);
      if (start === null) return null;
      const endeRoh = parseHHMM(e.endTime);
      const ende = endeRoh !== null ? Math.max(endeRoh, start) : start;
      return { start, ende };
    })
    .filter((iv): iv is Intervall => iv !== null)
    .sort((a, b) => a.start - b.start);
}

function mergeIntervalle(intervalle: Intervall[]): Intervall[] {
  const out: Intervall[] = [];
  for (const iv of intervalle) {
    const last = out[out.length - 1];
    if (last && iv.start <= last.ende) {
      last.ende = Math.max(last.ende, iv.ende);
    } else {
      out.push({ ...iv });
    }
  }
  return out;
}

/**
 * Findet den längsten zusammenhängenden freien Block innerhalb des Tagesfensters
 * [tagStartHHMM, tagEndeHHMM), unter Berücksichtigung aller Termine an `dateIso`
 * mit parsbarer Start-/Endzeit.
 *
 * - Gibt `null` zurück, wenn das Fenster selbst ungültig ist (tagStart >= tagEnde)
 *   oder wenn der gesamte Tag lückenlos verplant ist (kein freier Moment übrig).
 * - Ist der ganze Tag frei (keine Termine mit Zeit), wird das komplette Fenster
 *   als EIN Block zurückgegeben.
 */
export function findeLaengstenFreienBlock(
  events: KalenderEvent[],
  dateIso: string,
  tagStartHHMM = "08:00",
  tagEndeHHMM = "20:00"
): FreierBlock | null {
  const startMin = parseHHMM(tagStartHHMM);
  const endeMin = parseHHMM(tagEndeHHMM);
  if (startMin === null || endeMin === null || endeMin <= startMin) return null;

  const belegt = mergeIntervalle(belegteIntervalle(events, dateIso)).filter(
    (iv) => iv.ende > startMin && iv.start < endeMin
  );

  let bester: Intervall | null = null;
  let cursor = startMin;

  const pruefeLuecke = (von: number, bis: number) => {
    if (bis <= von) return;
    if (!bester || bis - von > bester.ende - bester.start) {
      bester = { start: von, ende: bis };
    }
  };

  for (const iv of belegt) {
    const gapStart = cursor;
    const gapEnde = Math.min(iv.start, endeMin);
    pruefeLuecke(gapStart, gapEnde);
    cursor = Math.max(cursor, iv.ende);
  }
  pruefeLuecke(cursor, endeMin);

  if (!bester) return null;

  const b = bester as Intervall;
  return {
    start: zuHHMM(b.start),
    ende: zuHHMM(b.ende),
    dauerMin: b.ende - b.start,
  };
}
