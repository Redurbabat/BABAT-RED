/* ============================================================
 * ✅ To-Do-Ansicht — reine Sortier-/Filter-/Gruppier-Helfer für die
 * Notion-artige To-Do-Tabelle. Ohne Speicher, ohne DOM → voll testbar.
 * Arbeitet auf TodoEintrag (id/text/done/prio) — bewusst getrennt von
 * AufgabenAnsicht.ts (das auf Hausaufgaben/Prüfungen mit Datum/Fach zielt).
 * ============================================================ */
import type { TodoEintrag } from "../../../../database/schema";

export type TodoStatus = "offen" | "erledigt";
export type TodoPrio = "hoch" | "mittel" | "niedrig";
export type TodoFeld = "text" | "prio" | "status";

/** Abgeleiteter Status aus dem done-Flag (keine zweite Wahrheit). */
export function todoStatus(t: TodoEintrag): TodoStatus {
  return t.done ? "erledigt" : "offen";
}

/** Rang für die Prio-Sortierung (hoch zuerst). Auch von der UI genutzt. */
export const PRIO_RANG: Record<TodoPrio, number> = { hoch: 0, mittel: 1, niedrig: 2 };
const STATUS_RANG: Record<TodoStatus, number> = { offen: 0, erledigt: 1 };

/** Sortiert eine Kopie der Liste; mutiert das Original nicht. */
export function sortiereTodos(list: TodoEintrag[], feld: TodoFeld, richtung: "auf" | "ab"): TodoEintrag[] {
  const faktor = richtung === "auf" ? 1 : -1;
  return [...list].sort((a, b) => {
    let v = 0;
    if (feld === "text") v = a.text.localeCompare(b.text);
    else if (feld === "prio") v = PRIO_RANG[a.prio] - PRIO_RANG[b.prio];
    else v = STATUS_RANG[todoStatus(a)] - STATUS_RANG[todoStatus(b)];
    return v * faktor;
  });
}

export interface TodoFilter {
  prio?: TodoPrio;
  status?: TodoStatus;
  suche?: string;
}

/** Filtert nach Priorität, Status und Suchtext (case-insensitiv im Text). */
export function filtereTodos(list: TodoEintrag[], f: TodoFilter): TodoEintrag[] {
  const suche = (f.suche || "").trim().toLowerCase();
  return list.filter((t) => {
    if (f.prio && t.prio !== f.prio) return false;
    if (f.status && todoStatus(t) !== f.status) return false;
    if (suche && !t.text.toLowerCase().includes(suche)) return false;
    return true;
  });
}

/** Gruppiert nach Priorität in fester Reihenfolge (hoch → niedrig); leere Gruppen entfallen. */
export function gruppiereTodosNachPrio(list: TodoEintrag[]): { prio: TodoPrio; eintraege: TodoEintrag[] }[] {
  const reihenfolge: TodoPrio[] = ["hoch", "mittel", "niedrig"];
  return reihenfolge
    .map((prio) => ({ prio, eintraege: list.filter((t) => t.prio === prio) }))
    .filter((g) => g.eintraege.length > 0);
}

export interface TodoKennzahlen {
  gesamt: number;
  offen: number;
  erledigt: number;
  hoch: number;
  mittel: number;
  niedrig: number;
  quote: number;
}

/** Kennzahlen für die Kopfzeile inkl. Erledigt-Quote (%, gerundet). */
export function todoKennzahlen(list: TodoEintrag[]): TodoKennzahlen {
  let offen = 0, erledigt = 0, hoch = 0, mittel = 0, niedrig = 0;
  for (const t of list) {
    if (t.done) erledigt++; else offen++;
    if (t.prio === "hoch") hoch++;
    else if (t.prio === "mittel") mittel++;
    else niedrig++;
  }
  const gesamt = list.length;
  return { gesamt, offen, erledigt, hoch, mittel, niedrig, quote: gesamt ? Math.round((erledigt / gesamt) * 100) : 0 };
}
