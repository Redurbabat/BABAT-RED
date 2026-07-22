import type { Entdeckung } from "./entdeckungTypes";
import {
  countdownSignale, arbeitszeitSignal, geschenkeSignal, watchlistSignal, feiertagSignal,
} from "../../mitarbeiter/services/MitarbeiterService";
import { lese as leseCountdowns } from "../../countdowns/services/CountdownService";
import { lese as leseArbeitszeit } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import { lese as leseGeschenke } from "../../geschenke/services/GeschenkService";
import { lese as leseWatchlist } from "../../watchlist/services/WatchlistService";
import { feiertage } from "../../feiertage/services/FeiertageService";

/* ============================================================
 * ✨ BereichsSignale — localStorage-Glue für die NEUEN Bereiche.
 * Liest die gerätelokalen Stores (Countdowns/Arbeitszeit/Geschenke/
 * Watchlist) + Feiertage und macht daraus `Entdeckung`-Signale über
 * die REINEN, getesteten MitarbeiterService-Funktionen. So fließt
 * RED-Wahrnehmung der neuen Bereiche in Dashboard + Discover ein,
 * ohne `baueEntdeckungen` unrein zu machen (Muster: leseVerworfen).
 * ============================================================ */

export function neueBereichsSignale(heute: string): Entdeckung[] {
  const out: Entdeckung[] = [];
  try {
    out.push(...countdownSignale(leseCountdowns(), heute));
    const az = arbeitszeitSignal(leseArbeitszeit(), 8.4); if (az) out.push(az);
    const g = geschenkeSignal(leseGeschenke()); if (g) out.push(g);
    const w = watchlistSignal(leseWatchlist()); if (w) out.push(w);
    const jahr = parseInt(heute.slice(0, 4), 10) || new Date().getFullYear();
    const f = feiertagSignal([...feiertage(jahr), ...feiertage(jahr + 1)], heute); if (f) out.push(f);
  } catch { /* Stores unlesbar → keine Signale */ }
  return out;
}
