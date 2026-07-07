import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { leseRedOs, offeneAufgaben } from "../../../brain/wissen/services/WissenService";
import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * ✅ RED Fokus — Aufgaben-Zentrale: bündelt To-Dos, Notiz-Aufgaben,
 * Hausaufgaben und fällige Ziele an EINEM Ort. Rein abgeleitet (außer
 * To-Do-Toggle/-Anlegen). Nichts wird gelöscht.
 * ============================================================ */

export type FokusQuelle = "todo" | "notiz" | "hausaufgabe" | "ziel";

export interface FokusPunkt {
  id: string;
  quelle: FokusQuelle;
  text: string;
  detail?: string;
  faellig?: string;
  ueberfaellig?: boolean;
  prio: number; // kleiner = wichtiger
  tab: TabId;
  toggelbar?: boolean; // nur To-Dos direkt abhakbar
}

const PRIO_TODO: Record<string, number> = { hoch: 0, mittel: 3, niedrig: 6 };

export function sammleFokus(db: DB, heute = iso(new Date())): FokusPunkt[] {
  const out: FokusPunkt[] = [];

  // To-Dos (abhakbar)
  for (const t of db.todos || []) {
    if (t.done) continue;
    out.push({ id: `todo:${t.id}`, quelle: "todo", text: t.text, prio: PRIO_TODO[t.prio] ?? 3, tab: "home", toggelbar: true, detail: `Priorität: ${t.prio}` });
  }

  // Hausaufgaben (fällig)
  for (const h of db.hausaufgaben || []) {
    if (h.done) continue;
    const ueber = !!h.faellig && h.faellig < heute;
    out.push({ id: `ha:${h.id}`, quelle: "hausaufgabe", text: h.titel, faellig: h.faellig, ueberfaellig: ueber, prio: ueber ? 1 : 4, tab: "schule", detail: h.faellig ? `fällig ${h.faellig}` : undefined });
  }

  // Fällige/überfällige Ziele
  for (const z of db.ziele || []) {
    if (z.done || !z.frist) continue;
    const ueber = z.frist < heute;
    out.push({ id: `ziel:${z.id}`, quelle: "ziel", text: z.txt, faellig: z.frist, ueberfaellig: ueber, prio: ueber ? 2 : 5, tab: "ziele", detail: `Frist ${z.frist} · ${z.pct}%` });
  }

  // Offene Aufgaben aus Notizen (- [ ])
  for (const a of offeneAufgaben(leseRedOs(db).notizen || [])) {
    out.push({ id: `notiz:${a.notizId}:${a.text.slice(0, 20)}`, quelle: "notiz", text: a.text, detail: `aus 🧠 ${a.notizTitel}`, prio: 7, tab: "wissen" });
  }

  return out.sort((a, b) => a.prio - b.prio || (a.faellig || "9999").localeCompare(b.faellig || "9999"));
}

export function fokusStats(punkte: FokusPunkt[]): { gesamt: number; ueberfaellig: number } {
  return { gesamt: punkte.length, ueberfaellig: punkte.filter((p) => p.ueberfaellig).length };
}

/* ---- Mutatoren für To-Dos ---- */
export function toggleTodo(id: string) {
  return (db: DB) => {
    db.todos = (db.todos || []).map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  };
}

export function neuesTodo(text: string, prio: "hoch" | "mittel" | "niedrig" = "mittel") {
  return (db: DB) => {
    if (!text.trim()) return;
    db.todos = [{ id: uid(), text: text.trim(), done: false, prio }, ...(db.todos || [])];
  };
}
