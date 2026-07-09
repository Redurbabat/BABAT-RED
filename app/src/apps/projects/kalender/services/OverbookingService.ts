import type { KalenderEvent } from "../../../../database/schema";

/** Ein Tag, an dem die Termine zusammen die Schwelle überschreiten. */
export interface UeberbuchterTag {
  date: string;
  gesamtMinuten: number;
  anzahlTermine: number;
}

const STANDARD_DAUER_MINUTEN = 60;
const STANDARD_SCHWELLE_MINUTEN = 480;

/** Wandelt "HH:MM" in Minuten seit Mitternacht um. Gibt null bei ungültigem Format zurück. */
function zeitZuMinuten(zeit: string): number | null {
  const teile = zeit.split(":");
  if (teile.length < 2) return null;
  const stunden = Number(teile[0]);
  const minuten = Number(teile[1]);
  if (!Number.isFinite(stunden) || !Number.isFinite(minuten)) return null;
  return stunden * 60 + minuten;
}

/** Dauer eines Termins in Minuten. Ganztägige Termine (kein time) zählen als 0 Minuten. */
function terminDauerMinuten(termin: KalenderEvent): number {
  if (!termin.time) return 0;
  if (!termin.endTime) return STANDARD_DAUER_MINUTEN;
  const start = zeitZuMinuten(termin.time);
  const ende = zeitZuMinuten(termin.endTime);
  if (start === null || ende === null) return STANDARD_DAUER_MINUTEN;
  const dauer = ende - start;
  return dauer > 0 ? dauer : STANDARD_DAUER_MINUTEN;
}

/**
 * Findet Tage, an denen die Summe der Termin-Minuten eine Schwelle übersteigt.
 * Erwartet eine bereits expandierte, flache Liste von Termin-Vorkommen (keine
 * Wiederholungs-Auflösung hier). Sortiert absteigend nach gesamtMinuten.
 */
export function findOverbookedDays(
  events: KalenderEvent[],
  schwellenMinuten = STANDARD_SCHWELLE_MINUTEN
): UeberbuchterTag[] {
  const proTag = new Map<string, { gesamtMinuten: number; anzahlTermine: number }>();

  for (const termin of events) {
    if (!termin.date) continue;
    const eintrag = proTag.get(termin.date) ?? { gesamtMinuten: 0, anzahlTermine: 0 };
    eintrag.gesamtMinuten += terminDauerMinuten(termin);
    eintrag.anzahlTermine += 1;
    proTag.set(termin.date, eintrag);
  }

  const ueberbucht: UeberbuchterTag[] = [];
  for (const [date, { gesamtMinuten, anzahlTermine }] of proTag) {
    if (gesamtMinuten > schwellenMinuten) {
      ueberbucht.push({ date, gesamtMinuten, anzahlTermine });
    }
  }

  return ueberbucht.sort((a, b) => b.gesamtMinuten - a.gesamtMinuten);
}
