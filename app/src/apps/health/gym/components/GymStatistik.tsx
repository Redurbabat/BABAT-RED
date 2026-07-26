import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDB } from "../../../../hooks/useDB";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";
import { MiniHeatmap } from "../../../projects/kalender/components/MiniHeatmap";
import "../../../projects/kalender/components/CalendarApp.css"; // .calendar-heatmap-Styles der MiniHeatmap
import {
  einheitenProWoche,
  gewichtPlateauHinweis,
  gewichtVerlauf,
  trainingsHeatmap,
  volumenProGruppe,
} from "../services/GymStatistikService";
import { aktuellesKoerpergewicht } from "../services/GymService";
import { wochenZiel } from "../services/GymRotationService";

/* 📊 RED Gym — Statistik-Ansicht (Welle G8, REGEL 35: Recharts + chartTheme).
 * Rein lesend; Muster GymVerlaufChart. */

const AKZENT = CHART_AKZENTE.health;

export function GymStatistik() {
  const [db] = useDB();
  const koerperKg = aktuellesKoerpergewicht(db);
  const wochen = useMemo(() => einheitenProWoche(db), [db]);
  const gruppen = useMemo(() => volumenProGruppe(db, 7, koerperKg), [db, koerperKg]);
  const gewicht = useMemo(() => gewichtVerlauf(db), [db]);
  const heat = useMemo(() => trainingsHeatmap(db), [db]);
  const ziel = db.gesundheit.gewichtZiel ?? null;
  const plateau = useMemo(() => gewichtPlateauHinweis(db), [db]);
  const hatLogs = wochen.some((w) => w.einheiten > 0);

  return (
    <div style={{ display: "grid", gap: 12 }} data-e2e="gym-statistik">
      {!hatLogs && (
        <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
          <strong>Noch keine Daten</strong>
          <p className="red-muted" style={{ margin: "6px 0 0", fontSize: 13 }}>Logge dein erstes Training — die Statistik wächst mit.</p>
        </div>
      )}

      {hatLogs && (
        <div className="wow-card" style={{ padding: 14 }}>
          <strong>🗓 Einheiten pro Woche</strong>
          <p className="red-muted" style={{ margin: "2px 0 8px", fontSize: 12 }}>Letzte 12 Wochen (Mo–So) · Ziel: {wochenZiel(db)}/Woche</p>
          <div style={{ width: "100%", height: 170 }}>
            <ResponsiveContainer>
              <BarChart data={wochen} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid {...chartGitter} />
                <XAxis dataKey="label" {...chartAchse} interval={1} />
                <YAxis {...chartAchse} allowDecimals={false} />
                <Tooltip {...chartTooltip} />
                <ReferenceLine y={wochenZiel(db)} stroke={AKZENT} strokeDasharray="4 4" strokeOpacity={0.5} />
                <Bar dataKey="einheiten" name="Einheiten" fill={AKZENT} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {gruppen.length > 0 && (
        <div className="wow-card" style={{ padding: 14 }}>
          <strong>🏋️ Volumen je Muskelgruppe</strong>
          <p className="red-muted" style={{ margin: "2px 0 8px", fontSize: 12 }}>
            Letzte 7 Tage in kg{koerperKg > 0 ? ` · Körpergewichts-Übungen zählen mit ${koerperKg} kg` : " · Körpergewichts-Übungen brauchen eine Gewichtsmessung, um mitzuzählen"}
          </p>
          <div style={{ width: "100%", height: Math.max(140, gruppen.length * 34) }}>
            <ResponsiveContainer>
              <BarChart data={gruppen} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid {...chartGitter} horizontal={false} />
                <XAxis type="number" {...chartAchse} />
                <YAxis type="category" dataKey="gruppe" {...chartAchse} width={82} />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="volumen" name="Volumen (kg)" fill={AKZENT} radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {gewicht.length >= 2 && (
        <div className="wow-card" style={{ padding: 14 }}>
          <strong>⚖️ Körpergewicht</strong>
          <p className="red-muted" style={{ margin: "2px 0 8px", fontSize: 12 }}>
            Letzte 90 Tage · Linie = 7-Tage-Mittel (Tageswerte schwanken zu stark){ziel ? ` · Ziel ${ziel} kg` : ""}
          </p>
          <div style={{ width: "100%", height: 190 }}>
            <ResponsiveContainer>
              <LineChart data={gewicht} margin={{ top: 4, right: 8, left: -14, bottom: 0 }}>
                <CartesianGrid {...chartGitter} />
                <XAxis dataKey="datum" {...chartAchse} tickFormatter={(d: string) => `${Number(d.slice(8, 10))}.${Number(d.slice(5, 7))}.`} />
                <YAxis {...chartAchse} domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip {...chartTooltip} />
                {ziel && <ReferenceLine y={ziel} stroke="#d6b36a" strokeDasharray="5 5" label={{ value: `Ziel ${ziel} kg`, fill: "#d6b36a", fontSize: 11, position: "insideTopRight" }} />}
                <Line type="monotone" dataKey="kg" name="Messung" stroke={AKZENT} strokeOpacity={0.35} strokeWidth={1} dot={{ r: 2 }} isAnimationActive={false} />
                <Line type="monotone" dataKey="mittel" name="7-Tage-Mittel" stroke={AKZENT} strokeWidth={2.2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {plateau && <p className="gym-dashboard-hinweis" style={{ marginTop: 10 }} data-e2e="gym-plateau-hinweis">🍽 {plateau}</p>}
        </div>
      )}

      {hatLogs && (
        <div className="wow-card" style={{ padding: 14 }}>
          <strong>🔥 Trainings-Frequenz</strong>
          <p className="red-muted" style={{ margin: "2px 0 8px", fontSize: 12 }}>Letzte 12 Wochen — je dunkler, desto mehr Sätze an dem Tag.</p>
          <MiniHeatmap tage={heat} />
        </div>
      )}
    </div>
  );
}
