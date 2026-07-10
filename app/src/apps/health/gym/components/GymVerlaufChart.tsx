import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DB } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";
import { CHART_AKZENTE, chartAchse, chartGitter, chartTooltip } from "../../../../components/standard/chartTheme";
import { epley1RM } from "../data/uebungen";
import { verlaufFuer } from "../services/GymService";

/* 📈 Gym-Progressions-Chart (Phase 3, REGEL 35): Recharts + gemeinsames
 * chartTheme — geschätzter 1RM (Epley) über die Zeit je Übung. Erst ab
 * 2 Einheiten sinnvoll; bei Körpergewichts-Logs (0 kg) zählen die Wdh. */

export function GymVerlaufChart({ db, uebungId }: { db: DB; uebungId: string }) {
  const daten = useMemo(() => {
    const logs = verlaufFuer(db, uebungId).slice().reverse(); // älteste zuerst
    return logs.map((l) => ({
      datum: fmtDate(l.datum),
      einRm: l.gewicht > 0 ? epley1RM(l.gewicht, l.wdh) : l.wdh,
      koerper: l.gewicht <= 0,
    }));
  }, [db, uebungId]);

  if (daten.length < 2) return null;
  const koerper = daten.every((d) => d.koerper);

  return (
    <div data-e2e="gym-chart">
      <h4 style={{ margin: "14px 0 6px" }}>📈 Progression {koerper ? "(Wiederholungen)" : "(≈ 1RM nach Epley)"}</h4>
      <div style={{ width: "100%", height: 180 }}>
        <ResponsiveContainer>
          <LineChart data={daten} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid {...chartGitter} />
            <XAxis dataKey="datum" {...chartAchse} />
            <YAxis {...chartAchse} domain={["auto", "auto"]} unit={koerper ? "" : " kg"} />
            <Tooltip {...chartTooltip} formatter={(v) => [`${v}${koerper ? " Wdh" : " kg"}`, koerper ? "Wdh" : "≈ 1RM"]} />
            <Line type="monotone" dataKey="einRm" stroke={CHART_AKZENTE.health} strokeWidth={2}
              dot={{ r: 3, fill: CHART_AKZENTE.health, strokeWidth: 0 }} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
