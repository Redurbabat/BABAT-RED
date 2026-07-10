import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DB } from "../../../../database/schema";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";

/* 📊 Monats-Chart (Phase 5, REGEL 35): Einnahmen vs. Ausgaben der letzten
 * 6 Monate als Recharts-BarChart mit dem gemeinsamen chartTheme. Rein lesend. */

const MONATE = 6;

export function FinanzMonatsChart({ db }: { db: DB }) {
  const daten = useMemo(() => {
    const heute = new Date();
    const reihe: { monat: string; ym: string; Einnahmen: number; Ausgaben: number }[] = [];
    for (let i = MONATE - 1; i >= 0; i--) {
      const d = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      reihe.push({ monat: d.toLocaleDateString("de-CH", { month: "short" }), ym, Einnahmen: 0, Ausgaben: 0 });
    }
    for (const e of db.finanzen.eintraege) {
      const ziel = reihe.find((r) => e.date?.startsWith(r.ym));
      if (!ziel) continue;
      if (e.typ === "ein") ziel.Einnahmen += e.betrag;
      else ziel.Ausgaben += e.betrag;
    }
    return reihe.map((r) => ({ ...r, Einnahmen: Math.round(r.Einnahmen), Ausgaben: Math.round(r.Ausgaben) }));
    // ⚠️ Dep [db], nicht [db.finanzen.eintraege]: der Store mutiert Arrays in place.
  }, [db]);

  if (daten.every((d) => d.Einnahmen === 0 && d.Ausgaben === 0)) return null;

  return (
    <div className="wow-card wow-scene" style={{ padding: 16, marginTop: 20 }} data-e2e="finanz-monats-chart">
      <strong>📊 Letzte {MONATE} Monate</strong>
      <div style={{ width: "100%", height: 200, marginTop: 12 }}>
        <ResponsiveContainer>
          <BarChart data={daten} margin={{ top: 6, right: 8, bottom: 0, left: -14 }}>
            <CartesianGrid {...chartGitter} />
            <XAxis dataKey="monat" {...chartAchse} />
            <YAxis {...chartAchse} />
            <Tooltip {...chartTooltip} formatter={(v) => [`${v} CHF`]} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Einnahmen" fill={CHART_AKZENTE.finance} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="Ausgaben" fill={CHART_AKZENTE.health} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
