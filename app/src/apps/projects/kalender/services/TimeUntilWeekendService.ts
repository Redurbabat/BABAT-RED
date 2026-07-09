// RED Kalender — Wochenend-Countdown
// Leichtgewichtiges, launiges Widget: wie viele Tage noch bis zum Wochenende?
// Rein deterministisch (Datum wird übergeben, kein Date.now()).

export interface WochenendCountdown {
  /** Tage bis zum nächsten Samstag. 0 = heute ist bereits Samstag ODER Sonntag ("schon Wochenende"). */
  tageBisSamstag: number;
  /** true wenn heute Samstag (6) oder Sonntag (0) ist. */
  istWochenende: boolean;
}

/**
 * Berechnet, wie viele Tage bis zum nächsten Wochenende (Samstag) verbleiben.
 * @param heute ISO-Datum "YYYY-MM-DD"
 */
export function berechneWochenendCountdown(heute: string): WochenendCountdown {
  const datum = new Date(`${heute}T00:00:00`);
  const wochentag = datum.getDay(); // 0=So, 1=Mo, ..., 6=Sa

  const istWochenende = wochentag === 0 || wochentag === 6;

  if (istWochenende) {
    // Bereits Wochenende — Countdown zeigt bewusst 0 statt "nächstes" Wochenende.
    return { tageBisSamstag: 0, istWochenende: true };
  }

  // Montag(1)..Freitag(5) → Tage bis Samstag(6)
  const tageBisSamstag = 6 - wochentag;

  return { tageBisSamstag, istWochenende: false };
}
