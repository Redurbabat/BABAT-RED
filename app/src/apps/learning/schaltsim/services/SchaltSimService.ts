import type { DB, SchaltSimEigene, SchaltSimState } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { elDB } from "../../elektriker/services/ElektrikerService";
import type { BauteilDef, DrahtDef } from "./SchaltSimEngine";
import { SCHALTUNGEN_BASIS } from "../data/schaltungenBasis";
import { SCHALTUNGEN_HAUS } from "../data/schaltungenHaus";
import { SCHALTUNGEN_GEWERBE } from "../data/schaltungenGewerbe";
import { SCHALTUNGEN_W14 } from "../data/schaltungenWelle14";
import type { SchaltungDef } from "../data/typen";

/* ============================================================
 * ⚡ RED Schalt-Sim — Service: Katalog, Fortschritt (redOs.schaltsim,
 * additiv + selbstheilend), XP fliesst ins bestehende Elektriker-Konto
 * (db.elektriker.xp/lernzeit/streak — NICHTS gedoppelt).
 * ============================================================ */

export const ALLE_SCHALTUNGEN: SchaltungDef[] = [
  ...SCHALTUNGEN_BASIS,
  ...SCHALTUNGEN_HAUS,
  ...SCHALTUNGEN_GEWERBE,
  ...SCHALTUNGEN_W14,
];

export function findeSchaltung(id: string): SchaltungDef | undefined {
  return ALLE_SCHALTUNGEN.find((s) => s.id === id);
}

function leer(): SchaltSimState {
  return { eigene: [], erkundet: {}, fehlerGeloest: [] };
}

/** Lesen (Render): leseRedOs liefert eine KOPIE — nie darauf schreiben. */
export function leseSchaltSim(db: DB): SchaltSimState {
  const r = leseRedOs(db);
  const s = r.schaltsim;
  if (!s) return leer();
  return {
    eigene: Array.isArray(s.eigene) ? s.eigene : [],
    erkundet: s.erkundet && typeof s.erkundet === "object" ? s.erkundet : {},
    fehlerGeloest: Array.isArray(s.fehlerGeloest) ? s.fehlerGeloest : [],
    zeichenBest: s.zeichenBest,
    farbenBest: s.farbenBest,
    runnerBest: s.runnerBest,
    bossBest: s.bossBest,
    blitzBest: s.blitzBest, // Fix (Lernwerk): wurde geschrieben, aber nie zurückgelesen
  };
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function simInPlace(db: DB): SchaltSimState {
  const r = ros(db);
  if (!r.schaltsim || typeof r.schaltsim !== "object") r.schaltsim = leer();
  const s = r.schaltsim;
  if (!Array.isArray(s.eigene)) s.eigene = [];
  if (!s.erkundet || typeof s.erkundet !== "object") s.erkundet = {};
  if (!Array.isArray(s.fehlerGeloest)) s.fehlerGeloest = [];
  return s;
}

/** XP ins bestehende Elektriker-Konto (RED-System) — eine Quelle. */
export function elektroXp(punkte: number, minuten = 0) {
  return (db: DB) => {
    const d = elDB(db);
    d.xp = (d.xp || 0) + Math.max(0, Math.round(punkte));
    if (minuten > 0) d.lernzeit = (d.lernzeit || 0) + minuten;
  };
}

/** Schaltung erfolgreich erkundet (Lampe zum Leuchten gebracht o. Ä.). */
export function markiereErkundet(schaltungId: string) {
  return (db: DB) => {
    const s = simInPlace(db);
    if (s.erkundet[schaltungId]) return;
    s.erkundet[schaltungId] = iso(new Date());
    const d = elDB(db);
    d.xp = (d.xp || 0) + 15;
    d.lernzeit = (d.lernzeit || 0) + 5;
    d.schaltungen = (d.schaltungen || 0) + 1;
  };
}

/** Fehlersuche-Aufgabe gelöst. */
export function markiereFehlerGeloest(aufgabeId: string) {
  return (db: DB) => {
    const s = simInPlace(db);
    if (s.fehlerGeloest.includes(aufgabeId)) return;
    s.fehlerGeloest.push(aufgabeId);
    const d = elDB(db);
    d.xp = (d.xp || 0) + 25;
    d.lernzeit = (d.lernzeit || 0) + 5;
  };
}

/** Quiz-/Spiel-Bestwerte (nur verbessern, nie verschlechtern). */
export function merkeBestwert(feld: "zeichenBest" | "farbenBest" | "runnerBest" | "bossBest" | "blitzBest", wert: number) {
  return (db: DB) => {
    const s = simInPlace(db);
    if ((s[feld] ?? 0) >= wert) return;
    s[feld] = wert;
  };
}

/** Eigene Editor-Schaltung speichern (Cap 30 — localStorage schonen). */
export function speichereEigene(name: string, bauteile: BauteilDef[], draehte: DrahtDef[]) {
  return (db: DB) => {
    const s = simInPlace(db);
    const eintrag: SchaltSimEigene = {
      id: uid(),
      name: name.trim() || "Meine Schaltung",
      datum: iso(new Date()),
      bauteile: bauteile as unknown as Record<string, unknown>[],
      draehte: draehte as unknown as Record<string, unknown>[],
    };
    s.eigene = [eintrag, ...s.eigene].slice(0, 30);
    const d = elDB(db);
    d.xp = (d.xp || 0) + 10;
  };
}

export function loescheEigene(id: string) {
  return (db: DB) => {
    const s = simInPlace(db);
    s.eigene = s.eigene.filter((e) => e.id !== id);
  };
}

/** Eigene Schaltung zurück in Engine-Typen heben. */
export function eigeneAlsDef(e: SchaltSimEigene): { bauteile: BauteilDef[]; draehte: DrahtDef[] } {
  return {
    bauteile: (e.bauteile || []) as unknown as BauteilDef[],
    draehte: (e.draehte || []) as unknown as DrahtDef[],
  };
}

export interface SchaltSimFortschritt {
  erkundet: number;
  gesamt: number;
  fehlerGeloest: number;
  eigene: number;
}

export function fortschritt(db: DB): SchaltSimFortschritt {
  const s = leseSchaltSim(db);
  return {
    erkundet: Object.keys(s.erkundet).length,
    gesamt: ALLE_SCHALTUNGEN.length,
    fehlerGeloest: s.fehlerGeloest.length,
    eigene: s.eigene.length,
  };
}
