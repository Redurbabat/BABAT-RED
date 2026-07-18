import { useEffect, useState } from "react";
import { punktWetter, type PunktWetter } from "../services/WetterApi";
import type { LiveStatus } from "./useLiveAbfahrten";

/* Aktuelles Wetter für eine Hauptstadt-Koordinate (AT-098).
 * Nur aktiv, wenn 📡 Live-Daten an sind UND Koordinaten vorliegen. */
export function useHauptstadtWetter(lat: number | null, lon: number | null, aktiv: boolean): { daten: PunktWetter | null; status: LiveStatus } {
  const [daten, setDaten] = useState<PunktWetter | null>(null);
  const [status, setStatus] = useState<LiveStatus>("aus");

  useEffect(() => {
    if (!aktiv || lat == null || lon == null) {
      setDaten(null);
      setStatus("aus");
      return;
    }
    let beendet = false;
    setStatus("laedt");
    punktWetter(lat, lon)
      .then((w) => { if (!beendet) { setDaten(w); setStatus("live"); } })
      .catch(() => { if (!beendet) { setDaten(null); setStatus("fallback"); } });
    return () => { beendet = true; };
  }, [lat, lon, aktiv]);

  return { daten, status };
}
