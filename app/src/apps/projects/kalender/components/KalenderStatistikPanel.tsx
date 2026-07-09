import type { DB, KalenderEvent, Kategorie } from "../../../../database/schema";
import type { PeriodenVergleich } from "../services/PeriodComparisonService";
import type { WochentagsHaeufigkeit } from "../services/BusiestWeekdayService";
import type { WochentagsBalken } from "../services/WeekdayDistributionService";
import type { HeatmapTag } from "../services/YearHeatmapService";
import type { LegendenEintrag } from "../services/CategoryLegendService";
import type { MonatsZelle } from "../services/CategoryMonthBreakdownService";
import type { BalanceErgebnis } from "../services/WorkLifeBalanceService";
import type { LeereZeitspanne } from "../services/EmptyDaysFinderService";
import type { TagWolkenEintrag } from "../services/TagCloudService";
import type { StundenDichte } from "../services/EventDensityPerHourService";
import type { WortHaeufigkeit } from "../services/TitleWordFrequencyService";
import type { SerienEintrag } from "../services/RecurringSeriesOverviewService";
import type { BusiesterTagRekord } from "../services/BusiestDayEverService";
import type { BusiesterMonatRekord } from "../services/BusiestMonthEverService";
import type { OrtZeitbudget } from "../services/TimeByLocationService";
import type { KategorieWachstum } from "../services/CategoryGrowthService";
import type { AbschlussQuote } from "../services/CompletionRateService";
import type { MonatsTrendPunkt } from "../services/EventCountTrendService";
import type { LaengstesEventRekord } from "../services/LongestEventService";
import { StatsView } from "./StatsView";
import { StatsExtras2 } from "./StatsExtras2";
import { StatsExtras3 } from "./StatsExtras3";
import { StatsExtras4 } from "./StatsExtras4";
import { StatsExtras5 } from "./StatsExtras5";
import { StatsExtras6 } from "./StatsExtras6";
import { StatsExtras7 } from "./StatsExtras7";
import { StatsExtras8 } from "./StatsExtras8";
import { CompareRangePicker } from "./CompareRangePicker";
import type { ViewMode } from "../services/ViewMode";
import { iso } from "../../../../utils/date";

interface KalenderStatistikPanelProps {
  db: DB;
  year: number;
  today: string;
  expanded: KalenderEvent[];
  vorjahrEvents: KalenderEvent[];
  aktuellerMonatEvents: KalenderEvent[];
  vorherigerMonatEvents: KalenderEvent[];
  kategorien: Kategorie[];
  vergleichsErgebnis: PeriodenVergleich | null;
  busiestWeekday: WochentagsHaeufigkeit[];
  wochentagsVerteilung: WochentagsBalken[];
  jahresHeatmap: HeatmapTag[];
  kategorienLegende: LegendenEintrag[];
  monatsAufschluesselung: MonatsZelle[];
  balance: BalanceErgebnis;
  leereZeitspannen: LeereZeitspanne[];
  tagWolke: TagWolkenEintrag[];
  stundenDichte: StundenDichte[];
  wortHaeufigkeiten: WortHaeufigkeit[];
  serien: SerienEintrag[];
  busiestDayEver: BusiesterTagRekord | null;
  busiestMonthEver: BusiesterMonatRekord | null;
  timeByLocation: OrtZeitbudget[];
  categoryGrowth: KategorieWachstum[];
  completionRate: AbschlussQuote;
  eventCountTrend: MonatsTrendPunkt[];
  longestEvent: LaengstesEventRekord | null;
  onNavigate: (dateIso: string, view: ViewMode) => void;
  onCompareRanges: (a: { von: string; bis: string }, b: { von: string; bis: string }) => void;
}

export function KalenderStatistikPanel({
  db,
  year,
  today,
  expanded,
  vorjahrEvents,
  aktuellerMonatEvents,
  vorherigerMonatEvents,
  kategorien,
  vergleichsErgebnis,
  busiestWeekday,
  wochentagsVerteilung,
  jahresHeatmap,
  kategorienLegende,
  monatsAufschluesselung,
  balance,
  leereZeitspannen,
  tagWolke,
  stundenDichte,
  wortHaeufigkeiten,
  serien,
  busiestDayEver,
  busiestMonthEver,
  timeByLocation,
  categoryGrowth,
  completionRate,
  eventCountTrend,
  longestEvent,
  onNavigate,
  onCompareRanges,
}: KalenderStatistikPanelProps) {
  return (
    <>
      <StatsView
        year={year}
        events={expanded}
        vorjahrEvents={vorjahrEvents}
        kategorien={kategorien}
        onDayClick={(d) => onNavigate(d, "tag")}
      />
      <StatsExtras2
        year={year}
        today={today}
        alleRohenEvents={db.kalender}
        jahresEvents={expanded}
        aktuellerMonatEvents={aktuellerMonatEvents}
        vorherigerMonatEvents={vorherigerMonatEvents}
        kategorien={kategorien}
        onJahrClick={(j) => onNavigate(iso(new Date(j, 0, 1)), "jahr")}
      />
      <StatsExtras3
        year={year}
        today={today}
        jahresEvents={expanded}
        aktuellerMonatEvents={aktuellerMonatEvents}
        kategorien={kategorien}
        onMonatClick={(m) => onNavigate(iso(new Date(year, m, 1)), "monat")}
      />
      <StatsExtras4
        year={year}
        today={today}
        jahresEvents={expanded}
        aktuellerMonatEvents={aktuellerMonatEvents}
        vorherigerMonatEvents={vorherigerMonatEvents}
      />
      <StatsExtras5
        busiestWeekday={busiestWeekday}
        wochentagsVerteilung={wochentagsVerteilung}
        jahresHeatmap={jahresHeatmap}
        kategorienLegende={kategorienLegende}
        onDayClick={(d) => onNavigate(d, "tag")}
      />
      <StatsExtras6
        monatsAufschluesselung={monatsAufschluesselung}
        kategorien={kategorien}
        balance={balance}
        leereZeitspannen={leereZeitspannen}
      />
      <StatsExtras7
        tagWolke={tagWolke}
        stundenDichte={stundenDichte}
        wortHaeufigkeiten={wortHaeufigkeiten}
        serien={serien}
        onTagSelect={() => {}}
        onSerieSelect={(e) => onNavigate(e.date, "tag")}
      />
      <StatsExtras8
        busiestDayEver={busiestDayEver}
        busiestMonthEver={busiestMonthEver}
        timeByLocation={timeByLocation}
        categoryGrowth={categoryGrowth}
        completionRate={completionRate}
        eventCountTrend={eventCountTrend}
        longestEvent={longestEvent}
      />
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>⚖️ Zeiträume vergleichen</h3>
        <CompareRangePicker onCompare={onCompareRanges} />
        {vergleichsErgebnis && (
          <p style={{ fontSize: 13, marginTop: 8 }}>
            {vergleichsErgebnis.labelA}: {vergleichsErgebnis.gesamtA} Termine · {vergleichsErgebnis.labelB}:{" "}
            {vergleichsErgebnis.gesamtB} Termine ({vergleichsErgebnis.differenz >= 0 ? "+" : ""}
            {vergleichsErgebnis.differenz})
          </p>
        )}
      </div>
    </>
  );
}
