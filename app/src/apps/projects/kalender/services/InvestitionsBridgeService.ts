import type { DB, KalenderEvent } from "../../../../database/schema";

// Investitions-Brücke Invest/Trading → Kalender (virtuelle Termine, nichts wird in db.kalender geschrieben).
//
// Rechercheergebnis (2026-07-09): In app/src/database/schema.ts + dem Finanzen-Modul
// (app/src/apps/finance/investai/services/InvestService.ts, app/src/apps/finance/journal/
// services/TradingJournalService.ts) gibt es KEIN bestätigtes Feld für ein künftiges,
// investitionsbezogenes Datum (z. B. Dividenden-Zahltag, geplantes Kauf-/Verkaufsdatum):
//   - `InvestWatchItem.hinzugefuegt` ist das Datum, an dem der Titel zur Watchlist
//     hinzugefügt wurde — Vergangenheit, kein künftiges Ereignis.
//   - `InvestAlarm` hat `preis`/`richtung`, aber KEIN Datum — er löst kursbasiert aus,
//     nicht terminlich; `ausgeloest` ist das Datum, an dem er (in der Vergangenheit)
//     ausgelöst wurde.
//   - `InvestPosition` hat gar kein Datumsfeld (nur `wert`, manuell gepflegt).
//   - `InvestAnalyse.datum` ist das Datum der KI-Analyse — Vergangenheit.
//   - `TradeEintrag.datum` (ISO Einstieg) und `TradeEintrag.datumAusstieg` sind beide
//     rückblickend (Trading-Journal, "Disziplin-Werkzeug, kein Ticker" laut Kommentar
//     im Service) — kein geplantes/künftiges Datum.
// Investitionsdaten in diesem Repo sind also durchweg historisch/retrospektiv, nicht
// zukunftsgerichtet. Bis ein Mensch ein neues, klar bestätigtes Feld ergänzt (z. B. ein
// Dividenden-Zahltag oder ein geplantes Kauf-/Verkaufsdatum), liefert diese Funktion
// bewusst `[]` zurück, statt ein Datum zu erfinden.
export function investmentEventsAsEvents(db: DB): KalenderEvent[] {
  void db;
  return [];
}
