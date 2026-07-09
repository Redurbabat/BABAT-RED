import type { KalenderEvent } from "../../../../database/schema";
import { holidaysInRange } from "../services/KalenderService";
import { findeBrueckentage } from "../services/BridgeDayService";
import { berechneFeiertagsAbdeckung } from "../services/HolidayCoverageService";
import { berechneJahresfortschritt } from "../services/YearProgressService";
import { comparePeriods } from "../services/PeriodComparisonService";
import { buildePersonGraph } from "../services/PersonGraphService";
import { computeTimeBudgetByPerson } from "../services/TimeBudgetByPersonService";
import { formatMinuten } from "../services/TimeBudgetService";
import { BridgeDayWidget } from "./BridgeDayWidget";
import { HolidayCoverageWidget } from "./HolidayCoverageWidget";
import { NewYearCountdownWidget } from "./NewYearCountdownWidget";
import { MonthComparisonWidget } from "./MonthComparisonWidget";
import { PersonGraphWidget } from "./PersonGraphWidget";
import { TimeBudgetWidget } from "./TimeBudgetWidget";

interface StatsExtras4Props {
  year: number;
  today: string;
  jahresEvents: KalenderEvent[];
  aktuellerMonatEvents: KalenderEvent[];
  vorherigerMonatEvents: KalenderEvent[];
}

export function StatsExtras4({ year, today, jahresEvents, aktuellerMonatEvents, vorherigerMonatEvents }: StatsExtras4Props) {
  const holidaysDesJahres = holidaysInRange(`${year}-01-01`, `${year}-12-31`);
  const brueckentage = findeBrueckentage(holidaysDesJahres, year);
  const abdeckung = berechneFeiertagsAbdeckung(holidaysDesJahres);
  const istAktuellesJahr = String(year) === today.slice(0, 4);
  const personGraph = buildePersonGraph(jahresEvents);
  const personBudget = computeTimeBudgetByPerson(jahresEvents).map((p) => ({
    catId: p.person,
    name: `@${p.person}`,
    color: p.farbe,
    minuten: p.minuten,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {istAktuellesJahr && (
        <NewYearCountdownWidget tageBisNeujahr={berechneJahresfortschritt(today).tageVerbleibend} naechstesJahr={year + 1} />
      )}
      {istAktuellesJahr && (
        <MonthComparisonWidget vergleich={comparePeriods(vorherigerMonatEvents, aktuellerMonatEvents, "Letzter Monat", "Dieser Monat")} />
      )}
      <BridgeDayWidget brueckentage={brueckentage} />
      <HolidayCoverageWidget abdeckung={abdeckung} jahr={year} />
      {personBudget.length > 0 && <TimeBudgetWidget budget={personBudget} formatMinuten={formatMinuten} />}
      <PersonGraphWidget knoten={personGraph.knoten} kanten={personGraph.kanten} />
    </div>
  );
}
