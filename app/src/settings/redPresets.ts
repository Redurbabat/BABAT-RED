import type { RedLook } from "./redLook";

/* ============================================================
 * 🎛️ RED Design-Presets — 1-Klick-Bundles fürs Control Center
 * (RED OS Stufe 2, docs/RED_OS_CONTROL_CENTER.md). Ein Preset stellt
 * Display-Modus, Ecken, Animations- und 3D-Level zusammen um und
 * empfiehlt ein Farb-Theme (bestehende THEMES aus den Einstellungen).
 * Bewusst NICHT enthalten: die Navigation (Sidebar/Dock) — die bleibt
 * Nutzer-Entscheidung und wird von Presets nie überschrieben.
 * ============================================================ */

export type RedPreset = {
  id: string;
  label: string;
  ico: string;
  desc: string;
  /** Look-Anteile, die das Preset setzt (nav absichtlich nie dabei). */
  look: Omit<Partial<RedLook>, "nav">;
  /** Empfohlenes Farb-Theme (Schlüssel aus THEMES) — optional. */
  theme?: string;
};

export const RED_PRESETS: RedPreset[] = [
  {
    id: "redClassic",
    label: "RED Classic",
    ico: "🔴",
    desc: "Der Standard: Premium-Glas, ruhige Motion",
    look: { mode: "premium", ecken: "modern", anim: "medium", three: "selectedSpaces" },
    theme: "standard",
  },
  {
    id: "interstellar",
    label: "Interstellar",
    ico: "🕳️",
    desc: "Gargantua, Sterne, Parallax — volles Kino",
    look: { mode: "interstellar", ecken: "modern", anim: "high", three: "fullSystem" },
    theme: "nacht",
  },
  {
    id: "redUltimate",
    label: "RED Ultimate",
    ico: "🚀",
    desc: "Full 3D überall: Tiefe, Parallax, Ultra-Motion",
    look: { mode: "full3d", ecken: "rund", anim: "ultra", three: "fullSystem" },
    theme: "lila",
  },
  {
    id: "cinematic",
    label: "Cinematic",
    ico: "🎬",
    desc: "Filmisch: große Typo, Glow, schwarzes Loch",
    look: { mode: "cinematic", ecken: "modern", anim: "high", three: "selectedSpaces" },
    theme: "sonnenuntergang",
  },
  {
    id: "apple",
    label: "Apple",
    ico: "🍎",
    desc: "Klar, runde Ecken, wenig Bewegung",
    look: { mode: "apple", ecken: "rund", anim: "low", three: "off" },
    theme: "ozean",
  },
  {
    id: "tesla",
    label: "Tesla",
    ico: "🚗",
    desc: "Nüchtern, scharf, aufs Wesentliche reduziert",
    look: { mode: "minimal", ecken: "eckig", anim: "low", three: "off" },
    theme: "schwarz",
  },
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    ico: "🌆",
    desc: "Neon, Scanlines, scharfe Kanten",
    look: { mode: "cyber", ecken: "eckig", anim: "high", three: "selectedSpaces" },
    theme: "lila",
  },
  {
    id: "glass",
    label: "Glass / VisionOS",
    ico: "🧊",
    desc: "Glasmorphismus betont, weiche Radien",
    look: { mode: "glass", ecken: "rund", anim: "medium", three: "selectedSpaces" },
    theme: "nacht",
  },
  {
    id: "nolan",
    label: "Nolan",
    ico: "🎞️",
    desc: "Monochrom-filmisch mit Filmkorn + Vignette",
    look: { mode: "nolan", ecken: "modern", anim: "medium", three: "off" },
    theme: "schwarz",
  },
  {
    id: "performance",
    label: "Performance",
    ico: "⚡",
    desc: "Maximales Tempo, minimale Effekte",
    look: { mode: "performance", ecken: "modern", anim: "low", three: "off" },
  },
  {
    id: "oled",
    label: "OLED Black",
    ico: "🖤",
    desc: "Tiefes Schwarz, akkuschonend",
    look: { mode: "oledBlack", ecken: "modern", anim: "low", three: "off" },
    theme: "schwarz",
  },
  {
    id: "scientific",
    label: "Scientific",
    ico: "🔬",
    desc: "Daten-dicht, Gitter, sachlich",
    look: { mode: "scientific", ecken: "eckig", anim: "low", three: "off" },
    theme: "nacht",
  },
];

/** Ist dieses Preset (Look-Anteil) gerade exakt aktiv? */
export function presetAktiv(look: RedLook, p: RedPreset): boolean {
  return Object.entries(p.look).every(([k, v]) => look[k as keyof RedLook] === v);
}
