import type { DB } from "../../../database/schema";
import { ros, leseRedOs } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🎨 RED Palette — Akzentfarben live setzen (--wow-accent…), persistiert
 * in redOs.palette (additiv). Bewusst getrennt von Creator-Themes, damit
 * ein einfacher 1-Klick-Wechsel möglich ist.
 * ============================================================ */

export interface Palette { accent: string; accent2: string; accent3: string }

export const PALETTEN: { id: string; name: string; p: Palette }[] = [
  { id: "rot", name: "RED (Standard)", p: { accent: "#c9a76a", accent2: "#8d6c3c", accent3: "#e2c892" } },
  { id: "ozean", name: "Ozean", p: { accent: "#22d3ee", accent2: "#3b82f6", accent3: "#6366f1" } },
  { id: "wald", name: "Wald", p: { accent: "#34d399", accent2: "#10b981", accent3: "#059669" } },
  { id: "sonne", name: "Sonne", p: { accent: "#f59e0b", accent2: "#f97316", accent3: "#ef4444" } },
  { id: "beere", name: "Beere", p: { accent: "#e879f9", accent2: "#c084fc", accent3: "#a855f7" } },
  { id: "cyber", name: "Cyber", p: { accent: "#22ff88", accent2: "#00e5ff", accent3: "#ff2e97" } },
  { id: "gold", name: "Gold", p: { accent: "#facc15", accent2: "#eab308", accent3: "#f59e0b" } },
  { id: "eis", name: "Eis", p: { accent: "#7dd3fc", accent2: "#a5b4fc", accent3: "#c7d2fe" } },
  { id: "lava", name: "Lava", p: { accent: "#f43f5e", accent2: "#fb7185", accent3: "#f59e0b" } },
  { id: "mono", name: "Graphit", p: { accent: "#94a3b8", accent2: "#64748b", accent3: "#475569" } },
  // #478 saisonaler Akzent, dezent: Newroz (Frühling/März) — Gold + frisches Grün + Brass.
  { id: "newroz", name: "🌱 Newroz", p: { accent: "#c9a76a", accent2: "#6ea36a", accent3: "#8d6c3c" } },
];

export function lesePalette(db: DB): Palette | null {
  return leseRedOs(db).palette ?? null;
}

export function setzePalette(p: Palette) {
  return (db: DB) => { ros(db).palette = { ...p }; };
}
export function loeschePalette() {
  return (db: DB) => { const r = ros(db); r.palette = undefined; };
}

/** CSS-Variablen live setzen (oder zurücksetzen). */
export function wendePaletteAn(p: Palette | null) {
  if (typeof document === "undefined") return;
  const s = document.documentElement.style;
  if (!p) { s.removeProperty("--wow-accent"); s.removeProperty("--wow-accent-2"); s.removeProperty("--wow-accent-3"); return; }
  s.setProperty("--wow-accent", p.accent);
  s.setProperty("--wow-accent-2", p.accent2);
  s.setProperty("--wow-accent-3", p.accent3);
}
