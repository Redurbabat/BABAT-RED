/* ============================================================
 * 📊 Chart-Theme (REGEL 35 / A2): EINE gemeinsame Stil-Quelle für alle
 * Recharts-Diagramme im OS — Farben folgen den Domänen-Akzenten (A3),
 * Flächen/Achsen/Tooltips sehen überall gleich aus. Neue Charts:
 * Recharts + dieses Theme, keine div-Eigenbauten mehr.
 * ============================================================ */

export const CHART_AKZENTE = {
  home: "#c9a76a",
  learning: "#67a9a1",
  brain: "#a995d2",
  finance: "#67b88a",
  health: "#d98286",
  ai: "#df7180",
  elektro: "#d4a657",
} as const;

/** Serienfarben in fester Reihenfolge (kategorisch, kontrastreich auf dunklem Grund). */
export const CHART_SERIEN = [CHART_AKZENTE.health, CHART_AKZENTE.ai, CHART_AKZENTE.learning, CHART_AKZENTE.finance, CHART_AKZENTE.brain, CHART_AKZENTE.home];

export const chartAchse = {
  stroke: "var(--chart-axis, #858e91)",
  tick: { fill: "var(--chart-label, #c5c0b7)", fontSize: 11 },
  tickLine: false as const,
  axisLine: false as const,
};

export const chartGitter = {
  stroke: "var(--chart-grid, rgba(220, 201, 169, 0.14))",
  vertical: false as const,
};

export const chartTooltip = {
  contentStyle: {
    background: "var(--chart-tooltip-bg, #171e20)",
    border: "1px solid var(--chart-grid, rgba(220, 201, 169, 0.2))",
    borderRadius: 8,
    fontSize: 12,
    color: "var(--chart-label, #eee8dc)",
  },
  labelStyle: { color: "var(--chart-label, #c5c0b7)", fontSize: 11 },
  cursor: { stroke: "var(--chart-axis, #858e91)" },
};
