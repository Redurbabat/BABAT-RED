import { useEffect, useState } from "react";
import type { Reise } from "../../../database/schema";

/* ============================================================
 * 🌦 Reiseziel-Wetter (500er #336) — open-meteo (Geocoding + Forecast),
 * NUR wenn der 📡-Live-Schalter im Atlas an ist (Muster WetterWidget).
 * Ohne Live-Schalter oder bei Fehlern: ehrlicher Hinweis statt Mock.
 * ============================================================ */

interface ZielWetter {
  tempC: number;
  regenProzent: number;
}

const cache = new Map<string, ZielWetter | null>();

async function holeZielWetter(ort: string): Promise<ZielWetter | null> {
  if (cache.has(ort)) return cache.get(ort) ?? null;
  try {
    const geo = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ort)}&count=1&language=de`
    ).then((r) => r.json());
    const treffer = geo?.results?.[0];
    if (!treffer) { cache.set(ort, null); return null; }
    const wetter = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${treffer.latitude}&longitude=${treffer.longitude}&current=temperature_2m&daily=precipitation_probability_max&forecast_days=1`
    ).then((r) => r.json());
    const out: ZielWetter = {
      tempC: Math.round(wetter?.current?.temperature_2m ?? 0),
      regenProzent: Math.round(wetter?.daily?.precipitation_probability_max?.[0] ?? 0),
    };
    cache.set(ort, out);
    return out;
  } catch {
    cache.set(ort, null);
    return null;
  }
}

export function ReiseWetter({ reise, live }: { reise: Reise; live: boolean }) {
  const [wetter, setWetter] = useState<ZielWetter | null>(null);
  const [status, setStatus] = useState<"aus" | "laedt" | "ok" | "fehler">(live ? "laedt" : "aus");

  useEffect(() => {
    if (!live || !reise.ziel) { setStatus("aus"); return; }
    let aktiv = true;
    setStatus("laedt");
    holeZielWetter(reise.ziel).then((w) => {
      if (!aktiv) return;
      setWetter(w);
      setStatus(w ? "ok" : "fehler");
    });
    return () => { aktiv = false; };
  }, [live, reise.ziel]);

  if (!reise.ziel) return null;
  if (status === "aus") {
    return <span style={{ fontSize: 11, opacity: 0.5 }} title="📡 Live-Daten im Atlas einschalten für Zielwetter">🌦 —</span>;
  }
  if (status === "laedt") return <span style={{ fontSize: 11, opacity: 0.5 }}>🌦 …</span>;
  if (status === "fehler" || !wetter) return <span style={{ fontSize: 11, opacity: 0.5 }}>🌦 nicht gefunden</span>;
  return (
    <span style={{ fontSize: 11.5 }} data-e2e="reise-wetter" title={`Aktuell in ${reise.ziel} (open-meteo)`}>
      🌦 {wetter.tempC}°C · 🌧 {wetter.regenProzent} %
    </span>
  );
}
