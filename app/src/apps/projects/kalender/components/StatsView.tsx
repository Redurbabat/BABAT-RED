import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { computeYearStats } from "../services/StatsService";
import { intensityForYear } from "../services/HeatmapService";
import { MiniHeatmap } from "./MiniHeatmap";
import { StatsExtras } from "./StatsExtras";
import { fmtDate } from "../../../../utils/date";

interface StatsViewProps {
  year: number;
  events: KalenderEvent[];
  vorjahrEvents: KalenderEvent[];
  kategorien: Kategorie[];
  onDayClick: (dateIso: string) => void;
}

const MONAT_LABEL = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

export function StatsView({ year, events, vorjahrEvents, kategorien, onDayClick }: StatsViewProps) {
  const stats = computeYearStats(events, kategorien, year);
  const heatmap = intensityForYear(events, year);
  const maxMonat = Math.max(1, ...stats.proMonat);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, flex: "1 1 160px" }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Termine {year}</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.gesamt}</div>
        </div>
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, flex: "1 1 160px" }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Ø pro Woche</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{stats.durchschnittProWoche}</div>
        </div>
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16, flex: "1 1 160px" }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Meister-Tag</div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>
            {stats.meisterTag ? `${fmtDate(stats.meisterTag.date)} (${stats.meisterTag.count})` : "–"}
          </div>
        </div>
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>🔥 Jahres-Heatmap</h3>
        <MiniHeatmap tage={heatmap} onDayClick={onDayClick} />
      </div>

      <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Termine pro Monat</h3>
        <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 100 }}>
          {stats.proMonat.map((count, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div
                title={`${MONAT_LABEL[i]}: ${count}`}
                style={{
                  width: "100%",
                  height: Math.max(2, (count / maxMonat) * 70),
                  background: "#38bdf8",
                  borderRadius: 3,
                }}
              />
              <span style={{ fontSize: 10, opacity: 0.7 }}>{MONAT_LABEL[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {stats.proKategorie.length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Nach Kategorie</h3>
          {stats.proKategorie.map((k) => (
            <div key={k.catId} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: k.color, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13 }}>{k.name}</span>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{k.count}</span>
            </div>
          ))}
        </div>
      )}

      {Object.keys(stats.proWochentag).length > 0 && (
        <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Nach Wochentag</h3>
          {Object.entries(stats.proWochentag)
            .sort((a, b) => b[1] - a[1])
            .map(([tag, count]) => (
              <div key={tag} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span>{tag}</span>
                <span style={{ fontWeight: 700 }}>{count}</span>
              </div>
            ))}
        </div>
      )}

      <StatsExtras year={year} events={events} vorjahrEvents={vorjahrEvents} kategorien={kategorien} onDayClick={onDayClick} />
    </div>
  );
}
