import type { DB, RedOs } from "./schema";
import { createDefaultRedOs } from "./schema";

/* ============================================================
 * 🧩 redOs-Zustands-Helfer — EXTRAHIERT aus WissenService (Perf-Welle).
 *
 * ros()/leseRedOs() sind winzige, überall gebrauchte Primitive; sie lagen
 * im großen WissenService, wodurch JEDER Nutzer (z. B. die eager geladene
 * PaletteService) den kompletten Notizen-Service in den Boot-Pfad zog.
 * WissenService re-exportiert beide — die ~120 bestehenden Importe bleiben
 * unverändert gültig (EINE Quelle, keine Duplikate).
 * ============================================================ */

/** Fehlende Felder IN-PLACE auffüllen — alte Backups können ein Teil-redOs
 * enthalten. Wichtig: Objekt-Identität bleibt erhalten (Mutatoren!). */
export function vervollstaendigeInPlace(r: Partial<RedOs>): RedOs {
  const d = createDefaultRedOs();
  for (const k of Object.keys(d) as (keyof RedOs)[]) {
    if (r[k] === undefined) (r as Record<string, unknown>)[k] = d[k];
  }
  const m = r.memory as Partial<RedOs["memory"]>;
  if (m.kurzzeit === undefined) m.kurzzeit = [];
  if (m.mittelfristig === undefined) m.mittelfristig = [];
  if (m.langzeit === undefined) m.langzeit = [];
  return r as RedOs;
}

/** RedOs-Zustand lesen, ohne die DB zu verändern (für Komponenten). */
export function leseRedOs(db: DB): RedOs {
  if (!db.redOs) return createDefaultRedOs();
  return vervollstaendigeInPlace({ ...db.redOs, memory: { ...db.redOs.memory } });
}

/** RedOs-Zustand in einem Mutator sicherstellen (selbstheilend, in-place). */
export function ros(db: DB): RedOs {
  if (!db.redOs) db.redOs = createDefaultRedOs();
  return vervollstaendigeInPlace(db.redOs);
}
