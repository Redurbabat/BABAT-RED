import type { Kategorie } from "../../../../database/schema";
import type { MonatsZelle } from "../services/CategoryMonthBreakdownService";
import type { BalanceErgebnis } from "../services/WorkLifeBalanceService";
import type { LeereZeitspanne } from "../services/EmptyDaysFinderService";
import { CategoryMonthBreakdownWidget } from "./CategoryMonthBreakdownWidget";
import { WorkLifeBalanceWidget } from "./WorkLifeBalanceWidget";
import { EmptyDaysWidget } from "./EmptyDaysWidget";

interface StatsExtras6Props {
  monatsAufschluesselung: MonatsZelle[];
  kategorien: Kategorie[];
  balance: BalanceErgebnis;
  leereZeitspannen: LeereZeitspanne[];
}

/** Bündelt Runde-8-Statistik-Widgets: Kategorie×Monat, Work-Life-Balance, ruhige Phasen. */
export function StatsExtras6({ monatsAufschluesselung, kategorien, balance, leereZeitspannen }: StatsExtras6Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <WorkLifeBalanceWidget balance={balance} />
      <CategoryMonthBreakdownWidget zellen={monatsAufschluesselung} kategorien={kategorien} />
      <EmptyDaysWidget zeitspannen={leereZeitspannen} />
    </div>
  );
}
