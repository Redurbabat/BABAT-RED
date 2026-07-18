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
