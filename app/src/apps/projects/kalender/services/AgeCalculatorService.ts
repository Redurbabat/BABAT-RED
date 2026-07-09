/* ============================================================
 * 🎂 RED Alters-Rechner — reine Hilfsfunktionen, um aus einem
 * Geburtstags-Termin (siehe GeburtstagsBridgeService.ts) ein Alter
 * abzuleiten.
 *
 * WICHTIG (ehrlich dokumentiert): `birthdaysAsEvents()` in
 * GeburtstagsBridgeService.ts baut das synthetische KalenderEvent NUR aus
 * Monat/Tag von `Kontakt.geb` — das Geburtsjahr wird dort NIRGENDS in
 * `title` oder `note` abgelegt (`title` ist nur `"🎂 Geburtstag: <Name>"`,
 * `note` ist `""`). Für BESTEHENDE Geburtstags-Termine aus der Brücke wird
 * `extrahiereGeburtsjahr()` daher realistisch IMMER `null` liefern.
 *
 * Die Funktion ist trotzdem nützlich für Termine, deren `title`/`note`
 * (z. B. manuell angelegt oder künftig erweitert) tatsächlich eine
 * 4-stellige Jahreszahl enthalten — sie ist ein Best-Effort-Heuristik-Parser,
 * kein Garant, dass ein Jahr gefunden wird.
 * ============================================================ */

/** Berechnet trivial das Alter, das eine Person in `zielJahr` erreicht/erreicht hat. */
export function berechneAlter(geburtsjahr: number, zielJahr: number): number {
  return zielJahr - geburtsjahr;
}

/**
 * Versucht, eine 4-stellige Geburtsjahreszahl (1900–2099) aus `title` oder
 * `note` eines Kalender-Termins zu extrahieren.
 *
 * Best-Effort-Heuristik: sucht die erste plausible Jahreszahl in `title`,
 * dann in `note`. Liefert `null`, wenn nichts gefunden wird (das ist bei den
 * synthetischen Geburtstags-Brücken-Terminen aktuell IMMER der Fall, siehe
 * Datei-Kommentar oben — dort steckt kein Jahr im Text).
 */
export function extrahiereGeburtsjahr(event: { title: string; note: string }): number | null {
  const JAHR_REGEX = /\b(19\d{2}|20\d{2})\b/;

  const ausTitel = event.title?.match(JAHR_REGEX);
  if (ausTitel) return +ausTitel[1];

  const ausNotiz = event.note?.match(JAHR_REGEX);
  if (ausNotiz) return +ausNotiz[1];

  return null;
}
