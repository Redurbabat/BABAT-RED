// Berechnet das Datum des Montags einer gegebenen ISO-Kalenderwoche.
// Reine Funktion, deterministisch, kein Date.now() — Gegenstück zu
// berechneIsoWoche() in IsoWeekService.ts (dieselbe ISO-8601-Konvention:
// Woche 1 ist die Woche, die den 4. Januar enthält, Montag=Wochenstart).

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function alsIsoString(datum: Date): string {
  // Lokale Felder verwenden (NICHT toISOString()), damit Zeitzonen-
  // Verschiebungen das Datum nicht auf den Vor-/Folgetag kippen lassen.
  const jahr = datum.getFullYear();
  const monat = datum.getMonth() + 1;
  const tag = datum.getDate();
  return `${jahr}-${pad2(monat)}-${pad2(tag)}`;
}

export function findeMontagDerIsoWoche(jahr: number, wochenNummer: number): string {
  // Der 4. Januar liegt per ISO-8601-Definition immer in Kalenderwoche 1.
  const vierterJanuar = new Date(jahr, 0, 4);

  // ISO-Wochentag: Montag=1 … Sonntag=7 (JS liefert Sonntag=0).
  const wochentag = vierterJanuar.getDay() || 7;

  // Zurück auf den Montag derselben Woche wie der 4. Januar.
  const montagWoche1 = new Date(jahr, 0, 4 - (wochentag - 1));

  // Von dort (wochenNummer - 1) volle Wochen weiterspringen.
  const zielMontag = new Date(montagWoche1);
  zielMontag.setDate(montagWoche1.getDate() + (wochenNummer - 1) * 7);

  return alsIsoString(zielMontag);
}
