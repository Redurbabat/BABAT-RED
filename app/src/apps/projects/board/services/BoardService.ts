import type { DB, BoardKarte } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🗂 RED Projekte-Board (500er #337) — einfaches Kanban für private
 * Vorhaben (Muster Notiz-/Content-Kanban). Rein lokal, ohne KI.
 * Lesen über leseRedOs (Kopie), Schreiben über ros (in-place).
 * ============================================================ */

export const BOARD_SPALTEN = ["idee", "laufend", "wartet", "fertig"] as const;
export const SPALTE_LABEL: Record<BoardKarte["spalte"], string> = {
  idee: "💡 Idee", laufend: "🔨 Laufend", wartet: "⏳ Wartet", fertig: "✅ Fertig",
};

export function leseBoard(db: DB): BoardKarte[] {
  const r = leseRedOs(db);
  return Array.isArray(r.projektBoard) ? r.projektBoard : [];
}

function boardInPlace(db: DB): BoardKarte[] {
  const r = ros(db);
  if (!Array.isArray(r.projektBoard)) r.projektBoard = [];
  return r.projektBoard;
}

export function proSpalte(db: DB): Record<BoardKarte["spalte"], BoardKarte[]> {
  const out = { idee: [], laufend: [], wartet: [], fertig: [] } as Record<BoardKarte["spalte"], BoardKarte[]>;
  for (const k of leseBoard(db)) out[k.spalte]?.push(k);
  return out;
}

export function fuegeKarteHinzu(titel: string) {
  return (db: DB) => {
    boardInPlace(db).push({ id: uid(), titel: titel.trim(), spalte: "idee" });
  };
}

/** Karte eine Spalte vor/zurück schieben. */
export function schiebeKarte(id: string, delta: -1 | 1) {
  return (db: DB) => {
    const k = boardInPlace(db).find((x) => x.id === id);
    if (!k) return;
    const i = BOARD_SPALTEN.indexOf(k.spalte) + delta;
    if (i >= 0 && i < BOARD_SPALTEN.length) k.spalte = BOARD_SPALTEN[i];
  };
}

export function setzeKartenNotiz(id: string, notiz: string) {
  return (db: DB) => {
    const k = boardInPlace(db).find((x) => x.id === id);
    if (k) k.notiz = notiz.trim() || undefined;
  };
}

export function loescheKarte(id: string) {
  return (db: DB) => {
    const r = ros(db);
    r.projektBoard = (r.projektBoard || []).filter((x) => x.id !== id);
  };
}
