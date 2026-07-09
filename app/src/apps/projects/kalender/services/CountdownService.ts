// RED Calendar — Event-Countdown (reine Berechnung, kein Date.now() intern)

export interface Countdown {
  tage: number;
  stunden: number;
  minuten: number;
  istVergangen: boolean;
}

/**
 * Berechnet die verbleibende Zeit bis zu einem Zielereignis, aufgeteilt in
 * Tage/Stunden/Minuten (nicht kumulativ — Stunden/Minuten sind der Rest
 * nach Abzug der vollen Tage/Stunden).
 *
 * Liegt das Ziel in der Vergangenheit, wird `istVergangen=true` gesetzt und
 * die Felder enthalten den ABSOLUTEN Abstand (Betrag), damit z. B. "vor 3
 * Tagen" ebenfalls anzeigbar ist, ohne negative Zahlen im UI zu riskieren.
 *
 * @param zielDatum Datum im Format "YYYY-MM-DD"
 * @param zielZeit  Optionale Uhrzeit "HH:MM" — fehlt sie, wird "00:00" angenommen
 * @param jetzt     Der aktuelle Zeitpunkt, vom Aufrufer übergeben (Testbarkeit!)
 */
export function berechneCountdown(
  zielDatum: string,
  zielZeit: string | undefined,
  jetzt: Date
): Countdown {
  const zeit = zielZeit && /^\d{2}:\d{2}$/.test(zielZeit) ? zielZeit : "00:00";
  const ziel = new Date(`${zielDatum}T${zeit}:00`);

  if (isNaN(ziel.getTime())) {
    return { tage: 0, stunden: 0, minuten: 0, istVergangen: true };
  }

  const diffMs = ziel.getTime() - jetzt.getTime();
  const istVergangen = diffMs < 0;
  const abs = Math.abs(diffMs);

  const gesamtMinuten = Math.floor(abs / 60000);
  const tage = Math.floor(gesamtMinuten / (60 * 24));
  const stunden = Math.floor((gesamtMinuten - tage * 60 * 24) / 60);
  const minuten = gesamtMinuten - tage * 60 * 24 - stunden * 60;

  return { tage, stunden, minuten, istVergangen };
}
