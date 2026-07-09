import type { KalenderEvent } from "../../../../database/schema";

/** Vorschlag für einen freien Zeit-Slot, wenn der gewünschte Termin kollidiert. */
export interface FreierSlotVorschlag {
  start: string;
  ende: string;
}

const SCHRITT_MIN = 15;

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(min: number): string {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

interface Intervall {
  start: number;
  ende: number;
}

function istGueltigeZeit(zeit: string | undefined): zeit is string {
  if (!zeit) return false;
  const teile = zeit.split(":");
  if (teile.length !== 2) return false;
  const [h, m] = teile.map(Number);
  return Number.isFinite(h) && Number.isFinite(m) && h >= 0 && h < 24 && m >= 0 && m < 60;
}

function tagesIntervalle(events: KalenderEvent[], dateIso: string): Intervall[] {
  return events
    .filter((e) => e.date === dateIso && istGueltigeZeit(e.time) && istGueltigeZeit(e.endTime))
    .map((e) => {
      const start = toMin(e.time);
      const ende = Math.max(toMin(e.endTime), start);
      return { start, ende };
    })
    .sort((a, b) => a.start - b.start);
}

function ueberlappt(a: Intervall, b: Intervall): boolean {
  return a.start < b.ende && b.start < a.ende;
}

function kollidiertMitIrgendeinem(kandidat: Intervall, belegt: Intervall[]): boolean {
  return belegt.some((iv) => ueberlappt(kandidat, iv));
}

/**
 * Prüft, ob die gewünschte Startzeit für einen neuen Termin mit bestehenden Terminen
 * am selben Tag kollidiert. Falls ja, wird ab der gewünschten Startzeit in 15-Minuten-
 * Schritten vorwärts gescannt, bis ein freier Slot passender Dauer gefunden wird.
 * Gibt `null` zurück, wenn es keinen Konflikt gibt (nichts vorzuschlagen) oder wenn
 * innerhalb des Tagesfensters kein freier Slot mehr passt.
 */
export function schlageFreienSlotVor(
  events: KalenderEvent[],
  dateIso: string,
  gewuenschteStartzeit: string,
  dauerMin: number,
  tagStartHHMM = "08:00",
  tagEndeHHMM = "22:00"
): FreierSlotVorschlag | null {
  if (!istGueltigeZeit(gewuenschteStartzeit) || dauerMin <= 0) return null;

  const tagStart = toMin(tagStartHHMM);
  const tagEnde = toMin(tagEndeHHMM);
  if (tagEnde <= tagStart) return null;

  const belegt = tagesIntervalle(events, dateIso);

  const gewuenschtStart = toMin(gewuenschteStartzeit);
  const gewuenscht: Intervall = { start: gewuenschtStart, ende: gewuenschtStart + dauerMin };

  if (!kollidiertMitIrgendeinem(gewuenscht, belegt)) {
    return null;
  }

  for (let start = gewuenschtStart; start + dauerMin <= tagEnde; start += SCHRITT_MIN) {
    const kandidat: Intervall = { start, ende: start + dauerMin };
    if (!kollidiertMitIrgendeinem(kandidat, belegt)) {
      return { start: toHHMM(kandidat.start), ende: toHHMM(kandidat.ende) };
    }
  }

  return null;
}
