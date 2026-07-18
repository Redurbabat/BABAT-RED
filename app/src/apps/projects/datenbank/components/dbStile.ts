import type { CSSProperties } from "react";

/* ============================================================
 * 🗃 dbStile — die bisher 4× kopierten Zell-/Kopf-Stile als EINE Quelle
 * (Muster ZieleTabelle). Graphit/Gold über CSS-Tokens, keine Hardcodes
 * für Text/Rahmen. Reine Konstanten (kein JSX) — REGEL 10.
 * ============================================================ */

export const zelleStil: CSSProperties = { padding: "7px 10px", fontSize: 13, verticalAlign: "top" };

export const kopfStil: CSSProperties = {
  ...zelleStil,
  cursor: "pointer",
  fontWeight: 700,
  fontSize: 11.5,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  color: "var(--muted-c)",
  userSelect: "none",
  textAlign: "left",
  whiteSpace: "nowrap",
};

export const labelStil: CSSProperties = {
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  color: "var(--muted-c)",
};

export const kappen = (s: string, n: number): string => (s.length > n ? s.slice(0, n) + "…" : s);
