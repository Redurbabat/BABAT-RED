import type { KalenderEvent } from "../../../../database/schema";

/**
 * Wandelt "HH:MM" in Minuten seit Mitternacht um. Liefert null bei
 * fehlendem/kaputtem Format (kein Absturz bei ungepflegten Alt-Terminen).
 */
function zeitZuMinuten(zeit: string | undefined | null): number | null {
  if (!zeit) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(zeit.trim());
  if (!match) return null;
  const stunden = Number(match[1]);
  const minuten = Number(match[2]);
  if (Number.isNaN(stunden) || Number.isNaN(minuten)) return null;
  return stunden * 60 + minuten;
}

/**
 * Prüft, ob zwei (bereits kleingeschriebene, getrimmte) Titel als "ähnlich"
 * gelten: einer ist Teilstring des anderen (mind. 3 Zeichen, um Rauschen wie
 * "a" oder "zu" zu vermeiden) ODER beide teilen sich das erste Wort.
 */
function sindAehnlich(a: string, b: string): boolean {
  if (a.length >= 3 && b.length >= 3 && (a.includes(b) || b.includes(a))) {
    return true;
  }
  const ersterWortA = a.split(/\s+/)[0] ?? "";
  const ersterWortB = b.split(/\s+/)[0] ?? "";
  return ersterWortA.length >= 3 && ersterWortA === ersterWortB;
}

/**
 * Schätzt die typische Dauer (in Minuten, auf 5 gerundet) eines neuen Termins
 * anhand vergangener Termine mit ähnlichem Titel. Liefert null, wenn der neue
 * Titel zu kurz ist oder keine passenden Vergleichstermine mit auswertbarer
 * Start-/Endzeit gefunden wurden.
 */
export function schaetzeDauer(events: KalenderEvent[], neuerTitel: string): number | null {
  const titel = neuerTitel.trim().toLowerCase();
  if (titel.length < 3) return null;

  const dauern: number[] = [];
  for (const ev of events) {
    if (!ev.title) continue;
    const vergleichsTitel = ev.title.trim().toLowerCase();
    if (!vergleichsTitel || !sindAehnlich(titel, vergleichsTitel)) continue;

    const start = zeitZuMinuten(ev.time);
    const ende = zeitZuMinuten(ev.endTime);
    if (start === null || ende === null) continue;
    const dauer = ende - start;
    if (dauer <= 0) continue;
    dauern.push(dauer);
  }

  if (dauern.length === 0) return null;

  const durchschnitt = dauern.reduce((sum, d) => sum + d, 0) / dauern.length;
  return Math.round(durchschnitt / 5) * 5;
}
