import type { DB, RedStudioConfig } from "../database/schema";
import type { SpaceDefinition, SpaceId, SpaceNavItem } from "./redOsSpaces";
import { SPACES } from "./redOsSpaces";

/* 🎛 RED Studio (Verbesserungsplan Teil 2b): EINE Quelle für die effektive
 * Navigation. SPACES bleibt die statische Wahrheit; hier werden die
 * Nutzer-Überschreibungen (redOs.studio) angewendet: Sichtbarkeit,
 * Reihenfolge, eigene Namen — für Bereiche UND deren Tabs.
 * Schutz: Dashboard + Settings sind nie ausblendbar (kein Aussperren). */

export const STUDIO_GESCHUETZT: SpaceId[] = ["dashboard", "settings"];

export function leseStudio(db: DB): RedStudioConfig {
  return db.redOs?.studio ?? {};
}

/** Effektive Bereichs-Liste: Labels überschrieben, unsichtbare gefiltert,
 * Reihenfolge angewendet. Liefert Kopien — SPACES bleibt unangetastet. */
export function sichtbareSpaces(db: DB): SpaceDefinition[] {
  const conf = leseStudio(db);
  const ordnung = conf.reihenfolge ?? [];
  return SPACES
    .filter((s) => STUDIO_GESCHUETZT.includes(s.id) || conf.spaces?.[s.id]?.sichtbar !== false)
    .map((s) => {
      const label = conf.spaces?.[s.id]?.label?.trim();
      return label ? { ...s, label, shortLabel: label } : s;
    })
    .sort((a, b) => {
      const ia = ordnung.indexOf(a.id);
      const ib = ordnung.indexOf(b.id);
      const pa = ia === -1 ? 100 + SPACES.findIndex((x) => x.id === a.id) : ia;
      const pb = ib === -1 ? 100 + SPACES.findIndex((x) => x.id === b.id) : ib;
      return pa - pb;
    });
}

/** Effektive Tab-Liste eines Bereichs (Sichtbarkeit + Labels).
 * Wächter: Wären ALLE Tabs ausgeblendet, gilt der Standard. */
export function studioNav(db: DB, space: SpaceDefinition): SpaceNavItem[] {
  const conf = leseStudio(db).tabs ?? {};
  const gefiltert = space.nav
    .filter((n) => conf[`${space.id}:${n.id}`]?.sichtbar !== false)
    .map((n) => {
      const label = conf[`${space.id}:${n.id}`]?.label?.trim();
      return label ? { ...n, label } : n;
    });
  return gefiltert.length > 0 ? gefiltert : space.nav;
}

/* ---------- Mutatoren (additiv, selbstheilend) ---------- */

function conf(db: DB): RedStudioConfig {
  if (!db.redOs) return {};   // Store heilt redOs beim Laden — hier nur Absicherung
  if (!db.redOs.studio) db.redOs.studio = {};
  const c = db.redOs.studio;
  if (!c.spaces) c.spaces = {};
  if (!c.tabs) c.tabs = {};
  return c;
}

export function setzeSpaceSichtbar(id: SpaceId, sichtbar: boolean) {
  return (db: DB) => {
    if (STUDIO_GESCHUETZT.includes(id)) return;
    const c = conf(db);
    c.spaces![id] = { ...c.spaces![id], sichtbar };
  };
}

export function setzeSpaceLabel(id: SpaceId, label: string) {
  return (db: DB) => {
    const c = conf(db);
    c.spaces![id] = { ...c.spaces![id], label };
  };
}

/** Bereich in der effektiven Reihenfolge um delta verschieben. */
export function verschiebeSpace(id: SpaceId, delta: -1 | 1) {
  return (d: DB) => {
    const aktuelle = sichtbareSpaces(d).map((s) => s.id);
    const idx = aktuelle.indexOf(id);
    const ziel = idx + delta;
    if (idx === -1 || ziel < 0 || ziel >= aktuelle.length) return;
    [aktuelle[idx], aktuelle[ziel]] = [aktuelle[ziel], aktuelle[idx]];
    conf(d).reihenfolge = aktuelle;
  };
}

export function setzeTabSichtbar(spaceId: SpaceId, itemId: string, sichtbar: boolean) {
  return (db: DB) => {
    const c = conf(db);
    c.tabs![`${spaceId}:${itemId}`] = { ...c.tabs![`${spaceId}:${itemId}`], sichtbar };
  };
}

export function setzeTabLabel(spaceId: SpaceId, itemId: string, label: string) {
  return (db: DB) => {
    const c = conf(db);
    c.tabs![`${spaceId}:${itemId}`] = { ...c.tabs![`${spaceId}:${itemId}`], label };
  };
}

export function studioReset() {
  return (db: DB) => { if (db.redOs) db.redOs.studio = {}; };
}
