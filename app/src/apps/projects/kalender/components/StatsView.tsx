import type { CSSProperties } from "react";
import { BarChart3, CalendarRange, Gauge, Trophy } from "lucide-react";
import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { computeYearStats } from "../services/StatsService";
import { intensityForYear } from "../services/HeatmapService";
import { MiniHeatmap } from "./MiniHeatmap";
import { fmtDate } from "../../../../utils/date";

interface StatsViewProps {
  year: number;
  events: KalenderEvent[];
  kategorien: Kategorie[];
  onDayClick: (dateIso: string) => void;
}

const MONTHS = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

export function StatsView({ year, events, kategorien, onDayClick }: StatsViewProps) {
  const stats = computeYearStats(events, kategorien, year);
  const heatmap = intensityForYear(events, year);
  const maxMonth = Math.max(1, ...stats.proMonat);
  const maxCategory = Math.max(1, ...stats.proKategorie.map((category) => category.count));

  return (
    <div className="calendar-stats">
      <section className="calendar-stats-summary">
        <div><CalendarRange size={17} /><span>Termine {year}</span><strong>{stats.gesamt}</strong><em>Gesamt</em></div>
        <div><Gauge size={17} /><span>Rhythmus</span><strong>{stats.durchschnittProWoche}</strong><em>pro Woche</em></div>
        <div><Trophy size={17} /><span>Intensivster Tag</span><strong>{stats.meisterTag ? fmtDate(stats.meisterTag.date) : "–"}</strong><em>{stats.meisterTag ? `${stats.meisterTag.count} Termine` : "Noch offen"}</em></div>
      </section>

      <section className="calendar-analytics-panel calendar-heatmap-panel">
        <header><div><span>Aktivitätsmuster</span><h2>Jahres-Heatmap</h2></div><BarChart3 size={18} /></header>
        <MiniHeatmap tage={heatmap} onDayClick={onDayClick} />
      </section>

      <div className="calendar-analytics-grid">
        <section className="calendar-analytics-panel">
          <header><div><span>Verteilung</span><h2>Termine pro Monat</h2></div></header>
          <div className="calendar-month-chart">
            {stats.proMonat.map((count, index) => (
              <div key={MONTHS[index]}>
                <span>{count}</span>
                <i style={{ "--bar-height": `${Math.max(3, (count / maxMonth) * 100)}%` } as CSSProperties}><b /></i>
                <em>{MONTHS[index]}</em>
              </div>
            ))}
          </div>
        </section>

        <section className="calendar-analytics-panel">
          <header><div><span>Lebensbereiche</span><h2>Kategorien</h2></div></header>
          <div className="calendar-category-chart">
            {stats.proKategorie.map((category) => (
              <div key={category.catId} style={{ "--category-color": category.color, "--category-width": `${(category.count / maxCategory) * 100}%` } as CSSProperties}>
                <span><i />{category.name}</span><strong>{category.count}</strong><em><b /></em>
              </div>
            ))}
            {stats.proKategorie.length === 0 && <div className="calendar-empty-state">Noch keine Kategorien im gewählten Jahr.</div>}
          </div>
        </section>
      </div>

      {Object.keys(stats.proWochentag).length > 0 && (
        <section className="calendar-analytics-panel">
          <header><div><span>Wochenrhythmus</span><h2>Nach Wochentag</h2></div></header>
          <div className="calendar-weekday-chart">
            {Object.entries(stats.proWochentag).sort((a, b) => b[1] - a[1]).map(([day, count], index) => (
              <div key={day}><span>{String(index + 1).padStart(2, "0")}</span><strong>{day}</strong><em>{count} Termine</em></div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
