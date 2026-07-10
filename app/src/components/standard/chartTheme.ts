/* ============================================================
 * 📊 Chart-Theme (REGEL 35 / A2): EINE gemeinsame Stil-Quelle für alle
 * Recharts-Diagramme im OS — Farben folgen den Domänen-Akzenten (A3),
 * Flächen/Achsen/Tooltips sehen überall gleich aus. Neue Charts:
 * Recharts + dieses Theme, keine div-Eigenbauten mehr.
 * ============================================================ */

export const CHART_AKZENTE = {
  home: "#8B9DFF",
  learning: "#FFB84D",
  brain: "#FF8AE2",
  finance: "#7CFC9A",
  health: "#FF5C7A",
  ai: "#5CD9FF",
  elektro: "#FFD400",
} as const;

/** Serienfarben in fester Reihenfolge (kategorisch, kontrastreich auf dunklem Grund). */
export const CHART_SERIEN = [CHART_AKZENTE.health, CHART_AKZENTE.ai, CHART_AKZENTE.learning, CHART_AKZENTE.finance, CHART_AKZENTE.brain, CHART_AKZENTE.home];

export const chartAchse = {
  stroke: "rgba(148, 163, 184, 0.35)",
  tick: { fill: "rgba(226, 232, 240, 0.65)", fontSize: 11 },
  tickLine: false as const,
  axisLine: false as const,
};

export const chartGitter = {
  stroke: "rgba(148, 163, 184, 0.12)",
  vertical: false as const,
};

export const chartTooltip = {
  contentStyle: {
    background: "rgba(12, 14, 24, 0.95)",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    borderRadius: 10,
    fontSize: 12,
    color: "#e2e8f0",
  },
  labelStyle: { color: "rgba(226, 232, 240, 0.6)", fontSize: 11 },
  cursor: { stroke: "rgba(148, 163, 184, 0.3)" },
};
