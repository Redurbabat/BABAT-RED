import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DB } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";
import { equityVerlauf } from "../services/TradingJournalService";

/* 📈 Equity-Kurve (Welle B, REGEL 35): Recharts + gemeinsames chartTheme —
 * kumulierte P&L der geschlossenen Trades über die Zeit. Self-hiding unter
 * 2 geschlossenen Trades (eine Linie braucht zwei Punkte). */

export function TradingEquityChart({ db }: { db: DB }) {
  const daten = useMemo(
    () => equityVerlauf(db).map((p) => ({ ...p, datum: fmtDate(p.datum) })),
    [db],
  );

  if (daten.length < 2) return null;
  const chf = (n: number) => n.toLocaleString("de-CH", { maximumFractionDigits: 2 });

  return (
    <div className="wow-card" style={{ padding: 12, marginBottom: 14 }} data-e2e="equity-chart">
      <h4 style={{ margin: "0 0 6px" }}>📈 Equity-Kurve ({daten.length} geschlossene Trades)</h4>
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer>
          <LineChart data={daten} margin={{ top: 6, right: 8, bottom: 0, left: -8 }}>
            <CartesianGrid {...chartGitter} />
            <XAxis dataKey="datum" {...chartAchse} />
            <YAxis {...chartAchse} domain={["auto", "auto"]} />
            <ReferenceLine y={0} stroke="var(--chart-axis, #858e91)" strokeDasharray="4 4" />
            <Tooltip {...chartTooltip}
              formatter={(v, name) => [chf(Number(v)), name === "equity" ? "Σ P&L" : String(name)]}
              labelFormatter={(l, punkte) => {
                const p = Array.isArray(punkte) ? punkte[0]?.payload : undefined;
                return p ? `${l} · ${p.symbol} (${p.pnl >= 0 ? "+" : ""}${chf(p.pnl)})` : String(l);
              }} />
            <Line type="monotone" dataKey="equity" stroke={CHART_AKZENTE.finance} strokeWidth={2}
              dot={{ r: 3, fill: CHART_AKZENTE.finance, strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
