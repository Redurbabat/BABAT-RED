import type { DB, KalenderEvent, Kategorie } from "../../../../database/schema";
import type { PeriodenVergleich } from "../services/PeriodComparisonService";
import { StatsView } from "./StatsView";
import { StatsExtras2 } from "./StatsExtras2";
import { StatsExtras3 } from "./StatsExtras3";
import { StatsExtras4 } from "./StatsExtras4";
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
