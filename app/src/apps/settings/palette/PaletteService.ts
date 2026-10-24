import type { DB } from "../../../database/schema";
import { ros, leseRedOs } from "../../../database/redOsState";

/* ============================================================
 * 🎨 RED Palette — Akzentfarben live setzen (--wow-accent…), persistiert
 * in redOs.palette (additiv). Bewusst getrennt von Creator-Themes, damit
 * ein einfacher 1-Klick-Wechsel möglich ist.
 * ============================================================ */

export interface Palette { accent: string; accent2: string; accent3: string }

export const PALETTEN: { id: string; name: string; p: Palette }[] = [
  { id: "rot", name: "RED (Standard)", p: { accent: "#e0404d", accent2: "#8f2d38", accent3: "#f2a7ab" } },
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
  { id: "newroz", name: "🌱 Newroz", p: { accent: "#e0404d", accent2: "#6ea36a", accent3: "#8f2d38" } },
];

/* 🎨 30 Farbwelten aus der Marken-Bildwelt (dyslove.design-PDF): je Foto eine
 * Signaturfarbe, aus den farbigsten Mitteltönen extrahiert und für dunkle UI
 * lesbar normiert. Auswahl färbt (mit setLook-Akzent) die GANZE Oberfläche. */
export const BILDWELT_PALETTEN: { id: string; name: string; p: Palette }[] = [
  { id: "pdf-limette", name: "Limette", p: { accent: "#a1b267", accent2: "#768443", accent3: "#b8c294" } },
  { id: "pdf-terrakotta", name: "Terrakotta", p: { accent: "#c57c53", accent2: "#945532", accent3: "#d0a085" } },
  { id: "pdf-sandstein", name: "Sandstein", p: { accent: "#aa8f6e", accent2: "#7d6649", accent3: "#bcac99" } },
  { id: "pdf-nebelstahl", name: "Nebelstahl", p: { accent: "#7d969b", accent2: "#566c70", accent3: "#a4afb1" } },
  { id: "pdf-platin", name: "Platin", p: { accent: "#b0b0b6", accent2: "#86868f", accent3: "#d2d2d2" } },
  { id: "pdf-signalrot", name: "Signalrot", p: { accent: "#df3a3a", accent2: "#ac1c1c", accent3: "#e37373" } },
  { id: "pdf-silber", name: "Silber", p: { accent: "#c3c7cd", accent2: "#969da8", accent3: "#e6e6e8" } },
  { id: "pdf-titan", name: "Titan", p: { accent: "#a89f95", accent2: "#81766a", accent3: "#c0bdba" } },
  { id: "pdf-matcha", name: "Matcha", p: { accent: "#a4b860", accent2: "#78893d", accent3: "#bac78f" } },
  { id: "pdf-taupe", name: "Taupe", p: { accent: "#a08c78", accent2: "#746352", accent3: "#b5aba0" } },
  { id: "pdf-schiefer", name: "Schiefer", p: { accent: "#7485a5", accent2: "#4e5d79", accent3: "#9da7b9" } },
  { id: "pdf-stahlblau", name: "Stahlblau", p: { accent: "#7686a2", accent2: "#505e76", accent3: "#9fa7b7" } },
  { id: "pdf-salbei", name: "Salbei", p: { accent: "#70a898", accent2: "#4b7b6e", accent3: "#9abbb2" } },
  { id: "pdf-fuchsia", name: "Fuchsia", p: { accent: "#d35587", accent2: "#aa2c5e", accent3: "#dc89aa" } },
  { id: "pdf-altrosa", name: "Altrosa", p: { accent: "#ae6b88", accent2: "#814760", accent3: "#bf97a8" } },
  { id: "pdf-himmelsstahl", name: "Himmelsstahl", p: { accent: "#86aac1", accent2: "#5383a2", accent3: "#b2c6d3" } },
  { id: "pdf-koralle", name: "Koralle", p: { accent: "#d84841", accent2: "#a52822", accent3: "#de7d78" } },
  { id: "pdf-ziegel", name: "Ziegel", p: { accent: "#be5c5a", accent2: "#8e3a38", accent3: "#cb8b8a" } },
  { id: "pdf-lavendelgrau", name: "Lavendelgrau", p: { accent: "#817e9b", accent2: "#5a5770", accent3: "#a6a5b2" } },
  { id: "pdf-khaki", name: "Khaki", p: { accent: "#b6b381", accent2: "#918e54", accent3: "#c9c7ab" } },
  { id: "pdf-olivgrau", name: "Olivgrau", p: { accent: "#9b987d", accent2: "#706e56", accent3: "#b1b0a4" } },
  { id: "pdf-mauve", name: "Mauve", p: { accent: "#907e9b", accent2: "#675770", accent3: "#ada5b2" } },
  { id: "pdf-indigo", name: "Indigo", p: { accent: "#6d5eba", accent2: "#483c8b", accent3: "#978dc8" } },
  { id: "pdf-veilchen", name: "Veilchen", p: { accent: "#7565b3", accent2: "#4f4285", accent3: "#9c92c3" } },
  { id: "pdf-zinn", name: "Zinn", p: { accent: "#90888e", accent2: "#676065", accent3: "#ababab" } },
  { id: "pdf-pflaume", name: "Pflaume", p: { accent: "#ab6d8e", accent2: "#7e4865", accent3: "#bd98ac" } },
  { id: "pdf-malve", name: "Malve", p: { accent: "#a87091", accent2: "#7b4b68", accent3: "#bb9aae" } },
  { id: "pdf-puder", name: "Puder", p: { accent: "#9d7b7c", accent2: "#725555", accent3: "#b3a2a3" } },
  { id: "pdf-jade", name: "Jade", p: { accent: "#6fa999", accent2: "#4a7c6e", accent3: "#9abcb2" } },
  { id: "pdf-eukalyptus", name: "Eukalyptus", p: { accent: "#78a197", accent2: "#52766d", accent3: "#a0b6b1" } },
];

/* 🌈 Gemischt-Modus: jeder Bereich bekommt seine eigene, kräftige Farbe (aus der
 * Bildwelt). Wird beim Domänen-Wechsel angewendet (RedOsShell). */
export const DOMAIN_MIX: Record<string, Palette> = {
  // 🎭 Abgestimmt auf die Bereichs-Welten (settings/domainAtmos.ts):
  // gleiche Farbton-Familie wie der jeweilige Hintergrund.
  home: { accent: "#e0404d", accent2: "#a83039", accent3: "#e79aa0" },
  calendar: { accent: "#86aac1", accent2: "#5383a2", accent3: "#b2c6d3" },
  learning: { accent: "#62b6cb", accent2: "#3f8a9e", accent3: "#9ad2df" },
  brain: { accent: "#8b79c9", accent2: "#5f4f9c", accent3: "#b3a6dd" },
  projects: { accent: "#c57c53", accent2: "#945532", accent3: "#d0a085" },
  finance: { accent: "#6fa999", accent2: "#4a7c6e", accent3: "#9abcb2" },
  health: { accent: "#dd7f6e", accent2: "#a85341", accent3: "#ecab9f" },
  documents: { accent: "#c0b8a4", accent2: "#8f8875", accent3: "#d6d0c1" },
  universe: { accent: "#7d6fc9", accent2: "#544696", accent3: "#a79cd9" },
  ai: { accent: "#df3a3a", accent2: "#ac1c1c", accent3: "#e37373" },
  tools: { accent: "#7686a2", accent2: "#505e76", accent3: "#9fa7b7" },
  settings: { accent: "#a89f95", accent2: "#81766a", accent3: "#c0bdba" },
};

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

/* ===== 🌈 Gemischt-Modus (jeder Bereich eigene Farbe) =====
 * Flag liegt in localStorage (wie der übrige RedLook), damit auch applyLook()
 * es kennt und im Mix-Modus --accent-c NICHT überschreibt (die Domäne setzt es). */
export const MIX_KEY = "redOs.paletteMix";

/* 🎭 2026-07-20 war der Gemischt-Modus Standard („jeder Bereich eine eigene App").
 * Seit dem Redion-Auftrag 2026-09-12 ist er es NICHT mehr: Redions Akzent ist
 * EIN Violett über die ganze App, und eine Farbe je Bereich wäre das Gegenteil.
 *
 * Der Modus ist NICHT entfernt — er bleibt in den Einstellungen wählbar und
 * behält seine Bereichsfarben. Nur der Vorgabewert ist umgedreht: jetzt
 * schaltet ein gespeichertes "1" ihn EIN. */
export function istMix(): boolean {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(MIX_KEY) === "1"; } catch { return false; }
}
export function setzeMix(an: boolean) {
  try { if (an) localStorage.setItem(MIX_KEY, "1"); else localStorage.setItem(MIX_KEY, "0"); } catch { /* Speicher voll */ }
  if (typeof document !== "undefined") document.documentElement.dataset.paletteMix = an ? "1" : "0";
}

/* Eigene Bereichsfarben im Gemischt-Modus (frei wählbar, überschreiben DOMAIN_MIX).
 * Auch in localStorage, damit wendeDomaenenMix ohne DB auskommt. */
const MIX_COLORS_KEY = "redOs.domainMixColors";
export function leseDomainFarben(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(MIX_COLORS_KEY) || "{}") as Record<string, string>; } catch { return {}; }
}
export function setzeDomainFarbe(domainId: string, hex: string | null) {
  try {
    const m = leseDomainFarben();
    if (hex) m[domainId] = hex; else delete m[domainId];
    localStorage.setItem(MIX_COLORS_KEY, JSON.stringify(m));
  } catch { /* Speicher voll */ }
}

/** Hex heller/dunkler ziehen (lineare Mischung mit Weiss/Schwarz) — für accent2/accent3
 * bei frei gewählten Bereichsfarben. */
function mische(hex: string, ziel: number, f: number): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16);
    return Math.round(v + (ziel - v) * f);
  });
  return "#" + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
}
/** Palette (accent/accent2/accent3) aus EINER Farbe ableiten. */
export function ableiten(accent: string): Palette {
  return { accent, accent2: mische(accent, 0, 0.3), accent3: mische(accent, 255, 0.32) };
}

/** Effektive Palette einer Domäne im Mix-Modus: eigene Farbe (falls gesetzt) sonst Vorgabe. */
export function domaenenPalette(domainId: string): Palette {
  const eigen = leseDomainFarben()[domainId];
  return eigen ? ableiten(eigen) : (DOMAIN_MIX[domainId] ?? DOMAIN_MIX.home);
}

/** Setzt ALLE Akzent-Variablen (--accent-c + --wow-accent*) direkt — für den Mix-Modus,
 * der --accent-c bewusst selbst (pro Domäne) steuert statt über den RedLook-Akzent. */
export function wendeDomaenenMix(domainId: string) {
  if (typeof document === "undefined" || !istMix()) return;
  const p = domaenenPalette(domainId);
  const s = document.documentElement.style;
  s.setProperty("--accent-c", p.accent);
  s.setProperty("--wow-accent", p.accent);
  s.setProperty("--wow-accent-2", p.accent2);
  s.setProperty("--wow-accent-3", p.accent3);
}
