import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { TRAININGSPLAENE, type Trainingsplan } from "../data/trainingsplaene";
import { gymInPlace, leseGym, leseGymLogs } from "./GymService";

/* 🔁 RED Gym — datumsfreie Trainings-Rotation (Welle G4).
 *
 * Kernidee: Die Position rückt NUR vor, wenn eine Einheit abgeschlossen wird
 * (rotationVor beim Abschluss, nicht beim Start) — nie durch Zeitablauf.
 * Drei Tage Pause ⇒ danach steht exakt dieselbe Einheit an. Kein Nachholen,
 * kein Verfallen, kein „du hast Push A verpasst". */

/** Standard-Reihe: jede Muskelgruppe 2× pro Durchgang, Legs doppelt. */
export const STANDARD_ROTATION = ["red-pull-a", "red-push-a", "red-legs", "red-pull-b", "red-push-b", "red-legs"] as const;

export const WOCHEN_ZIEL_DEFAULT = 5;

function planZu(id: string): Trainingsplan | undefined {
  return TRAININGSPLAENE.find((plan) => plan.id === id);
}

/** Geheilte Rotation (Kopie): gültige Reihenfolge + Position im Bereich. */
function leseRotation(db: DB): { reihenfolge: string[]; position: number } {
  const rot = leseGym(db).rotation;
  const reihenfolge = Array.isArray(rot?.reihenfolge) && rot.reihenfolge.length > 0 && rot.reihenfolge.every((id) => planZu(id))
    ? rot.reihenfolge
    : [...STANDARD_ROTATION];
  const roh = typeof rot?.position === "number" && Number.isFinite(rot.position) ? Math.round(rot.position) : 0;
  const position = ((roh % reihenfolge.length) + reihenfolge.length) % reihenfolge.length;
  return { reihenfolge, position };
}

/** G4.1 — Der Plan, der JETZT an der Reihe ist. */
export function heutigesTraining(db: DB): Trainingsplan {
  const { reihenfolge, position } = leseRotation(db);
  return planZu(reihenfolge[position]) ?? TRAININGSPLAENE[0];
}

/** G4.2 — Was danach kommt (n=1: die nächste Einheit, für „morgen kommt …"). */
export function naechstesTraining(db: DB, n = 1): Trainingsplan {
  const { reihenfolge, position } = leseRotation(db);
  return planZu(reihenfolge[(position + Math.max(0, Math.round(n))) % reihenfolge.length]) ?? TRAININGSPLAENE[0];
}

/** G4.3 — Mutator: Position += 1 (modulo). Beim ABSCHLUSS einer Einheit aufrufen. */
export function rotationVor() {
  return (db: DB) => {
    const gym = gymInPlace(db);
    const { reihenfolge, position } = leseRotation(db);
    gym.rotation = { reihenfolge, position: (position + 1) % reihenfolge.length };
  };
}

/** Trainingstage (eindeutige Log-Daten), neueste zuerst. */
function trainingsTage(db: DB): string[] {
  return [...new Set(leseGymLogs(db).map((log) => log.datum))].sort((a, b) => b.localeCompare(a));
}

function tagVor(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
}

/** G4.4 — true, wenn an den letzten 3 Kalendertagen (heute, gestern, vorgestern)
 * jeweils geloggt wurde. Reiner Hinweis, keine Sperre. */
export function ruhetagEmpfohlen(db: DB): boolean {
  const tage = new Set(trainingsTage(db));
  return [0, 1, 2].every((n) => tage.has(tagVor(n)));
}

/** G4.5 — Kalendertage seit dem letzten geloggten Training; null = noch nie. */
export function tageSeitLetztemTraining(db: DB): number | null {
  const letzter = trainingsTage(db)[0];
  if (!letzter) return null;
  const heute = new Date(`${iso(new Date())}T12:00:00`);
  const dann = new Date(`${letzter}T12:00:00`);
  return Math.max(0, Math.round((heute.getTime() - dann.getTime()) / 86_400_000));
}

/** Wochenziel (Einheiten pro Woche), Default 5 statt der alten festen 3. */
export function wochenZiel(db: DB): number {
  const wert = leseGym(db).wochenZiel;
  return typeof wert === "number" && Number.isFinite(wert) && wert >= 1 ? Math.round(wert) : WOCHEN_ZIEL_DEFAULT;
}
