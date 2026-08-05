import type { DB, ToolCallState, ToolCallVerlaufEintrag } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";

/* ============================================================
 * 🎛 RED Tool-Calling — Schalter & Verlauf (der „hinter einem Schalter").
 *
 * Function-Calling ist STANDARD AUS. Erst wenn der Nutzer es hier einschaltet,
 * schickt die Chat-Schicht überhaupt Werkzeuge an das Modell. Selbstheilend
 * (Muster xState): fehlender/teilweiser State wird beim Zugriff ergänzt, ohne
 * die Objekt-Identität zu verlieren. Alles unter redOs → Datenpaket-tabu.
 * ============================================================ */

const VERLAUF_CAP = 40;

/** In-place-State (für Mutatoren). Legt redOs.toolcall selbstheilend an. */
export function toolcallState(db: DB): ToolCallState {
  const r = ros(db);
  if (!r.toolcall) r.toolcall = { aktiv: false, verlauf: [] };
  const t = r.toolcall;
  if (typeof t.aktiv !== "boolean") t.aktiv = false;
  if (!Array.isArray(t.verlauf)) t.verlauf = [];
  return t;
}

/** Lese-Kopie (nur lesen — nie schreiben). */
export function leseToolcall(db: DB): ToolCallState {
  return leseRedOs(db).toolcall ?? { aktiv: false, verlauf: [] };
}

export function istToolcallAktiv(db: DB): boolean {
  return leseToolcall(db).aktiv === true;
}

export function setzeToolcallAktiv(an: boolean) {
  return (db: DB) => { toolcallState(db).aktiv = an; };
}

/** Verbucht eine ausgeführte (oder blockierte) Tool-Aktion im Verlauf. */
export function verbucheToolVerlauf(db: DB, toolId: string, label: string, ok: boolean, grund: string): void {
  const t = toolcallState(db);
  const eintrag: ToolCallVerlaufEintrag = { id: uid(), zeit: new Date().toISOString(), toolId, label, ok, grund };
  t.verlauf = [eintrag, ...(t.verlauf ?? [])].slice(0, VERLAUF_CAP);
}
