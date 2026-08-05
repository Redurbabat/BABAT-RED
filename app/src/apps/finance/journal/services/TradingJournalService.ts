import type { DB, TradeEintrag } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📓 RED Trading-Journal (Blueprint SPC-012) — Trades manuell
 * festhalten: Einstieg/Ausstieg/Grund/Lektion. OHNE Live-Kurse
 * (bewusst: Journal = Disziplin-Werkzeug, kein Ticker).
 * Lesen leseRedOs (Kopie), Schreiben ros (in-place).
 * ============================================================ */

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseTrades(db: DB): TradeEintrag[] {
  const r = leseRedOs(db);
  return Array.isArray(r.trades) ? r.trades : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function tradesInPlace(db: DB): TradeEintrag[] {
  const r = ros(db);
  if (!Array.isArray(r.trades)) r.trades = [];
  return r.trades;
}

/** Gewinn/Verlust eines geschlossenen Trades (long/short korrekt). */
export function tradePnl(t: TradeEintrag): number | null {
  if (t.ausstieg === null) return null;
  const diff = t.richtung === "long" ? t.ausstieg - t.einstieg : t.einstieg - t.ausstieg;
  return diff * t.menge;
}

export interface JournalStatistik {
  gesamt: number;
  offen: number;
  gewonnen: number;
  verloren: number;
  trefferquote: number;   // %
  pnlSumme: number;
}

export function baueJournalStatistik(db: DB): JournalStatistik {
  const trades = leseTrades(db);
  let gewonnen = 0, verloren = 0, pnlSumme = 0, offen = 0;
  for (const t of trades) {
    const pnl = tradePnl(t);
    if (pnl === null) { offen += 1; continue; }
    pnlSumme += pnl;
    if (pnl > 0) gewonnen += 1;
    else if (pnl < 0) verloren += 1;
  }
  const entschieden = gewonnen + verloren;
  return {
    gesamt: trades.length, offen, gewonnen, verloren,
    trefferquote: entschieden ? Math.round((gewonnen / entschieden) * 100) : 0,
    pnlSumme,
  };
}

/* — Equity-Kurve — */

export interface EquityPunkt {
  datum: string;   // Ausstiegsdatum des Trades
  symbol: string;
  pnl: number;     // P&L dieses Trades
  equity: number;  // kumulierte P&L-Summe bis hierhin
}

/** Kumulierte P&L geschlossener Trades, nach Ausstiegsdatum aufsteigend.
 * Achtung: die Trade-Liste ist unshift-neueste-zuerst — hier wird bewusst
 * neu sortiert; offene Trades (ausstieg === null) zählen nicht. */
export function equityVerlauf(db: DB): EquityPunkt[] {
  const geschlossen = leseTrades(db)
    .filter((t) => t.ausstieg !== null)
    .sort((a, b) => (a.datumAusstieg || a.datum).localeCompare(b.datumAusstieg || b.datum));
  let summe = 0;
  return geschlossen.map((t) => {
    summe += tradePnl(t) ?? 0;
    return { datum: t.datumAusstieg || t.datum, symbol: t.symbol, pnl: tradePnl(t) ?? 0, equity: summe };
  });
}

/* — Mutatoren — */

export function fuegeTradeHinzu(t: Omit<TradeEintrag, "id">) {
  return (db: DB) => {
    tradesInPlace(db).unshift({ ...t, id: "tr_" + Math.random().toString(36).slice(2, 10) });
  };
}

export function schliesseTrade(id: string, ausstieg: number, lektion: string) {
  return (db: DB) => {
    const t = tradesInPlace(db).find((x) => x.id === id);
    if (!t) return;
    t.ausstieg = ausstieg;
    t.datumAusstieg = new Date().toISOString().slice(0, 10);
    if (lektion.trim()) t.lektion = lektion.trim();
  };
}

export function loescheTrade(id: string) {
  return (db: DB) => {
    const arr = tradesInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("trade", String(arr[i].symbol ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}
