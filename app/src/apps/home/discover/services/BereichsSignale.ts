import type { Entdeckung } from "./entdeckungTypes";
import {
  countdownSignale, arbeitszeitSignal, geschenkeSignal, watchlistSignal, feiertagSignal,
  offerteSignal, checklistenSignal, verbindungsSignale, geschenkLueckenSignale, kinoSignal,
} from "../../mitarbeiter/services/MitarbeiterService";
import { lese as leseCountdowns } from "../../countdowns/services/CountdownService";
import { lese as leseArbeitszeit } from "../../../projects/arbeitszeit/services/ArbeitszeitService";
import { lese as leseGeschenke } from "../../geschenke/services/GeschenkService";
import { lese as leseWatchlist } from "../../watchlist/services/WatchlistService";
import { lese as leseOfferte } from "../../../projects/offerte/services/OfferteService";
import { lese as leseChecklisten } from "../../../projects/checklisten/services/ChecklistService";
import { lese as leseKino } from "../../kino/services/KinoService";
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
    const countdowns = leseCountdowns();
    const geschenke = leseGeschenke();
    out.push(...countdownSignale(countdowns, heute));
    out.push(...verbindungsSignale(geschenke, countdowns, heute)); // Kollegen-Denken: Bereiche verknüpfen
    out.push(...geschenkLueckenSignale(countdowns, geschenke, heute)); // proaktiv: Anlass ohne Geschenkidee
    const az = arbeitszeitSignal(leseArbeitszeit(), 8.4); if (az) out.push(az);
    const g = geschenkeSignal(geschenke); if (g) out.push(g);
    const w = watchlistSignal(leseWatchlist()); if (w) out.push(w);
    const o = offerteSignal(leseOfferte()); if (o) out.push(o);
    const cl = checklistenSignal(leseChecklisten()); if (cl) out.push(cl);
    const k = kinoSignal(leseKino()); if (k) out.push(k);
    const jahr = parseInt(heute.slice(0, 4), 10) || new Date().getFullYear();
    const f = feiertagSignal([...feiertage(jahr), ...feiertage(jahr + 1)], heute); if (f) out.push(f);
  } catch { /* Stores unlesbar → keine Signale */ }
  return out;
}
