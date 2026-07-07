import { lazy, Suspense, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import {
  ATLAS_LINIEN,
  BASEL_HEALTH_ROUTE,
  BASEL_RHEIN_PFAD,
  BASEL_SCHEMA_PUNKTE,
  CH_PUNKTE,
  CH_UMRISS,
  IC_KORRIDOR,
  projekt,
} from "../data/atlasData";
import { leseAtlas, wetterHeute } from "../services/AtlasService";
import { useLiveWetter } from "../hooks/useLiveWetter";
import type { AtlasLayer, AtlasWetter } from "../types/atlasTypes";

/* ============================================================
 * RED Atlas — Mock-Map (Phase 1). Bewusst eine leichte, eigene
 * SVG-Karte statt MapLibre/Cesium: 0 kB Abhängigkeiten, 60 fps,
 * volle Kontrolle. Phase 2 ersetzt NUR dieses Bauteil durch eine
 * echte Karte — Layer-Logik und Daten bleiben. Zwei Ansichten:
 * stilisierte Schweiz (echte, grob projizierte Geometrie) und
 * Basel-Netzschema (SBB-Mobile-Stil).
 * ============================================================ */

const LAYER_DEFS: { id: AtlasLayer; label: string; ico: string }[] = [
  { id: "schweiz", label: "Schweiz", ico: "🇨🇭" },
  { id: "basel", label: "Basel", ico: "🏙️" },
  { id: "oev", label: "ÖV", ico: "🚉" },
  { id: "tram", label: "Tram", ico: "🚊" },
  { id: "bus", label: "Bus", ico: "🚌" },
  { id: "zug", label: "Zug", ico: "🚆" },
  { id: "wetter", label: "Wetter", ico: "⛅" },
  { id: "orte", label: "Orte", ico: "📍" },
  { id: "health", label: "Health Routes", ico: "❤️" },
  { id: "laeden", label: "Läden", ico: "🛒" },
];

const STANDARD_LAYER: AtlasLayer[] = ["schweiz", "oev", "zug", "wetter"];

/* Phase 2: echte Vektor-Karte (MapLibre, lokale Geodaten) als Standard;
 * das Netzschema aus Phase 1 bleibt als zweite Ansicht und als
 * automatischer Fallback ohne WebGL erhalten. */
const AtlasMapLibre = lazy(() => import("./AtlasMapLibre").then((m) => ({ default: m.AtlasMapLibre })));

export function AtlasMap({ kompakt = false, onStation, healthRouteId = null }: {
  kompakt?: boolean;
  onStation?: (id: string) => void;
  healthRouteId?: string | null;
}) {
  const [db] = useDB();
  // Kommt eine Route aus dem Routen-Bereich, den Health-Layer gleich aktivieren.
  const [layer, setLayer] = useState<AtlasLayer[]>(() =>
    healthRouteId ? [...STANDARD_LAYER, "basel", "health"] : STANDARD_LAYER
  );
  const [ansicht, setAnsicht] = useState<"live" | "schema">("live");
  const [dreiD, setDreiD] = useState(false);
  const [glFehler, setGlFehler] = useState(false);
  const { daten: wetterLive } = useLiveWetter(leseAtlas(db).liveDaten);
  const wetter = wetterLive ?? wetterHeute();
  const baselFokus = layer.includes("basel");
  const live = ansicht === "live" && !glFehler;

  const toggle = (id: AtlasLayer) => {
    setLayer((cur) => (cur.includes(id) ? cur.filter((l) => l !== id) : [...cur, id]));
  };

  return (
    <div className="atlas-map-panel">
      <div className="atlas-layerbar" role="group" aria-label="Karten-Layer">
        <button
          className="atlas-layer-chip atlas-ansicht-chip"
          onClick={() => setAnsicht(ansicht === "live" ? "schema" : "live")}
          disabled={glFehler}
          title={glFehler ? "WebGL nicht verfügbar — Schema-Ansicht aktiv" : "Zwischen Vektor-Karte und Netzschema wechseln"}
        >
          {live ? "🌍 Live-Karte" : "🗺️ Schema"}
        </button>
        {live && (
          <button
            className={`atlas-layer-chip atlas-ansicht-chip${dreiD ? " active" : ""}`}
            aria-pressed={dreiD}
            title="3D-Gelände (lädt Höhendaten von AWS Terrain Tiles — nur solange 3D aktiv ist)"
            onClick={() => setDreiD(!dreiD)}
          >
            ⛰️ 3D
          </button>
        )}
        {LAYER_DEFS.map((l) => (
          <button
            key={l.id}
            className={`atlas-layer-chip${layer.includes(l.id) ? " active" : ""}`}
            aria-pressed={layer.includes(l.id)}
            onClick={() => toggle(l.id)}
          >
            {l.ico} {l.label}
          </button>
        ))}
      </div>
      {live ? (
        <Suspense fallback={<p className="red-muted atlas-gl-laden">Karte lädt…</p>}>
          <AtlasMapLibre layer={layer} kompakt={kompakt} wetter={wetter} dreiD={dreiD} healthRouteId={healthRouteId} onStation={onStation} onFehler={() => setGlFehler(true)} />
        </Suspense>
      ) : baselFokus
        ? <BaselSchema layer={layer} kompakt={kompakt} wetter={wetter} onStation={onStation} />
        : <SchweizKarte layer={layer} kompakt={kompakt} wetter={wetter} />}
      <div className="atlas-map-fusszeile">
        <span>
          {live
            ? `MapLibre GL · Geodaten © swisstopo (swiss-maps)${dreiD ? " · Gelände: AWS Terrain Tiles" : ""} · ${baselFokus ? "Basel" : "Schweiz"}`
            : baselFokus ? "Basel · Netzschema" : "Schweiz · stilisierte Karte"}
        </span>
        <span>{live ? (dreiD ? "⛰️ 3D aktiv" : "2D") : glFehler ? "WebGL nicht verfügbar" : "Schema-Ansicht"}</span>
      </div>
    </div>
  );
}

/* ===== Stilisierte Schweiz ===== */
function SchweizKarte({ layer, kompakt, wetter }: { layer: AtlasLayer[]; kompakt: boolean; wetter: AtlasWetter[] }) {
  const umriss = useMemo(() => CH_UMRISS.map(([lon, lat]) => projekt(lon, lat).join(",")).join(" "), []);
  const ic = useMemo(() => IC_KORRIDOR.map(([lon, lat]) => projekt(lon, lat).join(",")).join(" "), []);

  return (
    <svg viewBox="0 0 214 132" className="atlas-svg" style={{ maxHeight: kompakt ? 240 : 460 }} role="img" aria-label="Stilisierte Schweiz-Karte">
      <polygon points={umriss} className="atlas-ch-land" />
      {/* Seen */}
      {CH_PUNKTE.filter((p) => p.typ === "see").map((p) => {
        const [x, y] = projekt(p.lon, p.lat);
        return <ellipse key={p.name} cx={x} cy={y} rx={p.name === "Genfersee" ? 8 : 4.5} ry={p.name === "Genfersee" ? 3 : 1.8} className="atlas-see"><title>{p.name}</title></ellipse>;
      })}
      {/* Berge */}
      {CH_PUNKTE.filter((p) => p.typ === "berg").map((p) => {
        const [x, y] = projekt(p.lon, p.lat);
        return (
          <g key={p.name} className="atlas-berg">
            <path d={`M ${x - 3} ${y + 2} L ${x} ${y - 3.4} L ${x + 3} ${y + 2} Z`} />
            {!kompakt && <text x={x} y={y + 6.6}>{p.name}</text>}
          </g>
        );
      })}
      {/* Zug-Layer: IC-Korridor Basel–Zürich */}
      {layer.includes("zug") && (
        <g>
          <polyline points={ic} className="atlas-ic-linie" />
          <title>IC Basel–Zürich</title>
        </g>
      )}
      {/* Städte (+ ÖV-Knoten) */}
      {CH_PUNKTE.filter((p) => p.typ === "stadt").map((p) => {
        const [x, y] = projekt(p.lon, p.lat);
        const w = layer.includes("wetter") ? wetter.find((v) => v.ort === p.name) : undefined;
        return (
          <g key={p.name}>
            <circle cx={x} cy={y} r={p.gross ? 2.2 : 1.5} className={`atlas-stadt${p.name === "Basel" ? " basel" : ""}`} />
            {layer.includes("oev") && p.gross && <circle cx={x} cy={y} r={3.6} className="atlas-oev-ring" />}
            <text x={x + 3.2} y={y + 1} className="atlas-stadt-label">{p.name}</text>
            {w && <text x={x + 3.2} y={y + 6} className="atlas-wetter-label">{w.ico} {w.tempC}°</text>}
          </g>
        );
      })}
    </svg>
  );
}

/* ===== Basel-Netzschema ===== */
function BaselSchema({ layer, kompakt, wetter, onStation }: { layer: AtlasLayer[]; kompakt: boolean; wetter: AtlasWetter[]; onStation?: (id: string) => void }) {
  const [db] = useDB();
  const orte = leseAtlas(db).orte;
  const punkt = (id: string) => BASEL_SCHEMA_PUNKTE.find((p) => p.id === id);
  const pfad = (stationIds: string[]) =>
    stationIds.map(punkt).filter((p): p is NonNullable<typeof p> => !!p).map((p) => `${p.x},${p.y}`).join(" ");

  const sichtbareLinien = ATLAS_LINIEN.filter((l) => {
    if (l.typ === "tram") return layer.includes("tram") || layer.includes("oev");
    if (l.typ === "bus") return layer.includes("bus") || layer.includes("oev");
    return (layer.includes("zug") || layer.includes("oev")) && l.stationen.some((s) => s.startsWith("bs_"));
  });

  const wetterBasel = layer.includes("wetter") ? wetter.find((w) => w.ort === "Basel") : undefined;

  return (
    <svg viewBox="0 0 100 92" className="atlas-svg" style={{ maxHeight: kompakt ? 240 : 460 }} role="img" aria-label="Basel-Netzschema">
      <path d={BASEL_RHEIN_PFAD} className="atlas-rhein" />
      {layer.includes("health") && <path d={BASEL_HEALTH_ROUTE} className="atlas-health-route"><title>Health-Route am Rhein (Mock)</title></path>}
      {sichtbareLinien.map((l) => (
        <polyline key={l.id} points={pfad(l.stationen)} className="atlas-schema-linie" style={{ stroke: l.farbe }}>
          <title>{l.typ.toUpperCase()} {l.name}: {l.von} → {l.nach}</title>
        </polyline>
      ))}
      {BASEL_SCHEMA_PUNKTE.map((p) => (
        <g key={p.id} onClick={() => onStation?.(p.id)} style={onStation ? { cursor: "pointer" } : undefined}>
          <circle cx={p.x} cy={p.y} r={p.id === "bs_bahnhofsbb" || p.id === "bs_badischer" ? 2.4 : 1.6} className={`atlas-halt${p.id === "bs_bahnhofsbb" ? " haupt" : ""}`} />
          {!kompakt && <text x={p.x + 2.6} y={p.y + 1} className="atlas-stadt-label">{p.name}</text>}
        </g>
      ))}
      {layer.includes("orte") && orte.map((o, i) => (
        <g key={o.id}>
          <text x={8 + (i % 4) * 24} y={86} className="atlas-ort-marker">{o.ico} {o.name}</text>
        </g>
      ))}
      {wetterBasel && <text x={4} y={8} className="atlas-wetter-label" style={{ fontSize: 4 }}>{wetterBasel.ico} Basel {wetterBasel.tempC}° · Regen {wetterBasel.regenProzent} %</text>}
    </svg>
  );
}
