import { useEffect, useRef, useState } from "react";
import type { Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ATLAS_LINIEN, ATLAS_STATIONEN } from "../data/atlasData";
import { FOKUS, HEALTH_ROUTE_KOORD, LINIEN_VERLAUF, STADT_KOORD, STATION_KOORD } from "../data/geoPunkte";
import type { AtlasLayer, AtlasWetter } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas Phase 2 — echte Vektor-Karte mit MapLibre GL.
 * Bewusst OHNE externen Tile-Server: alle Geodaten (Kantone, Seen,
 * Landesgrenze aus swiss-maps/swisstopo + eigene ÖV-Geometrien)
 * liegen lokal als GeoJSON-Chunks → kein API-Key, keine externen
 * Calls, offline-fähig. maplibre-gl + Geodaten laden erst hier
 * (dynamic import) — das Haupt-Bundle bleibt unberührt.
 * Städte-/Wetter-Labels als DOM-Marker (keine Glyph-Server nötig).
 * ============================================================ */

const LINIEN_LAYER: Record<string, AtlasLayer> = { tram: "tram", bus: "bus", zug: "zug", sbahn: "zug" };

export function AtlasMapLibre({ layer, kompakt, wetter, onStation, onFehler }: {
  layer: AtlasLayer[];
  kompakt: boolean;
  wetter: AtlasWetter[]; // live (open-meteo) oder Mock — kommt von AtlasMap
  onStation?: (id: string) => void;
  onFehler: () => void;
}) {
  const behaelter = useRef<HTMLDivElement>(null);
  const karte = useRef<MlMap | null>(null);
  const marker = useRef<{ el: MlMarker; art: "stadt" | "wetter"; ort?: string }[]>([]);
  const wetterAktuell = useRef(wetter);
  wetterAktuell.current = wetter;
  const [bereit, setBereit] = useState(false);

  /* Karte einmalig aufbauen */
  useEffect(() => {
    let beendet = false;
    (async () => {
      try {
        const [ml, kantone, seen, schweiz] = await Promise.all([
          import("maplibre-gl"),
          import("../data/geo/kantone.json"),
          import("../data/geo/seen.json"),
          import("../data/geo/schweiz.json"),
        ]);
        if (beendet || !behaelter.current) return;

        const map = new ml.Map({
          container: behaelter.current,
          style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#070b12" } }] },
          center: FOKUS.schweiz.center,
          zoom: FOKUS.schweiz.zoom,
          attributionControl: false,
          dragRotate: false,
          canvasContextAttributes: { preserveDrawingBuffer: true }, // Screenshots/Exporte möglich
        });
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        karte.current = map;
        map.on("error", () => { /* fehlende Tiles etc. nie fatal */ });

        map.on("load", () => {
          if (beendet) return;
          map.addSource("schweiz", { type: "geojson", data: schweiz.default as never });
          map.addSource("kantone", { type: "geojson", data: kantone.default as never });
          map.addSource("seen", { type: "geojson", data: seen.default as never });
          map.addLayer({ id: "land", type: "fill", source: "schweiz", paint: { "fill-color": "rgba(56,189,248,0.10)" } });
          map.addLayer({ id: "kantone-grenzen", type: "line", source: "kantone", paint: { "line-color": "rgba(148,197,232,0.42)", "line-width": 0.8 } });
          map.addLayer({ id: "landesgrenze", type: "line", source: "schweiz", paint: { "line-color": "rgba(148,197,232,0.8)", "line-width": 1.6 } });
          map.addLayer({ id: "seen", type: "fill", source: "seen", paint: { "fill-color": "rgba(56,189,248,0.42)" } });

          /* ÖV-Linien mit echten Verläufen + Linienfarben */
          for (const linie of ATLAS_LINIEN) {
            const verlauf = LINIEN_VERLAUF[linie.id];
            if (!verlauf) continue;
            map.addSource(`linie-${linie.id}`, { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: verlauf } } });
            map.addLayer({
              id: `linie-${linie.id}`,
              type: "line",
              source: `linie-${linie.id}`,
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": linie.farbe,
                "line-width": linie.typ === "zug" ? 2.4 : 2,
                ...(linie.typ === "zug" || linie.typ === "sbahn" ? { "line-dasharray": [2.2, 1.4] } : {}),
              },
            });
          }

          /* Health-Route */
          map.addSource("health-route", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: HEALTH_ROUTE_KOORD } } });
          map.addLayer({ id: "health-route", type: "line", source: "health-route", paint: { "line-color": "rgba(251,113,133,0.85)", "line-width": 2.4, "line-dasharray": [1.6, 1.2] } });

          /* Stationen (klickbar) */
          const stationFeatures = ATLAS_STATIONEN.filter((s) => STATION_KOORD[s.id]).map((s) => ({
            type: "Feature" as const,
            properties: { id: s.id, bahnhof: s.typ === "bahnhof" ? 1 : 0 },
            geometry: { type: "Point" as const, coordinates: STATION_KOORD[s.id] },
          }));
          map.addSource("stationen", { type: "geojson", data: { type: "FeatureCollection", features: stationFeatures } });
          map.addLayer({
            id: "stationen",
            type: "circle",
            source: "stationen",
            paint: {
              "circle-radius": ["case", ["==", ["get", "bahnhof"], 1], 5, 3.5],
              "circle-color": "#0b1220",
              "circle-stroke-color": ["case", ["==", ["get", "bahnhof"], 1], "#38bdf8", "#e2e8f0"],
              "circle-stroke-width": 1.6,
            },
          });
          map.on("click", "stationen", (e) => {
            const id = e.features?.[0]?.properties?.id as string | undefined;
            if (id) onStation?.(id);
          });
          map.on("mouseenter", "stationen", () => { map.getCanvas().style.cursor = "pointer"; });
          map.on("mouseleave", "stationen", () => { map.getCanvas().style.cursor = ""; });

          /* Städte- und Wetter-Marker als DOM (kein Glyph-Server nötig).
           * Wetter-Text wird bei Live-Daten unten per Effekt nachgeführt. */
          for (const stadt of STADT_KOORD) {
            const el = document.createElement("div");
            el.className = "atlas-gl-stadt";
            el.textContent = stadt.name;
            marker.current.push({ el: new ml.Marker({ element: el, anchor: "left", offset: [7, 0] }).setLngLat([stadt.lon, stadt.lat]).addTo(map), art: "stadt" });
            const w = wetterAktuell.current.find((v) => v.ort === stadt.name);
            if (w) {
              const wel = document.createElement("div");
              wel.className = "atlas-gl-wetter";
              wel.textContent = `${w.ico} ${w.tempC}°`;
              marker.current.push({ el: new ml.Marker({ element: wel, anchor: "left", offset: [7, 14] }).setLngLat([stadt.lon, stadt.lat]).addTo(map), art: "wetter", ort: stadt.name });
            }
          }

          setBereit(true);
        });
      } catch {
        if (!beendet) onFehler(); // z. B. kein WebGL → Schema-Fallback
      }
    })();
    return () => {
      beendet = true;
      marker.current = [];
      karte.current?.remove();
      karte.current = null;
    };
    // Aufbau bewusst nur 1×; Layer/Fokus werden unten nachgeführt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Wetter-Marker aktualisieren, sobald Live-Daten eintreffen */
  useEffect(() => {
    if (!bereit) return;
    for (const m of marker.current) {
      if (m.art !== "wetter" || !m.ort) continue;
      const w = wetter.find((v) => v.ort === m.ort);
      if (w) m.el.getElement().textContent = `${w.ico} ${w.tempC}°`;
    }
  }, [wetter, bereit]);

  /* Layer-Schalter + Fokus nachführen */
  useEffect(() => {
    const map = karte.current;
    if (!map || !bereit) return;
    const sicht = (id: string, an: boolean) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", an ? "visible" : "none");
    };
    const oev = layer.includes("oev");
    for (const linie of ATLAS_LINIEN) {
      sicht(`linie-${linie.id}`, oev || layer.includes(LINIEN_LAYER[linie.typ]));
    }
    sicht("stationen", oev || layer.includes("tram") || layer.includes("bus") || layer.includes("zug"));
    sicht("health-route", layer.includes("health"));
    for (const m of marker.current) {
      m.el.getElement().style.display = m.art === "wetter" && !layer.includes("wetter") ? "none" : "";
    }
    const ziel = layer.includes("basel") ? FOKUS.basel : FOKUS.schweiz;
    map.flyTo({ ...ziel, duration: 900, essential: false });
  }, [layer, bereit]);

  return (
    <div className="atlas-gl-wrap" style={{ height: kompakt ? 260 : 470 }}>
      <div ref={behaelter} className="atlas-gl-karte" />
      {!bereit && <p className="red-muted atlas-gl-laden">Karte lädt…</p>}
    </div>
  );
}
