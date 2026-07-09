import type { DB, KalenderEvent } from "../../../../database/schema";

// Fälligkeits-Brücke Finanzen → Kalender (virtuelle Termine, nichts wird in db.kalender geschrieben).
//
// Rechercheergebnis (2026-07-09): In app/src/database/schema.ts gibt es KEIN bestätigtes
// Feld für ein künftiges Zahlungs-Fälligkeitsdatum (Rechnung/Abo/Kredit-Rate) im
// Finanzen-Modul:
//   - `FinanzenExtra.wiederkehrend` ist als `unknown[]` typisiert, wird nur leer
//     initialisiert (schema.ts leereDB()) und sonst im Code nicht befüllt/gelesen —
//     keine bestätigte Form, kein Datumsfeld erkennbar.
//   - `Schuld.date` (finanzen/services/SchuldenService.ts: `addSchuld`) ist das
//     ERSTELLDATUM des Schulden-Eintrags, kein Fälligkeitsdatum einer Rate.
//   - `RedBudget.tsx` ("abos"-Modus) erkennt wiederkehrende Ausgaben nur rückblickend
//     aus der Transaktionshistorie (Monatssumme) — dort steckt kein einzelnes künftiges
//     Fälligkeitsdatum, das sich als Kalender-Ereignis abbilden ließe.
//
// Bis ein Mensch eines dieser Felder (oder ein neues, z. B. `FinanzenExtra.wiederkehrend`
// mit einem klaren `naechsteFaelligkeit`/`datum`-Feld) bestätigt, liefert diese Funktion
// bewusst `[]` zurück, statt ein Datum zu erfinden.
export function paymentDueEventsAsEvents(db: DB): KalenderEvent[] {
  void db;
  return [];
}
