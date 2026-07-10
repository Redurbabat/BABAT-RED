import { useEffect, useState } from "react";

/* 500er #454: EIN Debounce-Hook für Such-Inputs — der Input bleibt sofort
 * reaktiv (eigener State), nur die teure Filterung läuft mit dem
 * verzögerten Wert. Keine Dependency, ~150 ms Standard. */
export function useDebounce<T>(wert: T, ms = 150): T {
  const [verzoegert, setVerzoegert] = useState(wert);
  useEffect(() => {
    const t = window.setTimeout(() => setVerzoegert(wert), ms);
    return () => window.clearTimeout(t);
  }, [wert, ms]);
  return verzoegert;
}
