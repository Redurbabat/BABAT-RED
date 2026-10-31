import { useEffect, useRef, useState } from "react";
import type { Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ATLAS_LINIEN, ATLAS_STATIONEN } from "../data/atlasData";
import { ATLAS_LAEDEN, LADEN_KETTEN } from "../data/atlasStoreData";
import { FOKUS, linienVerlauf, STADT_KOORD, STATION_KOORD } from "../data/geoPunkte";
import { HEALTH_ROUTEN, findeHealthRoute } from "../data/healthRouten";
import { ladenStatus } from "../services/AtlasService";
import { getLook } from "../../../../settings/redLook";
import type { AtlasLayer, AtlasWetter } from "../types/atlasTypes";

/* ✨ Licht-Fluss auf den ÖV-Linien: klassische MapLibre-Dash-Animation —
 * die Sequenz verschiebt die Lücken schrittweise, das Auge sieht
 * Lichtpunkte, die die Linien entlangfliessen. */
const LICHT_SEQUENZ: number[][] = [
  [0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1],
  [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3],
  [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5],
];

/* Höhendaten fürs 3D-Gelände (Phase 5): offene Terrarium-Tiles aus dem
 * AWS-Open-Data-Programm (Mapzen/Nextzen-Erbe, ohne Key). Werden NUR
 * geladen, solange der ⛰️-3D-Schalter aktiv ist. */
const DEM_TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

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

export function AtlasMapLibre({ layer, kompakt, wetter, dreiD, healthRouteId, onStation, onFehler }: {
  layer: AtlasLayer[];
  kompakt: boolean;
  wetter: AtlasWetter[]; // live (open-meteo) oder Mock — kommt von AtlasMap
  dreiD: boolean;
  healthRouteId: string | null;
  onStation?: (id: string) => void;
  onFehler: () => void;
}) {
  const behaelter = useRef<HTMLDivElement>(null);
  const karte = useRef<MlMap | null>(null);
  const marker = useRef<{ el: MlMarker; art: "stadt" | "wetter" | "umsteige"; ort?: string }[]>([]);
  const wetterAktuell = useRef(wetter);
  wetterAktuell.current = wetter;
  // Ref, damit der Layer-Effekt weiss, ob gerade eine Route gerahmt wird,
  // ohne bei jedem Routenwechsel neu zu fliegen.
  const routeRef = useRef(healthRouteId);
  routeRef.current = healthRouteId;
  const [bereit, setBereit] = useState(false);

  /* Karte einmalig aufbauen */
  useEffect(() => {
    let beendet = false;
    let lichtTimer = 0;
    (async () => {
      try {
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
            const verlauf = linienVerlauf(linie.stationen);
            if (verlauf.length < 2) continue;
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

          /* ✨ Licht-Fluss über allen ÖV-Linien (RED-Vision „mit Licht
           * verbunden"). Ein gemeinsamer Layer, animiert über die Dash-
           * Sequenz. Läuft nur, wenn Animationen erlaubt sind — beim
           * Look-Wechsel greift es nach dem nächsten Karten-Aufbau. */
          const lichtAn = getLook().anim !== "off" &&
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (lichtAn) {
            const lichtFeatures = ATLAS_LINIEN
              .map((l) => {
                const v = linienVerlauf(l.stationen);
                return v.length > 1
                  ? { type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: v } }
                  : null;
              })
              .filter((f): f is NonNullable<typeof f> => f !== null);
            map.addSource("linien-licht", { type: "geojson", data: { type: "FeatureCollection", features: lichtFeatures } });
            map.addLayer({
              id: "linien-licht",
              type: "line",
              source: "linien-licht",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": "#ffffff",
                "line-width": 2.4,
                "line-opacity": 0.55,
                "line-blur": 0.4,
                "line-dasharray": LICHT_SEQUENZ[0],
              },
            });
            let schritt = 0;
            lichtTimer = window.setInterval(() => {
              if (!map.getLayer("linien-licht")) return;
              schritt = (schritt + 1) % LICHT_SEQUENZ.length;
              map.setPaintProperty("linien-licht", "line-dasharray", LICHT_SEQUENZ[schritt]);
            }, 90);
          }

          /* Health-Routen (Phase 5): kompletter Katalog + Hervorhebung */
          map.addSource("health-routen", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: HEALTH_ROUTEN.map((r) => ({
                type: "Feature" as const,
                properties: { id: r.id, farbe: r.farbe },
                geometry: { type: "LineString" as const, coordinates: r.koordinaten },
              })),
            },
          });
          map.addLayer({
            id: "health-routen",
            type: "line",
            source: "health-routen",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": ["get", "farbe"], "line-width": 2.2, "line-dasharray": [1.6, 1.2], "line-opacity": 0.8 },
          });
          map.addLayer({
            id: "health-route-aktiv",
            type: "line",
            source: "health-routen",
            filter: ["==", ["get", "id"], "___keine___"],
            layout: { "line-cap": "round", "line-join": "round" },
            paint: { "line-color": ["get", "farbe"], "line-width": 5, "line-opacity": 0.95 },
          });

          /* Stationen (klickbar). Umsteige-Knoten (≥3 Linien) werden grösser
           * und golden hervorgehoben (AT-020). */
          const stationFeatures = ATLAS_STATIONEN.filter((s) => STATION_KOORD[s.id]).map((s) => ({
            type: "Feature" as const,
            properties: { id: s.id, bahnhof: s.typ === "bahnhof" ? 1 : 0, umsteige: (s.linien?.length ?? 0) >= 3 ? 1 : 0 },
            geometry: { type: "Point" as const, coordinates: STATION_KOORD[s.id] },
          }));
          map.addSource("stationen", { type: "geojson", data: { type: "FeatureCollection", features: stationFeatures } });
          map.addLayer({
            id: "stationen",
            type: "circle",
            source: "stationen",
            paint: {
              "circle-radius": ["case", ["==", ["get", "umsteige"], 1], 6.5, ["==", ["get", "bahnhof"], 1], 5, 3.5],
              "circle-color": ["case", ["==", ["get", "umsteige"], 1], "#1a1206", "#0b1220"],
              "circle-stroke-color": ["case", ["==", ["get", "umsteige"], 1], "#e8b339", ["==", ["get", "bahnhof"], 1], "#38bdf8", "#e2e8f0"],
              "circle-stroke-width": ["case", ["==", ["get", "umsteige"], 1], 2.4, 1.6],
            },
          });
          map.on("click", "stationen", (e) => {
            const id = e.features?.[0]?.properties?.id as string | undefined;
            if (id) onStation?.(id);
          });
          map.on("mouseenter", "stationen", () => { map.getCanvas().style.cursor = "pointer"; });
          map.on("mouseleave", "stationen", () => { map.getCanvas().style.cursor = ""; });

          /* Läden (Phase „Switzerland" Stufe 2): Ketten-farbige Marker + dunkles Popup */
          map.addSource("laeden", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: ATLAS_LAEDEN.map((l) => ({
                type: "Feature" as const,
                properties: { id: l.id, farbe: LADEN_KETTEN[l.kette].farbe },
                geometry: { type: "Point" as const, coordinates: l.koordinaten },
              })),
            },
          });
          map.addLayer({
            id: "laeden",
            type: "circle",
            source: "laeden",
            layout: { visibility: "none" }, // Layer-Effekt schaltet gemäss Chips
            paint: {
              "circle-radius": 4.5,
              "circle-color": ["get", "farbe"],
              "circle-stroke-color": "#0b1220",
              "circle-stroke-width": 1.4,
            },
          });
          map.on("click", "laeden", (e) => {
            const id = e.features?.[0]?.properties?.id as string | undefined;
            const laden = ATLAS_LAEDEN.find((l) => l.id === id);
            if (!laden) return;
            const s = ladenStatus(laden);
            new ml.Popup({ className: "atlas-gl-popup", closeButton: false, offset: 10 })
              .setLngLat(laden.koordinaten)
              .setHTML(
                `<strong style="color:${s.kette.farbe}">${s.kette.label}</strong> ${laden.name.replace(/</g, "&lt;")}` +
                `<br><span class="popup-muted">${laden.adresse.replace(/</g, "&lt;")}</span>` +
                `<br><span class="${s.offen ? "popup-offen" : "popup-zu"}">${s.offen ? "●" : "○"} ${s.statusText}</span>`
              )
              .addTo(map);
          });
          map.on("mouseenter", "laeden", () => { map.getCanvas().style.cursor = "pointer"; });
          map.on("mouseleave", "laeden", () => { map.getCanvas().style.cursor = ""; });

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

          /* Namens-Labels für Umsteige-Knoten (AT-019): nur die wichtigen
           * Knoten (≥3 Linien) bekommen ein DOM-Label — kein Glyph-Server,
           * keine Label-Flut. */
          for (const s of ATLAS_STATIONEN) {
            if ((s.linien?.length ?? 0) < 3 || !STATION_KOORD[s.id]) continue;
            const nel = document.createElement("div");
            nel.className = "atlas-gl-station-name";
            nel.textContent = s.name;
            marker.current.push({ el: new ml.Marker({ element: nel, anchor: "left", offset: [9, 0] }).setLngLat(STATION_KOORD[s.id]).addTo(map), art: "umsteige" });
          }

          /* Debug-/Test-Griff (bewusst global, read-only genutzt) */
          (window as unknown as Record<string, unknown>).__redAtlasKarte = map;
          setBereit(true);
        });
      } catch {
        if (!beendet) onFehler(); // z. B. kein WebGL → Schema-Fallback
      }
    })();
    return () => {
      beendet = true;
      if (lichtTimer) clearInterval(lichtTimer);
      marker.current = [];
      delete (window as unknown as Record<string, unknown>).__redAtlasKarte;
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
    sicht("health-routen", layer.includes("health"));
    sicht("health-route-aktiv", layer.includes("health"));
    sicht("laeden", layer.includes("laeden"));
    for (const m of marker.current) {
      m.el.getElement().style.display = m.art === "wetter" && !layer.includes("wetter") ? "none" : "";
    }
    // Nicht fliegen, wenn gerade eine Health-Route gerahmt wird (fitBounds
    // im Routen-Effekt hätte sonst einen Konkurrenten und würde überschrieben).
    if (!routeRef.current) {
      const ziel = layer.includes("basel") ? FOKUS.basel : FOKUS.schweiz;
      map.flyTo({ ...ziel, duration: 900, essential: false });
    }
  }, [layer, bereit]);

  /* Health-Route hervorheben + Ausschnitt darauf zoomen */
  useEffect(() => {
    const map = karte.current;
    if (!map || !bereit) return;
    map.setFilter("health-route-aktiv", ["==", ["get", "id"], healthRouteId ?? "___keine___"]);
    const route = healthRouteId ? findeHealthRoute(healthRouteId) : undefined;
    if (!route) return;
    let [minLon, minLat] = route.koordinaten[0];
    let [maxLon, maxLat] = route.koordinaten[0];
    for (const [lon, lat] of route.koordinaten) {
      minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    }
    // Beim Space-/Bereichswechsel ist der Container noch nicht final gemessen —
    // erst nach dem Seitenübergang resize() + fitBounds, sonst rahmt MapLibre ins Leere.
    const t = setTimeout(() => {
      map.resize();
      map.fitBounds([[minLon, minLat], [maxLon, maxLat]], { padding: 60, duration: 900 });
    }, 320);
    return () => clearTimeout(t);
  }, [healthRouteId, bereit]);

  /* ⛰️ 3D-Gelände an/aus (Höhen-Tiles laden nur bei aktivem 3D) */
  useEffect(() => {
    const map = karte.current;
    if (!map || !bereit) return;
    try {
      if (dreiD) {
        if (!map.getSource("dem")) {
          map.addSource("dem", { type: "raster-dem", tiles: [DEM_TILES], tileSize: 256, encoding: "terrarium", maxzoom: 12 });
          map.addLayer(
            { id: "gelaende", type: "hillshade", source: "dem", paint: { "hillshade-exaggeration": 0.45 } },
            "kantone-grenzen"
          );
        }
        map.setLayoutProperty("gelaende", "visibility", "visible");
        map.setTerrain({ source: "dem", exaggeration: 1.35 });
        map.dragRotate.enable();
        map.touchZoomRotate.enableRotation();
        map.easeTo({ pitch: 55, bearing: -15, duration: 900 });
      } else {
        map.setTerrain(null);
        if (map.getLayer("gelaende")) map.setLayoutProperty("gelaende", "visibility", "none");
        map.dragRotate.disable();
        map.touchZoomRotate.disableRotation();
        map.easeTo({ pitch: 0, bearing: 0, duration: 700 });
      }
    } catch {
      /* fehlende Höhen-Tiles sind nie fatal — Karte bleibt 2D nutzbar */
    }
  }, [dreiD, bereit]);

  return (
    <div className="atlas-gl-wrap" style={{ height: kompakt ? 260 : 470 }}>
      <div ref={behaelter} className="atlas-gl-karte" />
      {!bereit && <p className="red-muted atlas-gl-laden">Karte lädt…</p>}
    </div>
  );
}
