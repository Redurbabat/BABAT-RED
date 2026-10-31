import { useEffect, useRef, useState } from "react";
import type { Map as MlMap, Marker as MlMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { alleLaender, findeLand, flaggeEmoji, formatEinwohner, nachbarn, sucheLaender, type WeltLand } from "../services/WeltService";
import { subsolarPunkt, terminatorPolygon } from "../services/Sonne";

/* ============================================================
 * RED Atlas — 3D-Welt-Globus (MapLibre Globe-Projektion).
 * Ganze Welt als Kugel; Klick auf ein Land zeigt die Hauptstadt
 * (Marker + Info-Karte). Von dort „Alles über das Land" → Detail.
 * Geodaten lokal (Natural Earth 110m, Public Domain) — KEIN
 * externer Tile-Server, offline-fähig, kein API-Key.
 * feature-state (promoteId "id"=ISO3) färbt gelernt/Favorit/Auswahl.
 * ============================================================ */

export function AtlasGlobus({
  gelernt,
  favoriten,
  besucht,
  quiz,
  zielIso3,
  onSelect,
  onDetail,
  onFehler,
}: {
  gelernt: string[];
  favoriten: string[];
  besucht: string[];
  quiz: Record<string, { richtig: number; gesamt: number }>;
  zielIso3?: string | null;
  onSelect: (iso3: string) => void;
  onDetail: (iso3: string) => void;
  onFehler?: () => void;
}) {
  const behaelter = useRef<HTMLDivElement>(null);
  const karte = useRef<MlMap | null>(null);
  const capMarker = useRef<MlMarker | null>(null);
  const hoverId = useRef<string | null>(null);
  const nachbarIds = useRef<string[]>([]);
  const [bereit, setBereit] = useState(false);
  const [sel, setSel] = useState<WeltLand | null>(null);
  // ⎋ 500er #43: Escape schließt die Länder-Detailkarte (konsistent zu allen Dialogen)
  useEffect(() => {
    if (!sel) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") setSel(null); };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [sel]);
  const [suche, setSuche] = useState("");
  const [modus, setModus] = useState<FaerbeModus>("politisch");
  const [cbSafe, setCbSafe] = useState(false);
  const [spin, setSpin] = useState(false);
  const [reduziert] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  const [nacht, setNacht] = useState(false);
  const nachtRef = useRef(false); nachtRef.current = nacht;
  const sonnenMarker = useRef<MlMarker | null>(null);
  const [hoverName, setHoverName] = useState<string | null>(null);
  const treffer = suche.trim().length >= 2 ? sucheLaender(suche).slice(0, 8) : [];
  const gesamt = alleLaender().length;
  // Props in Refs, damit Klick-Handler (einmal gebunden) den aktuellen Stand sieht.
  const selRef = useRef<WeltLand | null>(null);
  selRef.current = sel;

  /* Karte einmalig aufbauen */
  useEffect(() => {
    let beendet = false;
    (async () => {
      try {
        const [ml, welt] = await Promise.all([import("../services/maplibreRuntime").then(m => m.loadMaplibre()), import("../data/geo/welt-laender.json")]);
        if (beendet || !behaelter.current) return;
        const map = new ml.Map({
          container: behaelter.current,
          style: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#05070d" } }] },
          center: [8, 30],
          zoom: 1.4,
          attributionControl: false,
          canvasContextAttributes: { preserveDrawingBuffer: true },
        });
        karte.current = map;
        map.addControl(new ml.NavigationControl({ showCompass: true }), "top-right");
        map.on("error", () => { /* fehlende Tiles nie fatal */ });

        map.on("style.load", () => {
          try { map.setProjection({ type: "globe" }); } catch { /* ältere maplibre: bleibt flach */ }
          try { map.setSky?.({ "sky-color": "#0a1024", "horizon-color": "#1b2b52", "fog-color": "#05070d", "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.2 }); } catch { /* optional */ }
        });

        map.on("load", () => {
          if (beendet) return;
          map.addSource("welt", { type: "geojson", data: welt.default as never, promoteId: "id" });
          // Ozean-Kugel
          map.addLayer({ id: "ozean", type: "background", paint: { "background-color": "#0a1226" } });
          map.addLayer({
            id: "laender-fill",
            type: "fill",
            source: "welt",
            paint: {
              "fill-color": [
                "case",
                ["boolean", ["feature-state", "sel"], false], "#38bdf8",
                ["boolean", ["feature-state", "favorit"], false], "#e8b339",
                ["boolean", ["feature-state", "gelernt"], false], "#3fb950",
                ["boolean", ["feature-state", "besucht"], false], "#5e6ad2",
                ["boolean", ["feature-state", "hover"], false], "#24406b",
                "#152238",
              ],
              "fill-opacity": 0.9,
            },
          });
          map.addLayer({ id: "laender-grenze", type: "line", source: "welt", paint: { "line-color": "rgba(148,197,232,0.35)", "line-width": 0.5 } });

          // Tag/Nacht-Schatten (AT-024) — leere Quelle, wird bei Bedarf gefüllt
          map.addSource("nacht", { type: "geojson", data: { type: "Feature", geometry: { type: "Polygon", coordinates: [[]] }, properties: {} } as never });
          map.addLayer({ id: "nacht-fill", type: "fill", source: "nacht", paint: { "fill-color": "#050914", "fill-opacity": 0.42 }, layout: { visibility: "none" } });

          setFeatureStates(map, "gelernt", gelerntRef.current);
          setFeatureStates(map, "favorit", favRef.current);
          setFeatureStates(map, "besucht", besuchtRef.current);
          setThemenStates(map);
          setBereit(true);

          map.on("mousemove", "laender-fill", (e) => {
            map.getCanvas().style.cursor = "pointer";
            const id = e.features?.[0]?.id as string | undefined;
            const name = (e.features?.[0]?.properties?.name as string | undefined) ?? null;
            setHoverName(name);
            if (id && id !== hoverId.current) {
              if (hoverId.current) map.setFeatureState({ source: "welt", id: hoverId.current }, { hover: false });
              hoverId.current = id;
              map.setFeatureState({ source: "welt", id }, { hover: true });
            }
          });
          map.on("mouseleave", "laender-fill", () => {
            map.getCanvas().style.cursor = "";
            setHoverName(null);
            if (hoverId.current) map.setFeatureState({ source: "welt", id: hoverId.current }, { hover: false });
            hoverId.current = null;
          });
          map.on("click", "laender-fill", (e) => {
            const iso3 = e.features?.[0]?.id as string | undefined;
            if (!iso3) return;
            const zweitklick = selRef.current?.iso3 === iso3;
            if (zweitklick) { onDetail(iso3); return; }
            waehle(map, iso3);
            onSelect(iso3);
          });
        });
      } catch {
        onFehler?.();
      }
    })();
    return () => {
      beendet = true;
      capMarker.current?.remove();
      sonnenMarker.current?.remove();
      karte.current?.remove();
      karte.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refs für die Feature-State-Listen (Klick-Handler bindet nur einmal)
  const gelerntRef = useRef(gelernt); gelerntRef.current = gelernt;
  const favRef = useRef(favoriten); favRef.current = favoriten;
  const besuchtRef = useRef(besucht); besuchtRef.current = besucht;
  const quizRef = useRef(quiz); quizRef.current = quiz;

  /* Feature-States aktualisieren, wenn sich Listen ändern */
  useEffect(() => { if (bereit && karte.current) setFeatureStates(karte.current, "gelernt", gelernt); }, [gelernt, bereit]);
  useEffect(() => { if (bereit && karte.current) setFeatureStates(karte.current, "favorit", favoriten); }, [favoriten, bereit]);
  useEffect(() => { if (bereit && karte.current) setFeatureStates(karte.current, "besucht", besucht); }, [besucht, bereit]);

  /* Ziel von aussen (Suche/Favoritenklick) */
  useEffect(() => {
    if (bereit && karte.current && zielIso3) waehle(karte.current, zielIso3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zielIso3, bereit]);

  /* Einfärbungs-Modus (Politisch/Kontinent/Einkommen/Heat) + Farbenblind-Palette */
  useEffect(() => {
    if (bereit && karte.current?.getLayer("laender-fill")) {
      if (modus === "heat") setQratioStates(karte.current, quizRef.current);
      karte.current.setPaintProperty("laender-fill", "fill-color", faerbeExpr(modus, cbSafe) as never);
    }
  }, [modus, cbSafe, bereit, quiz]);

  /* Tag/Nacht-Terminator (AT-024) — Schattenpolygon + Sonnen-Marker, minütlich aktualisiert */
  useEffect(() => {
    if (!bereit || !karte.current) return;
    const map = karte.current;
    const nachtLayer = map.getLayer("nacht-fill");
    if (!nachtLayer) return;
    if (!nacht) {
      map.setLayoutProperty("nacht-fill", "visibility", "none");
      sonnenMarker.current?.remove();
      sonnenMarker.current = null;
      return;
    }
    let aktiv = true;
    const zeichne = () => {
      if (!aktiv || !karte.current) return;
      const jetzt = new Date();
      const ring = terminatorPolygon(jetzt);
      const src = map.getSource("nacht") as { setData?: (d: unknown) => void } | undefined;
      src?.setData?.({ type: "Feature", geometry: { type: "Polygon", coordinates: [ring] }, properties: {} });
      map.setLayoutProperty("nacht-fill", "visibility", "visible");
      const [slon, slat] = subsolarPunkt(jetzt);
      import("../services/maplibreRuntime").then(m => m.loadMaplibre()).then((ml) => {
        if (!aktiv || !karte.current) return;
        sonnenMarker.current?.remove();
        const el = document.createElement("div");
        el.className = "atlas-sonne-marker";
        el.textContent = "☀️";
        sonnenMarker.current = new ml.Marker({ element: el }).setLngLat([slon, slat]).addTo(map);
      }).catch(() => { /* Marker optional */ });
    };
    zeichne();
    const t = window.setInterval(zeichne, 60000);
    return () => { aktiv = false; window.clearInterval(t); };
  }, [nacht, bereit]);

  /* Auto-Rotation (Google-Earth-Gefühl) — nur wenn eingeschaltet und kein Land fokussiert */
  useEffect(() => {
    if (!bereit || !spin || reduziert) return;
    let raf = 0;
    let aktiv = true;
    const dreh = () => {
      if (!aktiv) return;
      const map = karte.current;
      if (map && !selRef.current && !map.isMoving()) {
        const c = map.getCenter();
        map.setCenter([c.lng + 0.12, c.lat]);
      }
      raf = requestAnimationFrame(dreh);
    };
    raf = requestAnimationFrame(dreh);
    return () => { aktiv = false; cancelAnimationFrame(raf); };
  }, [spin, bereit, reduziert]);

  function waehle(map: MlMap, iso3: string) {
    const land = findeLand(iso3);
    if (!land) return;
    // vorherige Auswahl + Nachbarn zurücksetzen
    if (selRef.current) map.setFeatureState({ source: "welt", id: selRef.current.iso3 }, { sel: false });
    for (const nid of nachbarIds.current) map.setFeatureState({ source: "welt", id: nid }, { nachbar: false });
    map.setFeatureState({ source: "welt", id: iso3 }, { sel: true });
    // Nachbarländer (gleiche Subregion) mitmarkieren
    nachbarIds.current = nachbarn(land, 12).map((n) => n.iso3);
    for (const nid of nachbarIds.current) map.setFeatureState({ source: "welt", id: nid }, { nachbar: true });
    setSel(land);
    // Kamera-Flug zur Hauptstadt (oder zum Länder-Mittelpunkt)
    const ziel: [number, number] = [land.hauptstadtLon ?? land.lon, land.hauptstadtLat ?? land.lat];
    map.flyTo({ center: ziel, zoom: 3.2, duration: 1200, essential: true });
    // Hauptstadt-Marker setzen
    if (land.hauptstadtLon != null && land.hauptstadtLat != null) setCapMarker(map, land);
    else capMarker.current?.remove();
  }

  function flyKontinent(zentrum: [number, number]) {
    karte.current?.flyTo({ center: zentrum, zoom: 2.4, duration: 1200, essential: true });
  }

  function screenshot() {
    const cv = behaelter.current?.querySelector("canvas") as HTMLCanvasElement | null;
    if (!cv) return;
    try {
      const url = cv.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `red-atlas-globus.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch { /* WebGL evtl. „tainted" — dann kein Export */ }
  }

  function zufall() {
    const alle = alleLaender();
    const l = alle[Math.floor(Math.random() * alle.length)];
    if (karte.current && l) { waehle(karte.current, l.iso3); onSelect(l.iso3); }
  }
  function reset() {
    if (!karte.current) return;
    if (selRef.current) karte.current.setFeatureState({ source: "welt", id: selRef.current.iso3 }, { sel: false });
    for (const nid of nachbarIds.current) karte.current.setFeatureState({ source: "welt", id: nid }, { nachbar: false });
    nachbarIds.current = [];
    setSel(null);
    capMarker.current?.remove();
    karte.current.flyTo({ center: [8, 30], zoom: 1.4, duration: 1200, essential: true });
  }

  function setCapMarker(map: MlMap, land: WeltLand) {
    import("../services/maplibreRuntime").then(m => m.loadMaplibre()).then((ml) => {
      capMarker.current?.remove();
      const el = document.createElement("div");
      el.className = "atlas-cap-marker";
      el.innerHTML = `<span class="atlas-cap-dot"></span><span class="atlas-cap-label">${flaggeEmoji(land.iso2)} ${land.hauptstadt ?? ""}</span>`;
      capMarker.current = new ml.Marker({ element: el, anchor: "left" }).setLngLat([land.hauptstadtLon!, land.hauptstadtLat!]).addTo(map);
    }).catch(() => { /* Marker optional */ });
  }

  return (
    <div className="atlas-globus-wrap">
      <div ref={behaelter} className="atlas-globus-canvas" aria-label="3D-Weltkarte" data-e2e="atlas-globus" />
      {!bereit && <div className="atlas-globus-lade">🌍 Globus wird geladen …</div>}

      {/* Suche + Fortschritt (oben links) */}
      <div className="atlas-globus-suche">
        <input
          className="atlas-globus-suchfeld"
          type="search"
          placeholder="🔎 Land oder Hauptstadt …"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && treffer[0]) {
              if (karte.current) waehle(karte.current, treffer[0].iso3);
              onSelect(treffer[0].iso3);
              setSuche("");
            }
          }}
          aria-label="Land suchen"
          data-e2e="atlas-suche"
        />
        {treffer.length > 0 && (
          <ul className="atlas-globus-treffer" role="listbox">
            {treffer.map((l) => (
              <li key={l.iso3}>
                <button
                  role="option"
                  aria-selected={false}
                  onClick={() => { if (karte.current) waehle(karte.current, l.iso3); onSelect(l.iso3); setSuche(""); }}
                >
                  {flaggeEmoji(l.iso2)} {l.name} {l.hauptstadt && <span className="red-muted">· {l.hauptstadt}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="atlas-globus-fortschritt" title="Besuchte / gelernte Länder">
          <span>🧭 {besucht.length}/{gesamt}</span>
          <span>🎓 {gelernt.length}</span>
          {favoriten.length > 0 && <span>★ {favoriten.length}</span>}
        </div>
        <div className="atlas-globus-aktionen">
          <button className="atlas-chip" data-e2e="atlas-zufall" onClick={zufall} title="Zufälliges Land entdecken">🎲 Zufall</button>
          <button className="atlas-chip" onClick={reset} title="Zurück zur ganzen Welt">🌐 Welt</button>
          <button className={`atlas-chip${spin ? " active" : ""}`} aria-pressed={spin} disabled={reduziert} onClick={() => setSpin((s) => !s)} title={reduziert ? "Bewegungsreduktion aktiv — Auto-Rotation deaktiviert" : "Globus drehen"} data-e2e="atlas-drehen">🔄 Drehen</button>
          <button className={`atlas-chip${nacht ? " active" : ""}`} aria-pressed={nacht} onClick={() => setNacht((n) => !n)} title="Tag/Nacht-Schatten (Sonnenstand jetzt)" data-e2e="atlas-nacht">{nacht ? "🌙 Nacht" : "☀️ Tag/Nacht"}</button>
          <button className="atlas-chip" onClick={screenshot} title="Globus als Bild speichern" data-e2e="atlas-screenshot">📸 Bild</button>
        </div>
        <div className="atlas-globus-modi" role="group" aria-label="Einfärbung">
          {([["politisch", "🗂️ Lernstand"], ["kontinent", "🌍 Kontinent"], ["einkommen", "💰 Einkommen"], ["heat", "🔥 Quiz-Stärke"]] as [FaerbeModus, string][]).map(([m, label]) => (
            <button key={m} className={`atlas-chip${modus === m ? " active" : ""}`} onClick={() => setModus(m)} data-e2e={`atlas-modus-${m}`}>{label}</button>
          ))}
          {modus !== "politisch" && (
            <button className={`atlas-chip${cbSafe ? " active" : ""}`} aria-pressed={cbSafe} onClick={() => setCbSafe((c) => !c)} title="Farbenblind-sichere Palette (Okabe-Ito)" data-e2e="atlas-cbsafe">👁️ Kontrast</button>
          )}
        </div>
        <div className="atlas-globus-kontinente" role="group" aria-label="Zu Kontinent fliegen">
          {KONTINENT_ZOOM.map(([name, lon, lat]) => (
            <button key={name as string} className="atlas-chip" onClick={() => flyKontinent([lon as number, lat as number])} data-e2e={`atlas-zoom-${name}`}>{name}</button>
          ))}
        </div>
      </div>

      {hoverName && !sel && <div className="atlas-globus-hover" aria-hidden="true">{hoverName}</div>}
      {modus === "kontinent" && (
        <div className="atlas-globus-legende">
          {Object.keys(KONT_INDEX).map((k) => (
            <span key={k}><i style={{ background: (cbSafe ? KONT_FARBE_CB : KONT_FARBE)[KONT_INDEX[k]] }} />{k}</span>
          ))}
        </div>
      )}
      {modus === "einkommen" && (
        <div className="atlas-globus-legende">
          {[["Hoch (OECD)", 1], ["Hoch", 2], ["Oberes Mittel", 3], ["Unteres Mittel", 4], ["Niedrig", 5]].map(([label, i]) => (
            <span key={label as string}><i style={{ background: (cbSafe ? INC_FARBE_CB : INC_FARBE)[i as number] }} />{label}</span>
          ))}
        </div>
      )}
      {modus === "heat" && (
        <div className="atlas-globus-legende">
          <span><i style={{ background: "#152238" }} />kein Quiz</span>
          <span><i style={{ background: "#e03131" }} />schwach</span>
          <span><i style={{ background: "#f59f00" }} />mittel</span>
          <span><i style={{ background: "#3fb950" }} />stark</span>
        </div>
      )}

      {sel && (
        <div className="atlas-globus-karte" role="dialog" aria-label={`Land ${sel.name}`}>
          <div className="atlas-globus-karte-kopf">
            <span className="atlas-globus-flagge">{flaggeEmoji(sel.iso2)}</span>
            <div>
              <p className="atlas-globus-land">{sel.name}</p>
              {sel.hauptstadt && <p className="red-muted" style={{ margin: 0, fontSize: 13 }}>🏛️ Hauptstadt: <strong>{sel.hauptstadt}</strong></p>}
            </div>
            <button className="atlas-globus-x" onClick={() => { setSel(null); if (karte.current) { karte.current.setFeatureState({ source: "welt", id: sel.iso3 }, { sel: false }); for (const nid of nachbarIds.current) karte.current.setFeatureState({ source: "welt", id: nid }, { nachbar: false }); nachbarIds.current = []; } capMarker.current?.remove(); }} aria-label="Schließen" title="Schließen">✕</button>
          </div>
          <div className="atlas-globus-fakten">
            <span>🌍 {sel.kontinent}</span>
            <span>👥 {formatEinwohner(sel.einwohner)}</span>
            <span>🗺️ {sel.subregion}</span>
          </div>
          <button className="atlas-globus-mehr" data-e2e="atlas-land-mehr" onClick={() => onDetail(sel.iso3)}>📖 Alles über {sel.name}</button>
        </div>
      )}
    </div>
  );
}

function setFeatureStates(map: MlMap, key: string, ids: string[]) {
  if (!map.getSource("welt")) return;
  for (const iso3 of ids) {
    try { map.setFeatureState({ source: "welt", id: iso3 }, { [key]: true }); } catch { /* Land evtl. nicht in 110m */ }
  }
}

/* ---- 3D-Ansichts-Modi: Einfärbung nach Politik/Kontinent/Einkommen ---- */
export type FaerbeModus = "politisch" | "kontinent" | "einkommen" | "heat";
const KONT_INDEX: Record<string, number> = { Afrika: 0, Asien: 1, Europa: 2, Nordamerika: 3, Südamerika: 4, Ozeanien: 5, Antarktis: 6 };
const KONT_FARBE = ["#f59f00", "#e8590c", "#4263eb", "#37b24d", "#ae3ec9", "#0ca678", "#868e96"];
const INC_FARBE: Record<number, string> = { 1: "#2f9e44", 2: "#66a80f", 3: "#f59f00", 4: "#e8590c", 5: "#e03131" };
// Farbenblind-sichere Paletten (Okabe-Ito, AT-046)
const KONT_FARBE_CB = ["#E69F00", "#D55E00", "#0072B2", "#009E73", "#CC79A7", "#56B4E9", "#999999"];
const INC_FARBE_CB: Record<number, string> = { 1: "#009E73", 2: "#56B4E9", 3: "#E69F00", 4: "#D55E00", 5: "#CC79A7" };
// Kontinent-Zoom-Presets (AT-045): [Label, lon, lat]
const KONTINENT_ZOOM: [string, number, number][] = [
  ["🇪🇺 Europa", 15, 54],
  ["🌍 Afrika", 20, 3],
  ["🌏 Asien", 90, 45],
  ["🌎 N-Amerika", -100, 45],
  ["🌎 S-Amerika", -60, -15],
  ["🌏 Ozeanien", 140, -25],
];

/** Feature-State kidx (Kontinent 0–6) + iidx (Einkommen 1–5) für alle Länder setzen. */
function setThemenStates(map: MlMap) {
  if (!map.getSource("welt")) return;
  for (const l of alleLaender()) {
    const kidx = KONT_INDEX[l.kontinent] ?? 6;
    const iidx = Number((l.einkommen || "").match(/^(\d)/)?.[1] ?? 3);
    try { map.setFeatureState({ source: "welt", id: l.iso3 }, { kidx, iidx }); } catch { /* fehlt evtl. */ }
  }
}

/** Quiz-Stärke je Land als feature-state „qratio" (0–1) für den Heat-Modus. */
function setQratioStates(map: MlMap, quiz: Record<string, { richtig: number; gesamt: number }>) {
  if (!map.getSource("welt")) return;
  for (const [iso3, q] of Object.entries(quiz)) {
    if (!q || q.gesamt <= 0) continue;
    try { map.setFeatureState({ source: "welt", id: iso3 }, { qratio: q.richtig / q.gesamt }); } catch { /* fehlt evtl. */ }
  }
}

/** fill-color-Ausdruck je Modus (Auswahl/Hover bleiben immer sichtbar). */
function faerbeExpr(modus: FaerbeModus, cb = false): unknown {
  const overlay = (rest: unknown): unknown => [
    "case",
    ["boolean", ["feature-state", "sel"], false], "#38bdf8",
    ["boolean", ["feature-state", "hover"], false], "#7db8ff",
    ["boolean", ["feature-state", "nachbar"], false], "#2a5a8c",
    rest,
  ];
  if (modus === "kontinent") {
    const palette = cb ? KONT_FARBE_CB : KONT_FARBE;
    const match: unknown[] = ["match", ["to-number", ["feature-state", "kidx"], 6]];
    palette.forEach((f, i) => match.push(i, f));
    match.push("#152238");
    return overlay(match);
  }
  if (modus === "einkommen") {
    const palette = cb ? INC_FARBE_CB : INC_FARBE;
    const match: unknown[] = ["match", ["to-number", ["feature-state", "iidx"], 3]];
    for (const [k, v] of Object.entries(palette)) match.push(Number(k), v);
    match.push("#495057");
    return overlay(match);
  }
  if (modus === "heat") {
    // Quiz-Stärke: qratio -1 (kein Quiz) → dunkel; 0→rot, 0.5→gelb, 1→grün.
    return overlay([
      "case",
      ["<", ["to-number", ["feature-state", "qratio"], -1], 0], "#152238",
      ["interpolate", ["linear"], ["to-number", ["feature-state", "qratio"], 0], 0, "#e03131", 0.5, "#f59f00", 1, "#3fb950"],
    ]);
  }
  // politisch (Standard): Lernstand-Färbung
  return [
    "case",
    ["boolean", ["feature-state", "sel"], false], "#38bdf8",
    ["boolean", ["feature-state", "favorit"], false], "#e8b339",
    ["boolean", ["feature-state", "gelernt"], false], "#3fb950",
    ["boolean", ["feature-state", "besucht"], false], "#5e6ad2",
    ["boolean", ["feature-state", "nachbar"], false], "#2a5a8c",
    ["boolean", ["feature-state", "hover"], false], "#24406b",
    "#152238",
  ];
}
