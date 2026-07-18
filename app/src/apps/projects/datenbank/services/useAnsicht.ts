import { useCallback, useState } from "react";
import type { DbAnsichtState } from "./dbTypes";

/* ============================================================
 * 🗃 useAnsicht — persistierter Ansichts-Zustand je Sammlung.
 * Hebt das reifste vorhandene Muster (Ziele: localStorage + Umschalter)
 * zu EINER wiederverwendbaren Quelle: gewählte Ansicht, Suche, Filter,
 * Sortierung, Gruppierung, Board-/Kalender-Achse überleben Reload/Tab-Wechsel.
 * ============================================================ */

const PREFIX = "redOs.dbview.";

export function standardState(patch?: Partial<DbAnsichtState>): DbAnsichtState {
  return {
    typ: "tabelle",
    suche: "",
    filter: [],
    sort: null,
    gruppe: "",
    boardSpalte: "",
    datumSpalte: "",
    ...patch,
  };
}

export function useAnsicht(
  key: string,
  initial?: Partial<DbAnsichtState>,
): [DbAnsichtState, (patch: Partial<DbAnsichtState>) => void, () => void] {
  const speicherKey = PREFIX + key;
  const [state, setState] = useState<DbAnsichtState>(() => {
    const base = standardState(initial);
    try {
      const raw = localStorage.getItem(speicherKey);
      if (raw) return { ...base, ...(JSON.parse(raw) as Partial<DbAnsichtState>) };
    } catch {
      /* localStorage nicht verfügbar / defekt — Default nutzen */
    }
    return base;
  });

  const setzen = useCallback(
    (patch: Partial<DbAnsichtState>) => {
      setState((s) => {
        const next = { ...s, ...patch };
        try {
          localStorage.setItem(speicherKey, JSON.stringify(next));
        } catch {
          /* ignorieren */
        }
        return next;
      });
    },
    [speicherKey],
  );

  /** Nur Filter/Suche/Sortierung/Gruppierung leeren — Ansichtstyp bleibt. */
  const zuruecksetzen = useCallback(
    () => setzen({ suche: "", filter: [], sort: null, gruppe: "" }),
    [setzen],
  );

  return [state, setzen, zuruecksetzen];
}
