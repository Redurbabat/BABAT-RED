import type { DB, Theme } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export const LANGS: Record<string, string> = {
  de: "🇩🇪 Deutsch",
  en: "🇬🇧 English",
  ku: "🏳️ Kurdî",
  tr: "🇹🇷 Türkçe",
  es: "🇪🇸 Español",
  fr: "🇫🇷 Français",
  it: "🇮🇹 Italiano",
  nl: "🇳🇱 Nederlands",
};

type ThemePreset = Pick<Theme, "grad1" | "grad2" | "grad3" | "grad4" | "accent" | "bg">;

export const THEMES: Record<string, ThemePreset> = {
  standard: { grad1: "#f2a7ab", grad2: "#e0404d", grad3: "#8f2d38", grad4: "#2b2a2e", accent: "#e0404d", bg: "#fafafa" },
  ozean: { grad1: "#06b6d4", grad2: "#0284c7", grad3: "#1d4ed8", grad4: "#4338ca", accent: "#0284c7", bg: "#f0f9ff" },
  natur: { grad1: "#86efac", grad2: "#22c55e", grad3: "#16a34a", grad4: "#15803d", accent: "#16a34a", bg: "#f0fdf4" },
  sonnenuntergang: { grad1: "#fde68a", grad2: "#fb923c", grad3: "#ef4444", grad4: "#dc2626", accent: "#fb923c", bg: "#fff7ed" },
  lila: { grad1: "#e879f9", grad2: "#a855f7", grad3: "#7c3aed", grad4: "#6d28d9", accent: "#a855f7", bg: "#faf5ff" },
  schwarz: { grad1: "#6b7280", grad2: "#374151", grad3: "#1f2937", grad4: "#111827", accent: "#6b7280", bg: "#f9fafb" },
  nacht: { grad1: "#60a5fa", grad2: "#3b82f6", grad3: "#2563eb", grad4: "#1e40af", accent: "#3b82f6", bg: "#eff6ff" },
  herbst: { grad1: "#fcd34d", grad2: "#f97316", grad3: "#ef4444", grad4: "#b45309", accent: "#f97316", bg: "#fff7ed" },
  wald: { grad1: "#4ade80", grad2: "#22c55e", grad3: "#166534", grad4: "#064e3b", accent: "#16a34a", bg: "#f0fdf4" },
};

export const THEME_LABELS: Record<string, string> = {
  standard: "🌸 Standard", ozean: "🌊 Ozean", natur: "🌿 Natur", sonnenuntergang: "🌅 Sonnenuntergang",
  lila: "💜 Lila", schwarz: "🖤 Schwarz", nacht: "🌙 Nacht", herbst: "🍂 Herbst", wald: "🌲 Wald",
};

const FONT_SIZES: Record<string, string> = { klein: "13px", mittel: "15px", gross: "17px" };

export function applyFontSize(size: string) {
  document.documentElement.style.fontSize = FONT_SIZES[size] || "15px";
}

/* ===== Profil ===== */
export function saveProfil(name: string, emoji: string, email: string, rolle?: string) {
  return (db: DB) => {
    db.profil.name = name || "Ich";
    db.profil.emoji = emoji || "🙂";
    db.profil.email = email || "";
    if (rolle !== undefined) db.profil.rolle = rolle;
  };
}

/* ===== Schriftgröße ===== */
export function setFontSize(size: string) {
  return (db: DB) => {
    db.settings.fontSize = size;
  };
}

/* ===== Theme ===== */
export function toggleDark() {
  return (db: DB) => {
    const m = db.theme.mode;
    db.theme.mode = m === "hell" ? "dunkel" : m === "dunkel" ? "auto" : "hell";
  };
}

export function setColor(key: string, value: string) {
  return (db: DB) => {
    (db.theme as unknown as Record<string, string>)[key] = value;
  };
}

export function applyPresetTheme(name: string) {
  return (db: DB) => {
    const t = THEMES[name];
    if (!t) return;
    Object.assign(db.theme, t);
  };
}

export function resetTheme() {
  return (db: DB) => {
    Object.assign(db.theme, THEMES.standard);
  };
}

/* ===== Arbeit / Kalender / Auto-Sperre Settings ===== */
export interface SettingsPatch {
  lohn?: number;
  sollProTag?: number;
  sollProWoche?: number;
  kmRate?: number;
  feiertage?: boolean;
  baselFerien?: boolean;
  autoLockMin?: number;
}

export function saveSettings(patch: SettingsPatch) {
  return (db: DB) => {
    Object.assign(db.settings, patch);
  };
}

/* ===== Sprache ===== */
export function setLang(lang: string) {
  return (db: DB) => {
    db.settings.lang = lang;
  };
}

/* ===== Kategorien ===== */
export function addKat(name: string, color: string) {
  return (db: DB) => {
    db.kategorien.push({ id: uid(), name, color: color || "#4f5bd5" });
  };
}

export function updateKat(id: string, field: "name" | "color", value: string) {
  return (db: DB) => {
    const k = db.kategorien.find((x) => x.id === id);
    if (k) k[field] = value;
  };
}

export function delKat(id: string) {
  return (db: DB) => {
    db.kategorien = db.kategorien.filter((k) => k.id !== id);
  };
}
