import type { DB, CreatorState, CustomTheme, CustomWidget } from "../../../database/schema";
import { uid } from "../../../database/store";
import { fmtDate } from "../../../utils/date";
import { computeHome } from "../../home/home/services/HomeService";
import { berechneLifeScore } from "../../home/lifescore/services/LifeScoreService";
import { ros } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🏗 RED Creator Studio — eigene Themes & Widgets, sicher.
 * Widgets werden NICHT aus Code gebaut, sondern aus einer festen Liste
 * von Datenquellen zusammengesteckt (kein beliebiger Code = kein Risiko).
 * Themes setzen nur CSS-Variablen (--wow-accent…). Alles lokal.
 * ============================================================ */

export interface WidgetQuelle { id: string; label: string; ico: string; accent: string; }

export const QUELLEN: WidgetQuelle[] = [
  { id: "lifescore", label: "Life Score", ico: "🏆", accent: "#37b24d" },
  { id: "todos", label: "Offene To-Dos", ico: "✅", accent: "#7dd3fc" },
  { id: "hausaufgaben", label: "Überfällige Hausaufgaben", ico: "📚", accent: "#fb7185" },
  { id: "streak", label: "Lern-Streak", ico: "🔥", accent: "#f59f00" },
  { id: "bilanz", label: "Monatsbilanz", ico: "💰", accent: "#34d399" },
  { id: "notizen", label: "Notizen im Brain", ico: "🧠", accent: "#a78bfa" },
  { id: "termin", label: "Nächster Termin", ico: "📅", accent: "#f0abfc" },
  { id: "gewohnheiten", label: "Gewohnheiten heute", ico: "🏅", accent: "#67e8f9" },
  { id: "ziele", label: "Aktive Ziele", ico: "🎯", accent: "#7dd3fc" },
];

export function widgetWert(db: DB, quelle: string): { value: string; detail: string } {
  const h = computeHome(db);
  switch (quelle) {
    case "lifescore": {
      const ls = berechneLifeScore(db);
      return { value: ls.score !== null ? `${ls.score}` : "—", detail: ls.score !== null ? `${ls.stufe.ico} ${ls.stufe.label}` : "Daten erfassen" };
    }
    case "todos": return { value: `${h.offeneTodos}`, detail: "offen" };
    case "hausaufgaben": {
      const ueber = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
      return { value: `${ueber}`, detail: ueber ? "überfällig!" : "nichts überfällig" };
    }
    case "streak": return { value: `${db.elektriker?.streak ?? 0}`, detail: "Tage in Folge" };
    case "bilanz": return { value: `${h.monat.bilanz >= 0 ? "+" : ""}${h.monat.bilanz.toFixed(0)}`, detail: "CHF diesen Monat" };
    case "notizen": return { value: `${(db.redOs?.notizen || []).filter((n) => !n.vorlage).length}`, detail: "Notizen" };
    case "termin": {
      const t = h.upcoming[0];
      return t ? { value: fmtDate(t.date), detail: t.title } : { value: "—", detail: "kein Termin" };
    }
    case "gewohnheiten": return { value: `${h.habitsDone}/${h.habitsTotal}`, detail: "heute erledigt" };
    case "ziele": return { value: `${(db.ziele || []).filter((z) => !z.done).length}`, detail: "aktiv" };
    default: return { value: "—", detail: "" };
  }
}

/* ===== Zustand ===== */
const LEER: CreatorState = { themes: [], widgets: [] };

export function leseCreator(db: DB): CreatorState {
  return { ...LEER, ...(db.redOs?.creator || {}) };
}
function creatorDB(db: DB): CreatorState {
  const r = ros(db);
  if (!r.creator) r.creator = { themes: [], widgets: [] };
  return r.creator;
}

/* ===== Themes ===== */
export function addTheme(name: string, accent: string, accent2: string, accent3: string) {
  return (db: DB) => {
    if (!name.trim()) return;
    const c = creatorDB(db);
    c.themes = [...c.themes, { id: uid(), name: name.trim(), accent, accent2, accent3 }];
  };
}
export function entferneTheme(id: string) {
  return (db: DB) => {
    const c = creatorDB(db);
    c.themes = c.themes.filter((t) => t.id !== id);
    if (c.aktivesTheme === id) c.aktivesTheme = undefined;
  };
}
export function setzeAktivesTheme(id: string | undefined) {
  return (db: DB) => { creatorDB(db).aktivesTheme = id; };
}

/** Wendet ein Theme (oder Standard) über CSS-Variablen auf die ganze App an. */
export function themeAnwenden(theme: CustomTheme | null) {
  if (typeof document === "undefined") return;
  const s = document.documentElement.style;
  if (!theme) {
    s.removeProperty("--wow-accent");
    s.removeProperty("--wow-accent-2");
    s.removeProperty("--wow-accent-3");
    return;
  }
  s.setProperty("--wow-accent", theme.accent);
  s.setProperty("--wow-accent-2", theme.accent2);
  s.setProperty("--wow-accent-3", theme.accent3);
}

/** Beim App-Start das gespeicherte aktive Theme anwenden. */
export function wendeAktivesThemeAn(db: DB) {
  const c = leseCreator(db);
  const t = c.themes.find((x) => x.id === c.aktivesTheme) || null;
  themeAnwenden(t);
}

/* ===== Widgets ===== */
export function addWidget(w: Omit<CustomWidget, "id">) {
  return (db: DB) => {
    if (!w.label.trim() || !w.quelle) return;
    const c = creatorDB(db);
    c.widgets = [...c.widgets, { ...w, id: uid(), label: w.label.trim() }];
  };
}
export function entferneWidget(id: string) {
  return (db: DB) => {
    const c = creatorDB(db);
    c.widgets = c.widgets.filter((w) => w.id !== id);
  };
}
