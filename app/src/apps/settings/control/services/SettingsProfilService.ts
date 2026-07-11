import type { DB, Theme, Settings } from "../../../../database/schema";
import { getLook, setLook, applyLook, type RedLook } from "../../../../settings/redLook";
import { THEMES, applyFontSize } from "../../einstellungen/services/EinstellungenService";

/* ============================================================
 * ⚙️ RED Settings — Profile & Export/Import (Team Control, Seite A).
 * Ein Profil ist ein 1-Tap-Komplett-Setup (macOS/iOS-Niveau): es
 * bündelt Farb-Theme, RED-Look (Modus/Animation/3D/Ecken/Effekte) und
 * die wichtigsten App-Einstellungen. Builtin-Profile (Baustelle/Lernen/
 * Nacht) sind fix; eigene Profile liegen rein lokal in localStorage
 * (NICHT in der DB — sie sollen das Nutzer-Backup nicht aufblähen und
 * geräte-lokal bleiben). Anwenden wirkt sofort, ohne Speichern-Knopf.
 * ============================================================ */

const KEY = "redOs.settingsProfile";

/** Welche db.settings-Felder ein Profil mitnimmt (bewusst KLEIN — keine
 * Secrets, keine Cloud-Zugänge, kein Backup-Verlauf). */
export type ProfilSettings = Partial<
  Pick<Settings, "fontSize" | "feiertage" | "baselFerien" | "autoLockMin" | "lang">
>;

export interface SettingsProfil {
  id: string;
  name: string;
  ico: string;
  /** Fest eingebaut (nicht löschbar). */
  builtin?: boolean;
  /** Farb-Theme: Schlüssel aus THEMES (Builtin) ODER voller Snapshot (eigene). */
  themeKey?: string;
  theme?: Partial<Theme>;
  /** Dunkel/Hell/Auto. */
  mode?: string;
  /** RED-Look-Anteile (Modus/Animation/3D/Ecken/Effekte …). */
  look?: Partial<RedLook>;
  settings?: ProfilSettings;
  erstellt?: string;
}

/* ---- Builtin-Profile: die drei aus dem Auftrag + 2 sinnvolle ---- */
export const BUILTIN_PROFILE: SettingsProfil[] = [
  {
    id: "baustelle", name: "Baustelle", ico: "🏗", builtin: true,
    themeKey: "schwarz", mode: "dunkel",
    look: { mode: "performance", anim: "low", three: "off", ecken: "modern", glasReduziert: true },
    settings: { fontSize: "gross" },
  },
  {
    id: "lernen", name: "Lernen", ico: "📚", builtin: true,
    themeKey: "ozean", mode: "dunkel",
    look: { mode: "premium", anim: "medium", three: "selectedSpaces", ecken: "modern" },
    settings: { fontSize: "mittel" },
  },
  {
    id: "nacht", name: "Nacht", ico: "🌙", builtin: true,
    themeKey: "schwarz", mode: "dunkel",
    look: { mode: "oledBlack", anim: "low", three: "off", ecken: "modern", glasReduziert: true },
    settings: { fontSize: "mittel" },
  },
  {
    id: "fokus", name: "Fokus", ico: "🎯", builtin: true,
    themeKey: "nacht", mode: "dunkel",
    look: { mode: "minimal", anim: "low", three: "off", ecken: "eckig",
      effekte: { hover: false, glow: false, parallax: false, partikel: false, uebergang: false } },
  },
  {
    id: "kino", name: "Kino", ico: "🎬", builtin: true,
    themeKey: "lila", mode: "dunkel",
    look: { mode: "cinematic", anim: "high", three: "fullSystem", ecken: "modern" },
  },
];

export function leseEigeneProfile(): SettingsProfil[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? (arr as SettingsProfil[]) : [];
  } catch {
    return [];
  }
}

export function alleProfile(): SettingsProfil[] {
  return [...BUILTIN_PROFILE, ...leseEigeneProfile()];
}

function schreibeEigene(liste: SettingsProfil[]) {
  try { localStorage.setItem(KEY, JSON.stringify(liste)); } catch { /* Speicher voll → egal */ }
}

/** Aktuellen Zustand als eigenes Profil ablegen. Gibt das neue Profil zurück. */
export function speichereAktuelles(name: string, ico: string, db: DB): SettingsProfil {
  const p: SettingsProfil = {
    id: "u" + Date.now().toString(36),
    name: name.trim() || "Mein Setup",
    ico: ico || "⭐",
    theme: { ...db.theme },
    mode: db.theme.mode,
    look: { ...getLook() },
    settings: {
      fontSize: db.settings.fontSize,
      feiertage: db.settings.feiertage,
      baselFerien: db.settings.baselFerien,
      autoLockMin: db.settings.autoLockMin,
      lang: db.settings.lang,
    },
    erstellt: new Date().toISOString(),
  };
  schreibeEigene([...leseEigeneProfile(), p]);
  return p;
}

export function loescheProfil(id: string) {
  schreibeEigene(leseEigeneProfile().filter((p) => p.id !== id));
}

/** Wendet ein Profil an: Look sofort (localStorage), Theme/Settings als DB-Mutator. */
export function wendeProfilAn(p: SettingsProfil): (db: DB) => void {
  // Look zuerst — wirkt ohne Reload über data-Attribute am <html>.
  if (p.look) setLook(p.look);
  if (p.settings?.fontSize) applyFontSize(p.settings.fontSize);
  return (db: DB) => {
    if (p.themeKey && THEMES[p.themeKey]) Object.assign(db.theme, THEMES[p.themeKey]);
    if (p.theme) Object.assign(db.theme, p.theme);
    if (p.mode) db.theme.mode = p.mode;
    if (p.settings) Object.assign(db.settings, p.settings);
  };
}

/** Ist dieses Profil gerade (im Kern) aktiv? Vergleicht Look-Modus + Theme-Akzent. */
export function profilAktiv(p: SettingsProfil, db: DB): boolean {
  const look = getLook();
  if (p.look?.mode && p.look.mode !== look.mode) return false;
  const wunschAccent = p.themeKey ? THEMES[p.themeKey]?.accent : p.theme?.accent;
  if (wunschAccent && wunschAccent !== db.theme.accent) return false;
  return true;
}

/* ================= Export / Import (JSON) ================= */

export interface SettingsBundle {
  typ: "red-settings";
  version: 1;
  exportiert: string;
  theme: Theme;
  mode: string;
  look: RedLook;
  settings: ProfilSettings;
  profile: SettingsProfil[];
}

export function baueBundle(db: DB): SettingsBundle {
  return {
    typ: "red-settings",
    version: 1,
    exportiert: new Date().toISOString(),
    theme: { ...db.theme },
    mode: db.theme.mode,
    look: { ...getLook() },
    settings: {
      fontSize: db.settings.fontSize,
      feiertage: db.settings.feiertage,
      baselFerien: db.settings.baselFerien,
      autoLockMin: db.settings.autoLockMin,
      lang: db.settings.lang,
    },
    profile: leseEigeneProfile(),
  };
}

/** Nur validieren + parsen, OHNE etwas anzuwenden (für die Import-Vorschau #27).
 * Wirft bei ungültigem Bundle. */
export function parseBundle(text: string): SettingsBundle {
  const b = JSON.parse(text) as Partial<SettingsBundle>;
  if (!b || b.typ !== "red-settings" || !b.theme || !b.look) {
    throw new Error("Kein gültiges RED-Einstellungen-Paket.");
  }
  return b as SettingsBundle;
}

/** Import: prüft die Struktur, wendet Look sofort an und liefert den DB-Mutator.
 * Wirft bei ungültigem Bundle (der Aufrufer fängt und zeigt einen Toast). */
export function importiereBundle(text: string): (db: DB) => void {
  const b = parseBundle(text);
  setLook(b.look);
  applyLook(b.look);
  if (b.settings?.fontSize) applyFontSize(b.settings.fontSize);
  if (Array.isArray(b.profile) && b.profile.length) {
    // Eigene Profile additiv übernehmen (Duplikate per id vermeiden).
    const drin = new Set(leseEigeneProfile().map((p) => p.id));
    const neu = b.profile.filter((p) => p && p.id && !drin.has(p.id) && !p.builtin);
    if (neu.length) schreibeEigene([...leseEigeneProfile(), ...neu]);
  }
  return (db: DB) => {
    Object.assign(db.theme, b.theme);
    if (b.mode) db.theme.mode = b.mode;
    if (b.settings) Object.assign(db.settings, b.settings);
  };
}
