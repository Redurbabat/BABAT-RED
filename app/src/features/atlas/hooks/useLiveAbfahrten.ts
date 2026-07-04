import { useEffect, useState } from "react";
import type { AtlasAbfahrt } from "../types/atlasTypes";
import { liveAbfahrten } from "../services/TransportApi";

export type LiveStatus = "aus" | "laedt" | "live" | "fallback";

/* Versucht die echte Abfahrtstafel (transport.opendata.ch); bei Fehlern
 * oder ausgeschaltetem Live-Modus liefert der Aufrufer die Mockdaten.
 * Auto-Refresh alle 60 s im Live-Modus. */
export function useLiveAbfahrten(stationName: string, aktiv: boolean, limit = 10): {
  daten: AtlasAbfahrt[] | null;
  status: LiveStatus;
} {
  const [daten, setDaten] = useState<AtlasAbfahrt[] | null>(null);
  const [status, setStatus] = useState<LiveStatus>(aktiv ? "laedt" : "aus");

  useEffect(() => {
    if (!aktiv) {
      setDaten(null);
      setStatus("aus");
      return;
    }
    let beendet = false;
    setStatus("laedt");
    const laden = async () => {
      try {
        const live = await liveAbfahrten(stationName, limit);
        if (beendet) return;
        setDaten(live);
        setStatus("live");
      } catch {
        if (beendet) return;
        setDaten(null);
        setStatus("fallback");
      }
    };
    laden();
    const timer = setInterval(laden, 60_000);
    return () => {
      beendet = true;
      clearInterval(timer);
    };
  }, [stationName, aktiv, limit]);

  return { daten, status };
}
