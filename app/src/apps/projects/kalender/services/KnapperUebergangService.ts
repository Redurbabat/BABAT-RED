import type { KalenderEvent } from "../../../../database/schema";

// Warnt vor knappen Übergängen zwischen zwei Terminen am selben Tag (z. B.
// < 15 Min. Lücke) — reine Minuten-Arithmetik auf "HH:MM"-Strings, deterministisch.
// ⚠️ Nicht zu verwechseln mit TravelBufferService.ts (dort: pauschaler
// Rüstzeit-Puffer VOR einem einzelnen Termin). Dieser Dienst vergleicht zwei
// aufeinanderfolgende Termine.

export interface KnapperUebergang {
  erstesEvent: KalenderEvent;
  zweitesEvent: KalenderEvent;
  lueckeMin: number;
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

export function findeKnappeUebergaenge(
  events: KalenderEvent[],
  dateIso: string,
  schwelleMin = 15,
): KnapperUebergang[] {
  const kandidaten = events
    .filter((e) => e.date === dateIso)
    .map((e) => ({ event: e, start: parseMinuten(e.time), ende: parseMinuten(e.endTime) }))
    .filter(
      (e): e is { event: KalenderEvent; start: number; ende: number } =>
        e.start !== null && e.ende !== null,
    )
    .sort((a, b) => a.start - b.start);

  const ergebnis: KnapperUebergang[] = [];

  for (let i = 0; i < kandidaten.length - 1; i++) {
    const aktuelles = kandidaten[i];
    const naechstes = kandidaten[i + 1];
    const lueckeMin = naechstes.start - aktuelles.ende;
    if (lueckeMin >= 0 && lueckeMin < schwelleMin) {
      ergebnis.push({
        erstesEvent: aktuelles.event,
        zweitesEvent: naechstes.event,
        lueckeMin,
      });
    }
  }

  return ergebnis;
}
