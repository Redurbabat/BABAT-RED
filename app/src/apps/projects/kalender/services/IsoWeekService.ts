// Berechnet die ISO-8601-Kalenderwoche für ein Datum ("YYYY-MM-DD").
// Reine Funktion, deterministisch, kein Date.now() — nutzt den
// klassischen "Donnerstag der Woche"-Trick des ISO-8601-Standards.

export function berechneIsoWoche(dateIso: string): number {
  const teile = dateIso.split("-");
  const jahr = Number(teile[0]);
  const monat = Number(teile[1]);
  const tag = Number(teile[2]);

  // UTC verwenden, damit Zeitzonen die Berechnung nicht verfälschen.
  const datum = new Date(Date.UTC(jahr, monat - 1, tag));

  // ISO: Montag=1 … Sonntag=7 (JS liefert Sonntag=0)
  const wochentag = datum.getUTCDay() || 7;

  // Auf den Donnerstag derselben ISO-Woche verschieben.
  datum.setUTCDate(datum.getUTCDate() + 4 - wochentag);

  // Jahresanfang des (ggf. verschobenen) Jahres.
  const jahresanfang = new Date(Date.UTC(datum.getUTCFullYear(), 0, 1));

  // Kalenderwoche = Anzahl volle Wochen seit Jahresanfang + 1.
  const woche = Math.ceil(((datum.getTime() - jahresanfang.getTime()) / 86400000 + 1) / 7);

  return woche;
}
