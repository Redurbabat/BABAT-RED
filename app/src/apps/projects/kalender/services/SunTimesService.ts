// Deterministische, rein mathematische Sonnenauf-/-untergangs-Näherung.
// Kein Netzwerk-/API-Aufruf — vereinfachte NOAA/Meeus-Formel (Best-Effort, UTC-nah,
// ignoriert Zeitzone/Sommerzeit bewusst). Default-Koordinaten: Zürich/Bern (CH),
// da BABAT RED auf den CH/DE-Raum ausgerichtet ist.

export interface Sonnenzeiten {
  aufgang: string;
  untergang: string;
}

const FALLBACK: Sonnenzeiten = { aufgang: "06:00", untergang: "20:00" };

function tagDesJahres(dateIso: string): number {
  const datum = new Date(dateIso);
  if (Number.isNaN(datum.getTime())) return 1;
  const jahresstart = new Date(Date.UTC(datum.getUTCFullYear(), 0, 1));
  const diffMs = datum.getTime() - jahresstart.getTime();
  return Math.floor(diffMs / 86400000) + 1;
}

function stundenZuHhMm(stundenDezimal: number): string {
  let h = ((stundenDezimal % 24) + 24) % 24;
  let stunde = Math.floor(h);
  let minute = Math.round((h - stunde) * 60);
  if (minute === 60) {
    minute = 0;
    stunde = (stunde + 1) % 24;
  }
  const hh = String(stunde).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Berechnet eine grobe, deterministische Sonnenauf-/-untergangszeit für ein Datum
 * und einen Standort (vereinfachte NOAA-/Meeus-Näherung, keine Zeitzonen-/DST-Korrektur).
 * @param dateIso Datum im Format "YYYY-MM-DD"
 * @param breitengrad Breitengrad in Grad, Standard ~47.0 (Zürich/Bern, CH)
 * @param laengengrad Längengrad in Grad, Standard ~8.3 (Zürich/Bern, CH)
 */
export function berechneSonnenzeiten(
  dateIso: string,
  breitengrad = 47.0,
  laengengrad = 8.3
): Sonnenzeiten {
  const tag = tagDesJahres(dateIso);

  const deklinationGrad = 23.44 * Math.sin(((2 * Math.PI) / 365) * (284 + tag));
  const deklinationRad = (deklinationGrad * Math.PI) / 180;
  const breitengradRad = (breitengrad * Math.PI) / 180;

  const cosStundenwinkel = -Math.tan(breitengradRad) * Math.tan(deklinationRad);
  const geklemmt = Math.max(-1, Math.min(1, cosStundenwinkel));

  if (cosStundenwinkel < -1 || cosStundenwinkel > 1) {
    return { ...FALLBACK };
  }

  const stundenwinkelRad = Math.acos(geklemmt);
  const stundenwinkelStunden = (stundenwinkelRad * 180) / Math.PI / 15;

  const sonnenMittagOffset = laengengrad / 15;
  const sonnenMittag = 12 - sonnenMittagOffset;

  const aufgangDezimal = sonnenMittag - stundenwinkelStunden;
  const untergangDezimal = sonnenMittag + stundenwinkelStunden;

  const aufgang = stundenZuHhMm(aufgangDezimal);
  const untergang = stundenZuHhMm(untergangDezimal);

  if (!aufgang || !untergang) return { ...FALLBACK };

  return { aufgang, untergang };
}
