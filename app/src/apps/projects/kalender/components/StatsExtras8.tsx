import type { BusiesterTagRekord } from "../services/BusiestDayEverService";
import type { BusiesterMonatRekord } from "../services/BusiestMonthEverService";
import type { OrtZeitbudget } from "../services/TimeByLocationService";
import type { KategorieWachstum } from "../services/CategoryGrowthService";
import type { AbschlussQuote } from "../services/CompletionRateService";
import type { MonatsTrendPunkt } from "../services/EventCountTrendService";
import type { LaengstesEventRekord } from "../services/LongestEventService";
import { BusiestDayEverWidget } from "./BusiestDayEverWidget";
import { BusiestMonthEverWidget } from "./BusiestMonthEverWidget";
import { TimeByLocationWidget } from "./TimeByLocationWidget";
import { CategoryGrowthWidget } from "./CategoryGrowthWidget";
import { CompletionRateWidget } from "./CompletionRateWidget";
import { EventCountTrendWidget } from "./EventCountTrendWidget";
import { LongestEventWidget } from "./LongestEventWidget";

interface StatsExtras8Props {
  busiestDayEver: BusiesterTagRekord | null;
  busiestMonthEver: BusiesterMonatRekord | null;
  timeByLocation: OrtZeitbudget[];
  categoryGrowth: KategorieWachstum[];
  completionRate: AbschlussQuote;
  eventCountTrend: MonatsTrendPunkt[];
  longestEvent: LaengstesEventRekord | null;
}

/** Bündelt Runde-10-Statistik-Widgets: Allzeit-Rekorde, Ort-Zeitbudget, Kategorie-Wachstum, Abschlussquote, Trend, längster Termin. */
export function StatsExtras8({
  busiestDayEver,
  busiestMonthEver,
  timeByLocation,
  categoryGrowth,
  completionRate,
  eventCountTrend,
  longestEvent,
}: StatsExtras8Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <BusiestDayEverWidget rekord={busiestDayEver} />
        <BusiestMonthEverWidget rekord={busiestMonthEver} />
        <LongestEventWidget rekord={longestEvent} />
      </div>
      <EventCountTrendWidget trend={eventCountTrend} />
      <TimeByLocationWidget budgets={timeByLocation} />
      <CategoryGrowthWidget wachstum={categoryGrowth} />
      <CompletionRateWidget quote={completionRate} />
    </div>
  );
}
