import type { DB } from "../database/schema";

/* ============================================================
 * 🧩 Dashboard-Widget-Editor (RED OS Control Center, Stufe 3).
 * Der Nutzer bestimmt, WELCHE Widgets das Dashboard zeigt, in
 * welcher REIHENFOLGE und BREITE (halb/voll). Zustand liegt in
 * DB.redOs.dashboardWidgets (additiv, selbstheilend): unbekannte
 * IDs werden verworfen, neue Widgets automatisch ergänzt — ein
 * App-Update kann das Dashboard des Nutzers nie kaputt machen.
 * ============================================================ */

export type WidgetId = "heute" | "schnell" | "backup" | "stats" | "universum" | "aufgaben" | "termine" | "ceo" | "spaces" | "wetter" | "gewohnheiten" | "ziele" | "recall" | "arena" | "lifescore" | "wortdestages" | "finanzen" | "path" | "countdown" | "zitat" | "zuletzt" | "entscheidungen" | "wasser" | "loop" | "atlasglobus";
export type WidgetGroesse = "halb" | "voll";
export type WidgetConfig = { id: WidgetId; an: boolean; groesse: WidgetGroesse };

export const WIDGET_META: Record<WidgetId, { label: string; ico: string }> = {
  heute: { label: "Heute wichtig", ico: "👉" },
  schnell: { label: "Schnellerfassung", ico: "⚡" },
  backup: { label: "Backup", ico: "💾" },
  stats: { label: "Status-Kacheln", ico: "📊" },
  universum: { label: "Mini-Universum", ico: "🌌" },
  aufgaben: { label: "Aktuelle Aufgaben", ico: "✅" },
  termine: { label: "Nächste Tage", ico: "📅" },
  ceo: { label: "CEO-Empfehlungen", ico: "🤖" },
  spaces: { label: "Deine Bereiche", ico: "🚀" },
  wetter: { label: "Wetter Basel", ico: "🌦" },
  gewohnheiten: { label: "Gewohnheiten heute", ico: "✅" },
  ziele: { label: "Ziele", ico: "🎯" },
  recall: { label: "Recall fällig", ico: "🧠" },
  arena: { label: "Arena-Highscore", ico: "🎮" },
  lifescore: { label: "LifeScore", ico: "🏅" },
  wortdestages: { label: "Wort des Tages", ico: "🗣" },
  finanzen: { label: "Finanzen", ico: "💰" },
  path: { label: "Nächste 3 Aktionen", ico: "🧭" },
  countdown: { label: "Countdown", ico: "⏳" },
  zitat: { label: "Tageszitat", ico: "💡" },
  zuletzt: { label: "Zuletzt besucht", ico: "🕘" },
  entscheidungen: { label: "Offene Entscheidungen", ico: "⚖️" },
  wasser: { label: "Wasser heute", ico: "💧" },
  loop: { label: "Loop OS", ico: "🔄" },
  atlasglobus: { label: "Mini-Globus (Atlas)", ico: "🌍" },
};

const STANDARD: WidgetConfig[] = [
  { id: "heute", an: true, groesse: "voll" },
  { id: "schnell", an: true, groesse: "halb" },
  { id: "backup", an: true, groesse: "halb" },
  { id: "stats", an: true, groesse: "voll" },
  { id: "universum", an: true, groesse: "voll" },
  { id: "aufgaben", an: true, groesse: "halb" },
  { id: "termine", an: true, groesse: "halb" },
  { id: "wetter", an: true, groesse: "halb" },
  { id: "gewohnheiten", an: true, groesse: "halb" },
  { id: "ziele", an: true, groesse: "halb" },
  { id: "recall", an: true, groesse: "halb" },
  { id: "lifescore", an: true, groesse: "halb" },
  { id: "wortdestages", an: true, groesse: "halb" },
  { id: "finanzen", an: true, groesse: "halb" },
  { id: "arena", an: false, groesse: "halb" },
  { id: "path", an: true, groesse: "halb" },
  { id: "countdown", an: true, groesse: "halb" },
  { id: "zitat", an: true, groesse: "halb" },
  { id: "zuletzt", an: false, groesse: "halb" },
  { id: "entscheidungen", an: false, groesse: "halb" },
  { id: "wasser", an: true, groesse: "halb" },
  { id: "loop", an: true, groesse: "halb" },
  { id: "atlasglobus", an: true, groesse: "halb" },
  { id: "ceo", an: true, groesse: "voll" },
  { id: "spaces", an: true, groesse: "voll" },
];

const GUELTIG = new Set<string>(STANDARD.map((w) => w.id));

/** Konfiguration lesen — heilt unbekannte/fehlende Einträge. */
export function leseWidgets(db: DB): WidgetConfig[] {
  const roh = db.redOs?.dashboardWidgets ?? [];
  const bekannt = roh.filter((w): w is WidgetConfig => GUELTIG.has(w.id));
  const vorhanden = new Set(bekannt.map((w) => w.id));
  const fehlend = STANDARD.filter((w) => !vorhanden.has(w.id));
  return [...bekannt.map((w) => ({
    id: w.id,
    an: w.an !== false,
    groesse: w.groesse === "halb" ? "halb" as const : "voll" as const,
  })), ...fehlend];
}

function schreibe(db: DB, widgets: WidgetConfig[]) {
  if (!db.redOs) return;
  db.redOs.dashboardWidgets = widgets;
}

/** Widget ein-/ausblenden. */
export function setzeWidgetAn(id: WidgetId, an: boolean) {
  return (db: DB) => {
    schreibe(db, leseWidgets(db).map((w) => (w.id === id ? { ...w, an } : w)));
  };
}

/** Breite umschalten (halb ↔ voll). */
export function setzeWidgetGroesse(id: WidgetId, groesse: WidgetGroesse) {
  return (db: DB) => {
    schreibe(db, leseWidgets(db).map((w) => (w.id === id ? { ...w, groesse } : w)));
  };
}

/** Widget in der Reihenfolge verschieben (delta −1 = hoch, +1 = runter). */
export function verschiebeWidget(id: WidgetId, delta: -1 | 1) {
  return (db: DB) => {
    const liste = leseWidgets(db);
    const i = liste.findIndex((w) => w.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= liste.length) return;
    [liste[i], liste[j]] = [liste[j], liste[i]];
    schreibe(db, liste);
  };
}

/** Widget per Drag&Drop VOR ein Ziel-Widget einsortieren (500er #3). */
export function ordneWidget(id: WidgetId, zielId: WidgetId) {
  return (db: DB) => {
    if (id === zielId) return;
    const liste = leseWidgets(db);
    const von = liste.findIndex((w) => w.id === id);
    if (von < 0) return;
    const [element] = liste.splice(von, 1);
    const ziel = liste.findIndex((w) => w.id === zielId);
    if (ziel < 0) return;
    liste.splice(ziel, 0, element);
    schreibe(db, liste);
  };
}

/** Alles auf Standard zurücksetzen. */
export function widgetsZuruecksetzen() {
  return (db: DB) => {
    schreibe(db, STANDARD.map((w) => ({ ...w })));
  };
}
