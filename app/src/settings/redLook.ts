import { useSyncExternalStore } from "react";

/* 🎨 RED-Look — global schaltbares Design des RED-OS.
 * Umsetzung des RED UI Settings System (docs/RED_UI_SETTINGS_SYSTEM.md,
 * brain/red-ecosystem/redSettings.json + redDesignModes.json): der Nutzer
 * wählt Display-Modus, Animations- und 3D-Level. Angewendet als
 * data-Attribute am <html> → CSS (settings/redLook.css) + Komponenten
 * (AuroraBackground, TiltCard) reagieren. prefers-reduced-motion gewinnt
 * immer (in den Komponenten geprüft). Nichts wird auf Vorrat gerendert. */

export type DesignMode =
  | "minimal" | "premium" | "cinematic" | "full3d" | "fullAnimation"
  | "performance" | "lowPower" | "oledBlack" | "glass" | "interstellar"
  | "nolan" | "apple" | "arc" | "cyber" | "scientific";

export type AnimLevel = "off" | "low" | "medium" | "high" | "ultra";
export type ThreeLevel = "off" | "selectedSpaces" | "dashboardOnly" | "atlasAndUniverse" | "fullSystem";
export type EckenStil = "rund" | "modern" | "eckig";
export type NavStil = "sidebar" | "dock" | "grid";

/** 🎛️ Animation Engine: einzelne Effekte, unabhängig vom Level schaltbar.
 * Ein Effekt läuft nur, wenn das Animations-Level ihn erlaubt UND sein
 * Schalter an ist (Standard: alles an = bisheriges Verhalten). */
export type RedEffekte = {
  hover: boolean;      // Hover-Lift/Tilt auf Karten & Panels
  glow: boolean;       // Akzent-Glow (Schatten, Text-Leuchten)
  parallax: boolean;   // Pointer-Parallax zwischen den Ebenen
  partikel: boolean;   // Space-Signaturen (Partikel/Netz/Puls/Blitz/Orbit)
  uebergang: boolean;  // Seiten-Übergang beim Tab-Wechsel
};

export type RedLook = {
  mode: DesignMode;
  anim: AnimLevel;
  three: ThreeLevel;
  /** Ecken-Radius des ganzen Systems (Panels, Karten, Chips). */
  ecken: EckenStil;
  /** Navigation: klassische Sidebar oder Mac-/Tesla-Dock unten. */
  nav: NavStil;
  effekte: RedEffekte;
  /** 🚀 Start im Universum: App öffnet nach dem Boot im Wissens-Graph
   * statt auf dem Dashboard (gespeicherte Route/letzter Tab gewinnen weiter). */
  startInWelt?: boolean;
  /** 🎨 Eigene Akzentfarbe (Hex #rrggbb, undefined = Theme-Standard) — 500er #477. */
  akzent?: string;
  /** 🔠 Globale Größen-Stufe in % (Zoom; Chromium/Safari/FF126+) — 500er #480. */
  schrift?: 90 | 100 | 110;
  /** 🧊 Glas-Effekte reduzieren: kein Backdrop-Blur (Performance + Lesbarkeit) — 500er #482. */
  glasReduziert?: boolean;
};

export const EFFEKT_META: { id: keyof RedEffekte; label: string; ico: string }[] = [
  { id: "hover", label: "Hover-Lift", ico: "🪄" },
  { id: "glow", label: "Glow", ico: "✨" },
  { id: "parallax", label: "Parallax-Tiefe", ico: "🧊" },
  { id: "partikel", label: "Space-Signaturen", ico: "🌠" },
  { id: "uebergang", label: "Seiten-Übergang", ico: "🎬" },
];

export const DESIGN_MODES: { id: DesignMode; label: string; desc: string; perf: string }[] = [
  { id: "minimal", label: "Minimal", desc: "Ruhig & reduziert, flache Panels", perf: "sehr schnell" },
  { id: "premium", label: "Premium", desc: "Glas + hochwertige Motion (Standard)", perf: "gut" },
  { id: "cinematic", label: "Cinematic", desc: "Filmisch, große Typo, Glow", perf: "mittel" },
  { id: "full3d", label: "Full 3D", desc: "3D überall, Parallax", perf: "langsamer (Handy!)" },
  { id: "fullAnimation", label: "Full Animation", desc: "Alle Micro-Animationen", perf: "mittel" },
  { id: "performance", label: "Performance", desc: "Auf Tempo optimiert", perf: "sehr schnell" },
  { id: "lowPower", label: "Low Power", desc: "Akkuschonend, kein Autoplay", perf: "sehr schnell" },
  { id: "oledBlack", label: "OLED Black", desc: "Tiefes Schwarz (#000)", perf: "schnell" },
  { id: "glass", label: "Glass", desc: "Glasmorphismus betont", perf: "mittel (Blur-GPU)" },
  { id: "interstellar", label: "Interstellar", desc: "Weltraum, Sternenfeld, Nebel", perf: "mittel" },
  { id: "nolan", label: "Nolan", desc: "Nüchtern, monochrom + ein Akzent", perf: "schnell" },
  { id: "apple", label: "Apple", desc: "Klar, viel Weißraum", perf: "schnell" },
  { id: "arc", label: "Arc", desc: "Verspielt-bunt, Verläufe", perf: "schnell" },
  { id: "cyber", label: "Cyber", desc: "Neon-Akzente (dosiert)", perf: "mittel" },
  { id: "scientific", label: "Scientific", desc: "Daten-dicht, Gitter", perf: "schnell" },
];

export const ANIM_LEVELS: { id: AnimLevel; label: string }[] = [
  { id: "off", label: "Aus" },
  { id: "low", label: "Wenig" },
  { id: "medium", label: "Mittel" },
  { id: "high", label: "Viel" },
  { id: "ultra", label: "Ultra" },
];

export const THREE_LEVELS: { id: ThreeLevel; label: string }[] = [
  { id: "off", label: "Aus" },
  { id: "selectedSpaces", label: "Ausgewählte" },
  { id: "dashboardOnly", label: "Nur Dashboard" },
  { id: "atlasAndUniverse", label: "Atlas + Universe" },
  { id: "fullSystem", label: "Ganzes System" },
];

export const ECKEN_STILE: { id: EckenStil; label: string }[] = [
  { id: "rund", label: "Rund (Apple)" },
  { id: "modern", label: "Modern" },
  { id: "eckig", label: "Eckig (Scharf)" },
];

export const NAV_STILE: { id: NavStil; label: string }[] = [
  { id: "sidebar", label: "Sidebar" },
  { id: "dock", label: "Dock (Mac/Tesla)" },
  { id: "grid", label: "App-Grid (Start)" },
];

export const DEFAULT_EFFEKTE: RedEffekte = {
  hover: true, glow: true, parallax: true, partikel: true, uebergang: true,
};

export const DEFAULT_LOOK: RedLook = {
  mode: "premium", anim: "medium", three: "selectedSpaces", ecken: "modern", nav: "sidebar",
  effekte: { ...DEFAULT_EFFEKTE },
};

const KEY = "redOs.redLook";
const MODES = new Set(DESIGN_MODES.map((m) => m.id));
const ANIMS = new Set(ANIM_LEVELS.map((a) => a.id));
const THREES = new Set(THREE_LEVELS.map((t) => t.id));
const ECKEN = new Set(ECKEN_STILE.map((e) => e.id));
const NAVS = new Set(NAV_STILE.map((n) => n.id));

function readStorage(): RedLook {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_LOOK };
    const p = JSON.parse(raw) as Partial<RedLook>;
    const fx = (p.effekte ?? {}) as Partial<RedEffekte>;
    return {
      mode: p.mode && MODES.has(p.mode) ? p.mode : DEFAULT_LOOK.mode,
      anim: p.anim && ANIMS.has(p.anim) ? p.anim : DEFAULT_LOOK.anim,
      three: p.three && THREES.has(p.three) ? p.three : DEFAULT_LOOK.three,
      ecken: p.ecken && ECKEN.has(p.ecken) ? p.ecken : DEFAULT_LOOK.ecken,
      nav: p.nav && NAVS.has(p.nav) ? p.nav : DEFAULT_LOOK.nav,
      startInWelt: p.startInWelt === true,
      akzent: typeof p.akzent === "string" && /^#[0-9a-fA-F]{6}$/.test(p.akzent) ? p.akzent : undefined,
      schrift: p.schrift === 90 || p.schrift === 110 ? p.schrift : undefined,
      glasReduziert: p.glasReduziert === true,
      effekte: {
        hover: fx.hover !== false,
        glow: fx.glow !== false,
        parallax: fx.parallax !== false,
        partikel: fx.partikel !== false,
        uebergang: fx.uebergang !== false,
      },
    };
  } catch {
    return { ...DEFAULT_LOOK };
  }
}

let current: RedLook = readStorage();
const listeners = new Set<() => void>();

/** Wendet den Look als data-Attribute am <html> an (CSS + Komponenten lesen sie). */
export function applyLook(look: RedLook = current) {
  if (typeof document === "undefined") return;
  const el = document.documentElement;
  el.dataset.redMode = look.mode;
  el.dataset.anim = look.anim;
  el.dataset.three = look.three;
  el.dataset.ecken = look.ecken;
  el.dataset.nav = look.nav;
  el.dataset.fxHover = look.effekte.hover ? "1" : "0";
  el.dataset.fxGlow = look.effekte.glow ? "1" : "0";
  el.dataset.fxUebergang = look.effekte.uebergang ? "1" : "0";
  // 500er #477: eigene Akzentfarbe als CSS-Variable (leer = Theme-Standard).
  // 🌈 Gemischt-Modus (RED Palette): dort steuert die aktive Domäne --accent-c selbst
  // → hier nicht anfassen, sonst würde der RedLook-Akzent die Bereichsfarbe überschreiben.
  // 🎭 Gemischt ist optional: nur das gespeicherte "1" aktiviert es
  // (gleiche Semantik wie PaletteService.istMix, hier ohne Import wegen Boot-Pfad).
  let mixAktiv = false;
  try { mixAktiv = typeof localStorage !== "undefined" && localStorage.getItem("redOs.paletteMix") === "1"; } catch { /* ignore */ }
  el.dataset.paletteMix = mixAktiv ? "1" : "0";
  if (!mixAktiv) {
    if (look.akzent) el.style.setProperty("--accent-c", look.akzent);
    else el.style.removeProperty("--accent-c");
  }
  // 500er #480: globale Größen-Stufe (zoom skaliert auch px-Layouts)
  el.style.setProperty("zoom", look.schrift && look.schrift !== 100 ? String(look.schrift / 100) : "");
  // 500er #482: Glas-Reduktion (CSS in redLook.css)
  el.dataset.glas = look.glasReduziert ? "reduziert" : "voll";
}

export function getLook(): RedLook {
  return current;
}

export function setLook(patch: Partial<RedLook>) {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* localStorage voll/blockiert — Look gilt trotzdem für die Session */
  }
  applyLook(current);
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Reaktiver Zugriff auf den aktuellen Look (für Komponenten). */
export function useRedLook(): RedLook {
  return useSyncExternalStore(subscribe, getLook, getLook);
}

/** Darf gekippt/animiert werden? Basiert auf Anim-Level + 3D-Level.
 * prefers-reduced-motion prüfen die Komponenten zusätzlich selbst. */
export function tiltErlaubt(look: RedLook): boolean {
  if (look.three === "off" || !look.effekte.hover) return false;
  return look.anim !== "off" && look.anim !== "low";
}

/** Sollen die Aurora-Blobs sich bewegen? */
export function auroraBewegt(look: RedLook): boolean {
  return look.anim !== "off";
}

/** Wird das Interstellar-Schwarze-Loch (Gargantua) als Hintergrund gezeigt?
 * Für die filmischen 3D-Modi, solange 3D nicht ganz aus ist. */
export function gargantuaAn(look: RedLook): boolean {
  return (
    (look.mode === "interstellar" || look.mode === "cinematic" || look.mode === "full3d") &&
    look.three !== "off"
  );
}

/** Läuft die Space-Signatur (eigene Effekt-Handschrift pro Space)?
 * Folgt dem 3D-Level: „Nur Dashboard" / „Atlas + Universe" begrenzen auf
 * die jeweiligen Spaces, „Ausgewählte"/„Ganzes System" erlauben alle mit
 * Signatur. Ruhige/sparsame Modi (Minimal, Performance, Low Power, Nolan,
 * Apple) bleiben bewusst ohne. prefers-reduced-motion prüft die Shell. */
export function signaturAn(look: RedLook, spaceId: string): boolean {
  if (look.anim === "off" || look.three === "off" || !look.effekte.partikel) return false;
  if (
    look.mode === "minimal" || look.mode === "performance" ||
    look.mode === "lowPower" || look.mode === "nolan" || look.mode === "apple"
  ) return false;
  if (look.three === "dashboardOnly") return spaceId === "dashboard";
  if (look.three === "atlasAndUniverse") return spaceId === "atlas" || spaceId === "dashboard";
  return true;
}

/** Läuft das Pointer-Parallax (echte 3D-Tiefe zwischen den Ebenen)?
 * In den filmischen Modi sowie immer bei 3D-Level „Ganzes System";
 * nie ohne Animation/3D. prefers-reduced-motion prüft die Komponente. */
export function parallaxAn(look: RedLook): boolean {
  if (look.anim === "off" || look.three === "off" || !look.effekte.parallax) return false;
  return (
    look.mode === "full3d" ||
    look.mode === "cinematic" ||
    look.mode === "interstellar" ||
    look.three === "fullSystem"
  );
}
