import type { WochentagsHaeufigkeit } from "../services/BusiestWeekdayService";
import type { WochentagsBalken } from "../services/WeekdayDistributionService";
import type { HeatmapTag } from "../services/YearHeatmapService";
import type { LegendenEintrag } from "../services/CategoryLegendService";
import { BusiestWeekdayWidget } from "./BusiestWeekdayWidget";
import { WeekdayDistributionWidget } from "./WeekdayDistributionWidget";
import { YearHeatmapWidget } from "./YearHeatmapWidget";
import { CategoryLegendWidget } from "./CategoryLegendWidget";

interface StatsExtras5Props {
  busiestWeekday: WochentagsHaeufigkeit[];
  wochentagsVerteilung: WochentagsBalken[];
  jahresHeatmap: HeatmapTag[];
  kategorienLegende: LegendenEintrag[];
  onDayClick: (dateIso: string) => void;
}

/** Bündelt Runde-7-Statistik-Widgets: belebtester Wochentag, Verteilung, Jahres-Heatmap, Kategorie-Legende. */
export function StatsExtras5({ busiestWeekday, wochentagsVerteilung, jahresHeatmap, kategorienLegende, onDayClick }: StatsExtras5Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <CategoryLegendWidget legende={kategorienLegende} />
      <BusiestWeekdayWidget verteilung={busiestWeekday} />
      <WeekdayDistributionWidget verteilung={wochentagsVerteilung} />
      <YearHeatmapWidget tage={jahresHeatmap} onDayClick={onDayClick} />
    </div>
  );
}
