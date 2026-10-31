import { useEffect, useRef } from "react";
import type { Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LiveStation } from "../services/TransportApi";

/* ============================================================
 * RED Atlas — Nähe-Karte: eigener, isolierter MapLibre-Layer
 * (die stabile Basel-Karte AtlasMapLibre bleibt unangetastet).
 * Zeigt den erkannten Standort + die nächsten Haltestellen als
 * anklickbare Pins. Geodaten lokal (kein Tile-Server/Key).
 * ============================================================ */

export function AtlasNaeheKarte({ ort, stationen, onLiveStation }: {
  ort: { lat: number; lon: number };
  stationen: LiveStation[];
  onLiveStation: (s: LiveStation) => void;
}) {
  const behaelter = useRef<HTMLDivElement>(null);
  const karte = useRef<MlMap | null>(null);
  const marker = useRef<MlMarker[]>([]);
  const daten = useRef({ ort, stationen, onLiveStation });
  daten.current = { ort, stationen, onLiveStation };

  useEffect(() => {
    let beendet = false;
    (async () => {
      const [ml, kantone, seen, schweiz] = await Promise.all([
        import("../services/maplibreRuntime").then(m => m.loadMaplibre()),
        import("../data/geo/kantone.json"),
        import("../data/geo/seen.json"),
        import("../data/geo/schweiz.json"),
      ]);
      if (beendet || !behaelter.current) return;
      const map = new ml.Map({
        container: behaelter.current,
        style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#070b12" } }] },
        center: [daten.current.ort.lon, daten.current.ort.lat],
        zoom: 13,
        attributionControl: false,
        dragRotate: false,
      });
      karte.current = map;
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      map.on("error", () => { /* fehlende Tiles nie fatal */ });

      map.on("load", () => {
        if (beendet) return;
        map.addSource("schweiz", { type: "geojson", data: schweiz.default as never });
        map.addSource("kantone", { type: "geojson", data: kantone.default as never });
        map.addSource("seen", { type: "geojson", data: seen.default as never });
        map.addLayer({ id: "land", type: "fill", source: "schweiz", paint: { "fill-color": "rgba(56,189,248,0.08)" } });
        map.addLayer({ id: "kantone-grenzen", type: "line", source: "kantone", paint: { "line-color": "rgba(148,197,232,0.42)", "line-width": 0.8 } });
        map.addLayer({ id: "landesgrenze", type: "line", source: "schweiz", paint: { "line-color": "rgba(148,197,232,0.8)", "line-width": 1.6 } });
        map.addLayer({ id: "seen", type: "fill", source: "seen", paint: { "fill-color": "rgba(56,189,248,0.42)" } });
        setzeMarker(map, ml);
      });
    })();
    return () => {
      beendet = true;
      marker.current.forEach((m) => m.remove());
      karte.current?.remove();
      karte.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Marker aktualisieren, wenn sich Standort/Stationen ändern
  useEffect(() => {
    const map = karte.current;
    if (!map || !map.isStyleLoaded()) return;
    import("../services/maplibreRuntime").then(m => m.loadMaplibre()).then((ml) => { if (karte.current) setzeMarker(karte.current, ml); });
    map.easeTo({ center: [ort.lon, ort.lat], duration: 600 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ort.lat, ort.lon, stationen]);

  function setzeMarker(map: MlMap, ml: import("../services/maplibreRuntime").MaplibreRuntime) {
    const { ort: o, stationen: sts, onLiveStation: klick } = daten.current;
    marker.current.forEach((m) => m.remove());
    marker.current = [];
    // Standort
    const meEl = document.createElement("div");
    meEl.className = "atlas-me-dot";
    meEl.setAttribute("aria-label", "Mein Standort");
    marker.current.push(new ml.Marker({ element: meEl }).setLngLat([o.lon, o.lat]).addTo(map));
    // Haltestellen
    const punkte: [number, number][] = [[o.lon, o.lat]];
    for (const s of sts) {
      if (!s.lat || !s.lon) continue;
      punkte.push([s.lon, s.lat]);
      const el = document.createElement("button");
      el.className = "atlas-stop-pin";
      el.type = "button";
      el.innerHTML = `<span class="atlas-stop-ico">🚏</span><span class="atlas-stop-name">${s.name}</span>`;
      el.addEventListener("click", () => klick(s));
      marker.current.push(new ml.Marker({ element: el, anchor: "bottom" }).setLngLat([s.lon, s.lat]).addTo(map));
    }
    // auf alle Punkte einpassen
    if (punkte.length > 1) {
      const lons = punkte.map((p) => p[0]); const lats = punkte.map((p) => p[1]);
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 60, maxZoom: 15, duration: 500 });
    }
  }

  return <div ref={behaelter} className="atlas-naehe-karte" aria-label="Karte mit Standort und Haltestellen" data-e2e="atlas-naehe-karte" />;
}
