import { logEreignis } from "./systemEreignisse";
const LIEF = "redOs.sitzung.lief";
const HINWEIS = "redOs.sitzung.unerwartet";
let stoppen: (() => void) | undefined;

/** A heuristic, not proof of a crash or of successful persistence.
 * Session-scoped (no cross-tab false alarm). Only a reload of an unclean
 * visible session counts; normal navigation/new tabs and background kills do not. */
export function starteCrashWacht(): () => void {
  if (stoppen) return () => {};
  const markiere = (wert: string) => { try { sessionStorage.setItem(LIEF, wert); } catch { /* optional */ } };
  try {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload" && sessionStorage.getItem(LIEF) === "aktiv") {
      sessionStorage.setItem(HINWEIS, new Date().toISOString());
      logEreignis("Möglicherweise unerwartetes Sitzungsende");
    }
  } catch { /* unavailable browser timing/storage is not a crash */ }
  const sauber = () => markiere("sauber");
  const aktiv = () => markiere(document.hidden ? "sauber" : "aktiv");
  window.addEventListener("pagehide", sauber);
  window.addEventListener("pageshow", aktiv);
  document.addEventListener("visibilitychange", aktiv);
  aktiv();
  stoppen = () => {
    sauber();
    window.removeEventListener("pagehide", sauber);
    window.removeEventListener("pageshow", aktiv);
    document.removeEventListener("visibilitychange", aktiv);
    stoppen = undefined;
  };
  return stoppen;
}
export function warAbsturz(): string | null {
  try { const zeit = sessionStorage.getItem(HINWEIS); return zeit && Number.isFinite(Date.parse(zeit)) ? zeit : null; } catch { return null; }
}
export function quittiereAbsturz(): void {
  try { sessionStorage.removeItem(HINWEIS); } catch { /* optional */ }
}
