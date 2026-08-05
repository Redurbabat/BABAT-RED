import type { DB, LoopState, LoopRegeln } from "../../../../database/schema";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔄 RED Loop OS — der schlanke LESE-Pfad (Welle 7, Review-Fix).
 * Bewusst OHNE Engine-Importe: Dashboard-Widgets (Heute/LoopWidget)
 * lesen hierüber, ohne den ganzen Engine-Graphen (Ollama/Router/
 * Kalender/…) in den eager geladenen Dashboard-Chunk zu ziehen.
 * Selbstheilend auch beim Lesen: ein teilweises loop-Objekt (altes
 * Backup, Fremd-Write) darf die Widgets nie crashen.
 * ============================================================ */

export const REGELN_DEFAULT: LoopRegeln = { maxZyklen: 10, maxMinuten: 15, maxKostenUsd: 0.5, maxFehlerFolge: 3 };

export function leseLoop(db: DB): LoopState {
  const roh = leseRedOs(db).loop;
  return {
    aufgaben: Array.isArray(roh?.aufgaben) ? roh.aufgaben : [],
    trace: Array.isArray(roh?.trace) ? roh.trace : [],
    gate: Array.isArray(roh?.gate) ? roh.gate : [],
    regeln: roh?.regeln,
    wiederkehrend: Array.isArray(roh?.wiederkehrend) ? roh.wiederkehrend : undefined,
    notAus: roh?.notAus,
  };
}

export function leseRegeln(db: DB): LoopRegeln {
  return { ...REGELN_DEFAULT, ...(leseLoop(db).regeln || {}) };
}
