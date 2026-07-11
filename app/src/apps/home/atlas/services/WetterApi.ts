import type { AtlasWetter } from "../types/atlasTypes";
import { ATLAS_WETTER_BASIS } from "../data/atlasData";
import { STADT_KOORD } from "../data/geoPunkte";

/* ============================================================
 * RED Atlas Phase 4 — echtes Wetter über open-meteo.com
 * (frei, ohne API-Key, CORS-offen; MeteoSwiss hat kein offenes
 * CORS-JSON — in docs/RED_ATLAS.md begründet).
 * Eine Sammelanfrage für alle Städte; 30 min In-Memory-Cache,
 * damit Karten-/Dashboard-Wechsel keine neuen Requests auslösen.
 * Gesendet werden NUR Koordinaten der fixen Städte-Liste.
 * ============================================================ */

const TIMEOUT_MS = 6000;
const CACHE_MS = 30 * 60 * 1000;

/* WMO-Wettercode → Anzeige (vereinfachte Gruppen). */
function zustandAus(code: number): { zustand: string; ico: string } {
  if (code === 0) return { zustand: "Sonnig", ico: "☀️" };
  if (code <= 2) return { zustand: "Teils sonnig", ico: "⛅" };
  if (code === 3) return { zustand: "Bewölkt", ico: "☁️" };
  if (code === 45 || code === 48) return { zustand: "Nebel", ico: "🌫️" };
  if (code <= 57) return { zustand: "Niesel", ico: "🌦️" };
  if (code <= 67) return { zustand: "Regen", ico: "🌧️" };
  if (code <= 77) return { zustand: "Schnee", ico: "🌨️" };
  if (code <= 82) return { zustand: "Regenschauer", ico: "🌧️" };
  if (code <= 86) return { zustand: "Schneeschauer", ico: "🌨️" };
  return { zustand: "Gewitter", ico: "⛈️" };
}

let cache: { zeit: number; daten: AtlasWetter[] } | null = null;

interface OpenMeteoOrt {
  current?: { temperature_2m?: number; weather_code?: number; wind_speed_10m?: number };
  daily?: { precipitation_probability_max?: number[] };
}

/** Echtes Wetter für alle Atlas-Städte (eine Sammelanfrage). Wirft bei Fehlern. */
export async function liveWetter(): Promise<AtlasWetter[]> {
  if (cache && Date.now() - cache.zeit < CACHE_MS) return cache.daten;

  const lat = STADT_KOORD.map((s) => s.lat).join(",");
  const lon = STADT_KOORD.map((s) => s.lon).join(",");
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m` +
    `&daily=precipitation_probability_max&forecast_days=1&timezone=Europe%2FZurich`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Wetter-API: HTTP ${res.status}`);
    const json = (await res.json()) as OpenMeteoOrt | OpenMeteoOrt[];
    const liste = Array.isArray(json) ? json : [json];
    if (!liste.length || !liste[0]?.current) throw new Error("Wetter-API: leere Antwort");

    const daten: AtlasWetter[] = STADT_KOORD.map((stadt, i) => {
      const o = liste[i] ?? liste[0];
      const code = o.current?.weather_code ?? 3;
      const { zustand, ico } = zustandAus(code);
      const basis = ATLAS_WETTER_BASIS.find((w) => w.ort === stadt.name);
      return {
        ort: stadt.name,
        tempC: Math.round(o.current?.temperature_2m ?? basis?.tempC ?? 15),
        zustand,
        ico,
        windKmh: Math.round(o.current?.wind_speed_10m ?? 10),
        regenProzent: o.daily?.precipitation_probability_max?.[0] ?? basis?.regenProzent ?? 30,
      };
    });
    cache = { zeit: Date.now(), daten };
    return daten;
  } finally {
    clearTimeout(timer);
  }
}

/** Nur für Tests/Reset. */
export function wetterCacheLeeren(): void {
  cache = null;
  punktCache.clear();
}

/* ---- Wetter für einen beliebigen Punkt (Hauptstadt, AT-098) ---- */
export interface PunktWetter { tempC: number; zustand: string; ico: string; windKmh: number; regenProzent: number; }
const punktCache = new Map<string, { zeit: number; daten: PunktWetter }>();

/** Aktuelles Wetter für EINE Koordinate (z. B. eine Hauptstadt). Wirft bei Fehlern.
 * Gesendet werden nur die übergebenen Koordinaten; 30-min-Cache je Ort. */
export async function punktWetter(lat: number, lon: number): Promise<PunktWetter> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const c = punktCache.get(key);
  if (c && Date.now() - c.zeit < CACHE_MS) return c.daten;

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m` +
    `&daily=precipitation_probability_max&forecast_days=1&timezone=auto`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Wetter-API: HTTP ${res.status}`);
    const o = (await res.json()) as OpenMeteoOrt;
    if (!o?.current) throw new Error("Wetter-API: leere Antwort");
    const { zustand, ico } = zustandAus(o.current.weather_code ?? 3);
    const daten: PunktWetter = {
      tempC: Math.round(o.current.temperature_2m ?? 15),
      zustand, ico,
      windKmh: Math.round(o.current.wind_speed_10m ?? 10),
      regenProzent: o.daily?.precipitation_probability_max?.[0] ?? 0,
    };
    punktCache.set(key, { zeit: Date.now(), daten });
    return daten;
  } finally {
    clearTimeout(timer);
  }
}
