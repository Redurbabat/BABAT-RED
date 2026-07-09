import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { computeYearStats } from "../services/StatsService";
import { computeTimeBudget, formatMinuten } from "../services/TimeBudgetService";
import { findOverbookedDays } from "../services/OverbookingService";
import { comparePeriods } from "../services/PeriodComparisonService";
import { WeekdayHeatStrip } from "./WeekdayHeatStrip";
import { TimeBudgetWidget } from "./TimeBudgetWidget";
import { OverbookingBanner } from "./OverbookingBanner";

interface StatsExtrasProps {
  year: number;
  events: KalenderEvent[];
  vorjahrEvents: KalenderEvent[];
  kategorien: Kategorie[];
  onDayClick: (dateIso: string) => void;
}

export function StatsExtras({ year, events, vorjahrEvents, kategorien, onDayClick }: StatsExtrasProps) {
  const stats = computeYearStats(events, kategorien, year);
  const budget = computeTimeBudget(events, kategorien);
  const overbooked = findOverbookedDays(events);
  const vergleich = comparePeriods(vorjahrEvents, events, String(year - 1), String(year));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <OverbookingBanner tage={overbooked} onDayClick={onDayClick} />

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Aktivität nach Wochentag</h3>
        <WeekdayHeatStrip proWochentag={stats.proWochentag} />
      </div>

      <TimeBudgetWidget budget={budget} formatMinuten={formatMinuten} />

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>
          Vergleich {vergleich.labelA} → {vergleich.labelB}
        </h3>
        <p style={{ fontSize: 13 }}>
          {vergleich.gesamtA} → {vergleich.gesamtB} Termine ({vergleich.differenz >= 0 ? "+" : ""}
          {vergleich.differenz})
        </p>
        {vergleich.veraendertesKategorien.slice(0, 5).map((k) => (
          <div key={k.catId} style={{ fontSize: 12, opacity: 0.8 }}>
            {kategorien.find((kat) => kat.id === k.catId)?.name || k.catId}: {k.deltaCount >= 0 ? "+" : ""}
            {k.deltaCount}
          </div>
        ))}
      </div>
    </div>
  );
}
