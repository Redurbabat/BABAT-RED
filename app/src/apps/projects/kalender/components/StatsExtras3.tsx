import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { buildMonthlySummary } from "../services/MonthlySummaryService";
import { buildYearlySummary } from "../services/YearlySummaryService";
import { berechneQuartalsStatistik } from "../services/QuarterStatsService";
import { buildeTagGraph } from "../services/EventTagGraphService";
import { QuarterStatsWidget } from "./QuarterStatsWidget";
import { YearWheelWidget } from "./YearWheelWidget";
import { EventTagGraphWidget } from "./EventTagGraphWidget";

const MONATE = [
  "Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez",
];

interface StatsExtras3Props {
  year: number;
  today: string;
  jahresEvents: KalenderEvent[];
  aktuellerMonatEvents: KalenderEvent[];
  kategorien: Kategorie[];
  onMonatClick?: (monat: number) => void;
}

export function StatsExtras3({ year, today, jahresEvents, aktuellerMonatEvents, kategorien, onMonatClick }: StatsExtras3Props) {
  const proMonat = new Array(12).fill(0);
  for (const e of jahresEvents) {
    const idx = Number(e.date?.slice(5, 7)) - 1;
    if (idx >= 0 && idx < 12) proMonat[idx]++;
  }
  const segmente = MONATE.map((label, monat) => ({ monat, label, anzahl: proMonat[monat] }));

  const zeigeMonatszusammenfassung = String(year) === today.slice(0, 4);
  const heuteDatum = new Date(today);
  const monatsZusammenfassung = zeigeMonatszusammenfassung
    ? buildMonthlySummary(aktuellerMonatEvents, heuteDatum.getFullYear(), heuteDatum.getMonth(), kategorien)
    : null;
  const jahresZusammenfassung = buildYearlySummary(jahresEvents, year);
  const quartale = berechneQuartalsStatistik(jahresEvents);
  const tagGraph = buildeTagGraph(jahresEvents);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>📖 Zusammenfassung</h3>
        {monatsZusammenfassung && <p style={{ fontSize: 13 }}>{monatsZusammenfassung}</p>}
        <p style={{ fontSize: 13 }}>{jahresZusammenfassung}</p>
      </div>
      <QuarterStatsWidget quartale={quartale} />
      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, display: "flex", justifyContent: "center" }}>
        <YearWheelWidget segmente={segmente} jahr={year} onMonatClick={onMonatClick} />
      </div>
      <EventTagGraphWidget knoten={tagGraph.knoten} kanten={tagGraph.kanten} />
    </div>
  );
}
