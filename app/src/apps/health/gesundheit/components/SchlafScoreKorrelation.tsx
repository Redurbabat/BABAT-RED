import { useMemo } from "react";
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import type { DB } from "../../../../database/schema";
import { schlafStunden } from "../services/GesundheitService";
import { lifeScoreVerlauf } from "../../../home/lifescore/services/LifeScoreService";
import { chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";

/** 📉 Energie-Korrelation (500er #290): Schlafdauer vs. LifeScore desselben
 * Tages als Scatter — Join über das Datum, rein abgeleitet (kein Speicher). */
export function SchlafScoreKorrelation({ db }: { db: DB }) {
  const punkte = useMemo(() => {
    const scores = new Map(lifeScoreVerlauf(db).map((t) => [t.datum, t.score]));
    return db.gesundheit.schlaf
      .map((s) => {
        const score = scores.get(s.date);
        return score === undefined ? null : { schlaf: Math.round(schlafStunden(s) * 10) / 10, score };
      })
      .filter((p): p is { schlaf: number; score: number } => !!p);
  }, [db]);

  if (punkte.length < 5) return null;

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="schlaf-score-scatter">
      <h3 style={{ marginTop: 0 }}>📉 Schlaf × Life Score</h3>
      <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 6 }}>
        Jeder Punkt = ein Tag mit Schlaf-Eintrag und gespeichertem Life Score. Muster erkennen, keine Kausalität.
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <ScatterChart margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid {...chartGitter} />
          <XAxis type="number" dataKey="schlaf" name="Schlaf" unit=" h" domain={[4, 11]} {...chartAchse} />
          <YAxis type="number" dataKey="score" name="Score" domain={[0, 100]} {...chartAchse} />
          <Tooltip {...chartTooltip} />
          <Scatter data={punkte} fill="#34d399" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
