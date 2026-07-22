// RED IBAN-Prüfer — reine Logik, kein Speicher.
// mod-97-Prüfung (ISO 13616 / ISO 7064). Alles rein, keine Seiteneffekte.

/** Entfernt alle Nicht-alphanumerischen Zeichen und wandelt in Grossbuchstaben. */
export function bereinige(iban: string): string {
  return iban.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Wert eines Zeichens: 0-9 → 0..9, A-Z → 10..35. -1 bei ungültigem Zeichen. */
function zeichenWert(ch: string): number {
  const code = ch.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48; // 0-9
  if (code >= 65 && code <= 90) return code - 65 + 10; // A-Z
  return -1;
}

/**
 * mod-97 iterativ über die umgestellte, in Ziffern übersetzte IBAN.
 * Übergabe als String (Buchstaben schon zu Zahlen aufgelöst, Ziffer für Ziffer),
 * um Overflow bei sehr grossen Zahlen zu vermeiden.
 * Gibt -1 zurück, wenn ein ungültiges Zeichen vorkommt.
 */
function mod97(ziffern: string): number {
  let rest = 0;
  for (const ch of ziffern) {
    const w = ch.charCodeAt(0) - 48;
    if (w < 0 || w > 9) return -1;
    rest = (rest * 10 + w) % 97;
  }
  return rest;
}

/** Baut die umgestellte Ziffernfolge (erste 4 Zeichen ans Ende, Buchstaben→Zahlen). */
function umgestellteZiffern(clean: string): string | null {
  const umgestellt = clean.slice(4) + clean.slice(0, 4);
  let ziffern = "";
  for (const ch of umgestellt) {
    const w = zeichenWert(ch);
    if (w < 0) return null;
    ziffern += String(w);
  }
  return ziffern;
}

/**
 * Prüft eine IBAN auf Gültigkeit:
 * bereinigen; Länge 15..34; erste 4 Zeichen ans Ende; Buchstaben→Zahlen (A=10..Z=35);
 * grosse Zahl mod 97 === 1. Bei ungültigen Zeichen false.
 */
export function istGueltig(iban: string): boolean {
  const clean = bereinige(iban);
  if (clean.length < 15 || clean.length > 34) return false;
  // Erste zwei Zeichen müssen Buchstaben, Zeichen 3-4 Ziffern sein.
  if (!/^[A-Z]{2}[0-9]{2}/.test(clean)) return false;
  const ziffern = umgestellteZiffern(clean);
  if (ziffern === null) return false;
  return mod97(ziffern) === 1;
}

/** Bereinigt und formatiert in 4er-Gruppen mit Leerzeichen. */
export function formatiere(iban: string): string {
  const clean = bereinige(iban);
  const gruppen = clean.match(/.{1,4}/g);
  return gruppen ? gruppen.join(" ") : "";
}

/** Die ersten zwei Buchstaben (Ländercode) oder "" wenn nicht vorhanden. */
export function land(iban: string): string {
  const clean = bereinige(iban);
  const m = clean.match(/^[A-Z]{2}/);
  return m ? m[0] : "";
}

/**
 * Berechnet die Prüfziffern (Stellen 3-4) für eine IBAN.
 * Setzt die vorhandenen Prüfziffern auf "00", stellt um, und bildet
 * prf = 98 - (rest mod 97). Gibt zweistellig zurück (z. B. "93") oder ""
 * bei ungültigen Zeichen/zu kurzer IBAN.
 */
export function pruefzifferBerechnen(iban: string): string {
  const clean = bereinige(iban);
  if (clean.length < 15 || clean.length > 34) return "";
  if (!/^[A-Z]{2}/.test(clean)) return "";
  const mitNull = clean.slice(0, 2) + "00" + clean.slice(4);
  const ziffern = umgestellteZiffern(mitNull);
  if (ziffern === null) return "";
  const rest = mod97(ziffern);
  if (rest < 0) return "";
  const prf = 98 - rest;
  return prf < 10 ? "0" + prf : String(prf);
}
