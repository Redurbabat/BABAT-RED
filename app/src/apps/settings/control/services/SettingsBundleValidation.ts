import { DEFAULT_LOOK, DESIGN_MODES, ANIM_LEVELS, THREE_LEVELS, ECKEN_STILE, NAV_STILE, type RedLook } from "../../../../settings/redLook";
import type { Theme } from "../../../../database/schema";
import type { ProfilSettings, SettingsBundle, SettingsProfil } from "./SettingsProfilService";

function objekt(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Ungültige Einstellungen-Struktur.");
  return value as Record<string, unknown>;
}
function text(value: unknown, max = 100): string {
  if (typeof value !== "string" || value.length > max) throw new Error("Ungültiger Text im Einstellungen-Paket.");
  return value;
}
function auswahl<T extends string>(value: unknown, werte: readonly T[]): T {
  if (typeof value !== "string" || !werte.includes(value as T)) throw new Error("Unbekannter Einstellungswert.");
  return value as T;
}
function modus(value: unknown) { return auswahl(value, ["hell", "dunkel", "auto"]); }
function farbe(value: unknown) {
  const wert = text(value);
  if (!/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\([\d\s.,%/+\-]+\)|black|white|transparent)$/i.test(wert)) throw new Error("Ungültige Theme-Farbe.");
  return wert;
}
function theme(value: unknown): Theme {
  const o = objekt(value);
  return { grad1: farbe(o.grad1), grad2: farbe(o.grad2), grad3: farbe(o.grad3), grad4: farbe(o.grad4), accent: farbe(o.accent), bg: farbe(o.bg), mode: modus(o.mode) };
}
function look(value: unknown, vollstaendig = true): RedLook {
  const o = objekt(value);
  const result: RedLook = vollstaendig ? { ...DEFAULT_LOOK, effekte: { ...DEFAULT_LOOK.effekte } } : {} as RedLook;
  if (o.mode !== undefined) result.mode = auswahl(o.mode, DESIGN_MODES.map(v => v.id));
  if (o.anim !== undefined) result.anim = auswahl(o.anim, ANIM_LEVELS.map(v => v.id));
  if (o.three !== undefined) result.three = auswahl(o.three, THREE_LEVELS.map(v => v.id));
  if (o.ecken !== undefined) result.ecken = auswahl(o.ecken, ECKEN_STILE.map(v => v.id));
  if (o.nav !== undefined) result.nav = auswahl(o.nav, NAV_STILE.map(v => v.id));
  for (const key of ["startInWelt", "glasReduziert"] as const) {
    if (o[key] !== undefined) {
      if (typeof o[key] !== "boolean") throw new Error("Ungültiger Look-Schalter.");
      result[key] = o[key];
    }
  }
  if (o.akzent !== undefined) result.akzent = farbe(o.akzent);
  if (o.schrift !== undefined) {
    if (![90, 100, 110].includes(o.schrift as number)) throw new Error("Ungültige Schriftgröße.");
    result.schrift = o.schrift as 90 | 100 | 110;
  }
  if (o.effekte !== undefined) {
    const effekte = objekt(o.effekte);
    result.effekte ??= {} as RedLook["effekte"];
    for (const key of Object.keys(DEFAULT_LOOK.effekte) as (keyof RedLook["effekte"])[]) {
      if (effekte[key] === undefined) continue;
      if (typeof effekte[key] !== "boolean") throw new Error("Ungültiger Effekt-Schalter.");
      result.effekte[key] = effekte[key];
    }
  }
  return result;
}
function settings(value: unknown): ProfilSettings {
  const o = value === undefined ? {} : objekt(value);
  const result: ProfilSettings = {};
  if (o.fontSize !== undefined) result.fontSize = auswahl(o.fontSize, ["klein", "mittel", "gross"]);
  if (o.lang !== undefined) result.lang = text(o.lang, 30);
  for (const key of ["feiertage", "baselFerien"] as const) {
    if (o[key] === undefined) continue;
    if (typeof o[key] !== "boolean") throw new Error("Ungültiger Einstellungen-Schalter.");
    result[key] = o[key];
  }
  if (o.autoLockMin !== undefined) {
    if (typeof o.autoLockMin !== "number" || !Number.isFinite(o.autoLockMin) || o.autoLockMin < 0 || o.autoLockMin > 10080) throw new Error("Ungültige Sperrzeit.");
    result.autoLockMin = o.autoLockMin;
  }
  // Deliberate allowlist: no sync credentials, permissions, private data, or
  // prototype keys may hitchhike in a theme/profile import.
  return result;
}
function profil(value: unknown): SettingsProfil {
  const o = objekt(value);
  const p: SettingsProfil = { id: text(o.id), name: text(o.name), ico: text(o.ico, 30) };
  if (!p.id.trim()) throw new Error("Profil-ID fehlt.");
  if (o.theme !== undefined) {
    const oTheme = objekt(o.theme);
    p.theme = {};
    for (const key of ["grad1", "grad2", "grad3", "grad4", "accent", "bg"] as const) {
      if (oTheme[key] !== undefined) p.theme[key] = farbe(oTheme[key]);
    }
    if (oTheme.mode !== undefined) p.theme.mode = modus(oTheme.mode);
  }
  if (o.themeKey !== undefined) p.themeKey = text(o.themeKey);
  if (o.mode !== undefined) p.mode = modus(o.mode);
  if (o.look !== undefined) p.look = look(o.look, false);
  if (o.settings !== undefined) p.settings = settings(o.settings);
  return p;
}

/** Pure preview/parser shared by confirmation and import. No storage writes. */
export function parseBundle(textInhalt: string): SettingsBundle {
  if (textInhalt.length > 1_000_000) throw new Error("Einstellungen-Paket ist zu groß.");
  const b = objekt(JSON.parse(textInhalt));
  if (b.typ !== "red-settings" || b.version !== 1) throw new Error("Kein unterstütztes RED-Einstellungen-Paket (Version 1).");
  if (b.profile !== undefined && (!Array.isArray(b.profile) || b.profile.length > 100)) throw new Error("Ungültige Profilliste.");
  const profile = (b.profile as unknown[] | undefined) ?? [];
  const geprueftesTheme = theme(b.theme);
  return { typ: "red-settings", version: 1, exportiert: text(b.exportiert ?? ""), theme: geprueftesTheme,
    mode: b.mode === undefined ? geprueftesTheme.mode : modus(b.mode), look: look(b.look), settings: settings(b.settings),
    profile: profile.filter(p => !objekt(p).builtin).map(profil) };
}
