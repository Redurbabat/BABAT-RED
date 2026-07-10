import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DB } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";
import { chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";

/** ❤️ Blutdruck-Verlauf (500er #278): letzte 12 Messungen als Recharts-Linie
 * (systolisch/diastolisch) mit 140/90-Referenzlinien. Rein lesend. */
export function BlutdruckVerlauf({ db }: { db: DB }) {
  const daten = useMemo(
    () =>
      [...db.gesundheit.blutdruck]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-12)
        .map((b) => ({ datum: fmtDate(b.date), sys: b.sys, dia: b.dia })),
    [db]
  );

  if (daten.length < 2) return null;

  return (
    <div style={{ marginTop: 10 }} data-e2e="blutdruck-chart">
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>
        Verlauf (letzte {daten.length} Messungen) — Referenz 140/90 mmHg
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={daten} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid {...chartGitter} />
          <XAxis dataKey="datum" {...chartAchse} />
          <YAxis domain={[40, "auto"]} {...chartAchse} />
          <Tooltip {...chartTooltip} />
          <ReferenceLine y={140} stroke="#e5534b" strokeDasharray="4 4" />
          <ReferenceLine y={90} stroke="#e8b339" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="sys" name="Systolisch" stroke="#e5534b" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="dia" name="Diastolisch" stroke="#4f8ff5" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
