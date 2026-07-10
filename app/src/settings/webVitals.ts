import { onCLS, onINP, onLCP } from "web-vitals";

/* Scout S-009: echte Nutzer-Messwerte (Core Web Vitals) — rein LOKAL gesammelt
 * (localStorage, keine Telemetrie nach außen!) und im Leistungs-Monitor
 * angezeigt. Boot-Hook-Muster wie installiereFehlerFang. */

const KEY = "redOs.webVitals";

export interface VitalWert {
  wert: number;
  zeit: string; // ISO
}

export function leseWebVitals(): Record<string, VitalWert> {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

function merke(name: string) {
  return (m: { value: number }) => {
    try {
      const o = leseWebVitals();
      o[name] = { wert: Math.round(m.value * 1000) / 1000, zeit: new Date().toISOString() };
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch { /* Speicher voll → Messwerte sind verzichtbar */ }
  };
}

let gestartet = false;

/** Einmalig beim App-Boot aufrufen (idempotent). */
export function starteWebVitals() {
  if (gestartet || typeof window === "undefined") return;
  gestartet = true;
  onLCP(merke("LCP"));
  onINP(merke("INP"));
  onCLS(merke("CLS"));
}

/** Bewertung nach den offiziellen Web-Vitals-Schwellen. */
export function vitalAmpel(name: string, wert: number): "🟢" | "🟡" | "🔴" {
  const grenzen: Record<string, [number, number]> = {
    LCP: [2500, 4000], // ms
    INP: [200, 500],   // ms
    CLS: [0.1, 0.25],  // Score
  };
  const g = grenzen[name];
  if (!g) return "🟢";
  return wert <= g[0] ? "🟢" : wert <= g[1] ? "🟡" : "🔴";
}
