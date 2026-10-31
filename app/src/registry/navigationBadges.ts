/* ============================================================
 * 🔢 Lazy geladene Badge-Rechner der Navigation.
 *
 * heutePlan/budgetUebersicht hängen an schweren Feature-Services
 * (LexisService inkl. ts-fsrs/LernenService, BudgetService inkl.
 * FinanzenService). Statisch aus der navigationRegistry importiert
 * zogen sie ~100 kB minifiziertes JS in den Boot-Chunk — gegen die
 * dokumentierte Regel aus core/module.ts („keine Service-Importe,
 * so zieht die Registry keine Feature-Bundles in den Haupt-Chunk").
 *
 * Dieses Modul re-exportiert NUR die zwei Funktionen (kein Logik-
 * Duplikat — budgetUebersicht/heutePlan bleiben die EINE Quelle)
 * und wird von der Registry per dynamischem import() nachgeladen.
 * ============================================================ */
export { heutePlan } from "../apps/learning/lexis/services/LexisService";
export { budgetUebersicht } from "../apps/finance/budget/services/BudgetService";
export { offeneVorschlaegeGecacht } from "../apps/brain/wissen/services/GraphPflegeBadge";

import type { DB } from "../database/schema";
import { sichtbareEntdeckungen } from "../apps/home/discover/services/DiscoverService";
import { lese as leseCountdowns, tageBis } from "../apps/home/countdowns/services/CountdownService";
import { iso } from "../utils/date";

/** Anzahl dringender RED-Signale (prio ≤ 2) — Badge am „RED Mitarbeiter".
 * Macht RED-Wahrnehmung von überall in der Nav sichtbar. */
export function dringendeSignale(db: DB): number {
  return sichtbareEntdeckungen(db).filter((e) => e.prio <= 2).length;
}

/** Anzahl Countdowns, die in ≤ 7 Tagen anstehen — Badge am „Countdowns". */
export function countdownsBald(): number {
  const heute = iso(new Date());
  return leseCountdowns().filter((c) => { const t = tageBis(c.datum, heute); return !isNaN(t) && t >= 0 && t <= 7; }).length;
}
