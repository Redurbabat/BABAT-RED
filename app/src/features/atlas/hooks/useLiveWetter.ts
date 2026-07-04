import { useEffect, useState } from "react";
import type { AtlasWetter } from "../types/atlasTypes";
import { liveWetter } from "../services/WetterApi";
import type { LiveStatus } from "./useLiveAbfahrten";

/* Echtes Wetter (open-meteo) mit Mock-Fallback beim Aufrufer.
 * WetterApi cached 30 min — der Hook darf also überall verwendet werden. */
export function useLiveWetter(aktiv: boolean): { daten: AtlasWetter[] | null; status: LiveStatus } {
  const [daten, setDaten] = useState<AtlasWetter[] | null>(null);
  const [status, setStatus] = useState<LiveStatus>(aktiv ? "laedt" : "aus");

  useEffect(() => {
    if (!aktiv) {
      setDaten(null);
      setStatus("aus");
      return;
    }
    let beendet = false;
    setStatus("laedt");
    liveWetter()
      .then((w) => {
        if (beendet) return;
        setDaten(w);
        setStatus("live");
      })
      .catch(() => {
        if (beendet) return;
        setDaten(null);
        setStatus("fallback");
      });
    return () => {
      beendet = true;
    };
  }, [aktiv]);

  return { daten, status };
}
