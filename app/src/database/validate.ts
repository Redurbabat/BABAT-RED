import { z } from "zod";

/* ============================================================
 * Laufzeit-Validierung an der Import-Grenze (Scout TOP 5 #5).
 * Bewusst FLACH: Top-Level-Felder müssen den richtigen GRUNDTYP haben
 * (Liste bleibt Liste, Objekt bleibt Objekt) — die Tiefe heilen weiterhin
 * deepMerge + heileListen. So bekommen kaputte Backups eine präzise
 * Fehlermeldung, statt später irgendwo eine View zu crashen.
 * ============================================================ */

z.config(z.locales.de());

const liste = z.array(z.unknown()).optional();
const objekt = z.looseObject({}).optional();

const dbStrukturSchema = z.looseObject({
  profil: objekt,
  settings: objekt,
  redOs: objekt,
  tresor: objekt,
  finanzen: objekt,
  flashcards: liste,
  faecher: liste,
  ziele: liste,
  gewohnheiten: liste,
  todos: liste,
  kontakte: liste,
  buecher: liste,
  kalender: liste,
  rezepte: liste,
  einkaufsliste: liste,
  auto: objekt,
  zitatVerlauf: liste,
});

/** Prüft die Grundstruktur eines Import-Kandidaten.
 *  Liefert `null` wenn ok, sonst eine deutsche Fehlermeldung mit den
 *  ersten konkreten Problemfeldern. */
export function pruefeDbStruktur(daten: unknown): string | null {
  const ergebnis = dbStrukturSchema.safeParse(daten);
  if (ergebnis.success) return null;
  const probleme = ergebnis.error.issues
    .slice(0, 3)
    .map((i) => `„${i.path.join(".") || "Wurzel"}": ${i.message}`)
    .join(" · ");
  return `Backup-Struktur fehlerhaft — ${probleme}`;
}
