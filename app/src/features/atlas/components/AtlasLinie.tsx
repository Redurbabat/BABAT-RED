import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../components/red-os/RedOsUi";
import { findeLinie, leseAtlas, stationenVon, toggleFavorit } from "../services/AtlasService";
import { findeRosterLinie } from "../data/bvbLinien";
import { ladeOsmStrecke, osmPunkte, type OsmStrecke } from "../services/OverpassApi";
import { useLiveAbfahrten } from "../hooks/useLiveAbfahrten";
import type { LinienTyp } from "../types/atlasTypes";

/* RED Atlas — eigene Seite pro Linie (Nutzer-Vision „hochwertigste Lösung"):
 * Farbe, komplette Strecke + Haltestellen, Umsteigemöglichkeiten, Live-
 * Abfahrten der Endhaltestelle, Favorit, Karten-Highlight. Slots für
 * Live-Position/Verspätungsmeldungen sind als Ausbaustufe gekennzeichnet. */
export function AtlasLinie({ nr, onZurueck, onStation, onKarte }: {
  nr: string;
  onZurueck: () => void;
  onStation: (id: string) => void;
  onKarte: (linieId: string) => void;
}) {
  const [db, update] = useDB();
  const roster = findeRosterLinie(nr);
  const linie = roster?.linie;
  const favId = `linie-${nr}`;
  const favorit = leseAtlas(db).favoriten.includes(favId);
  const halte = linie ? stationenVon(linie) : [];
  const startName = halte[0]?.name ?? "";
  const { daten: live, status } = useLiveAbfahrten(startName, leseAtlas(db).liveDaten && !!startName);

  // Echte OSM-Strecke + offizielle Farbe (Browser-Fetch, opt-in).
  const [osm, setOsm] = useState<OsmStrecke | null>(null);
  const [osmStatus, setOsmStatus] = useState<"" | "laedt" | "fehler">("");
  const [osmFehler, setOsmFehler] = useState("");
  const osmLaden = async () => {
    if (!roster) return;
    setOsmStatus("laedt");
    setOsmFehler("");
    try {
      setOsm(await ladeOsmStrecke(roster.typ as LinienTyp, nr));
      setOsmStatus("");
    } catch (e) {
      setOsmStatus("fehler");
      setOsmFehler(e instanceof Error ? e.message : "OSM nicht erreichbar.");
    }
  };

  const farbe = osm?.farbe ?? roster?.farbe ?? "#868e96";
  const ico = roster?.typ === "tram" ? "🚋" : roster?.typ === "bus" ? "🚌" : "🚆";
  // Umsteigemöglichkeiten: andere Linien an den Halten dieser Linie.
  const umstieg = new Set<string>();
  halte.forEach((h) => h.linien.forEach((lid) => { if (lid !== linie?.id) umstieg.add(lid); }));
  const umstiegLinien = [...umstieg].map(findeLinie).filter((l): l is NonNullable<typeof l> => !!l);

  return (
    <div className="atlas-stack">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <RedButton onClick={onZurueck}>← Zurück</RedButton>
        <span className="atlas-linien-badge" style={{ background: farbe, fontSize: 15, padding: "3px 11px" }}>{ico} {nr}</span>
        <h2 style={{ margin: 0 }}>{linie ? `${linie.von} → ${linie.nach}` : `Linie ${nr}`}</h2>
        <RedButton onClick={() => update(toggleFavorit(favId))}>{favorit ? "★ Favorit" : "☆ Merken"}</RedButton>
      </div>

      {linie ? (
        <>
          <RedPanel eyebrow="🚏 Strecke" title={`${halte.length} Haltestellen · alle ${linie.taktMin} min`}>
            <div className="atlas-linien-strang" style={{ borderColor: farbe }}>
              {halte.map((s) => (
                <button key={s.id} className="atlas-strang-halt" onClick={() => onStation(s.id)}>
                  <span className="atlas-strang-punkt" style={{ background: farbe }} />
                  {s.name}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 10 }}>
              <RedButton onClick={() => onKarte(linie.id)}>🗺️ Route auf der Karte</RedButton>
            </div>
          </RedPanel>

          <RedPanel eyebrow={status === "live" ? "⏱ Live-Abfahrten · 📡 LIVE" : "⏱ Abfahrten"} title={`ab ${startName}`}>
            {live && live.length ? (
              <div className="atlas-abfahrten">
                {live.slice(0, 6).map((a, i) => (
                  <div key={`${a.linieId}-${i}`} className="atlas-abfahrt-zeile">
                    <span className="atlas-linien-badge" style={{ background: a.farbe }}>{a.linieName}</span>
                    <span className="atlas-abfahrt-ziel">{a.ziel}</span>
                    {a.gleis && <span className="atlas-gleis-chip">Gl. {a.gleis}</span>}
                    <span className={`atlas-abfahrt-zeit${a.status === "verspaetet" ? " spaet" : ""}`}>{a.inMin}′</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="red-muted">{status === "laedt" ? "📡 Live-Abfahrten werden geladen…" : "Live-Abfahrten hier verfügbar, sobald Live-Daten an sind."}</p>
            )}
          </RedPanel>

          {umstiegLinien.length > 0 && (
            <RedPanel eyebrow="🔀 Umsteigen" title="Anschlusslinien entlang der Strecke">
              <div className="atlas-layerbar">
                {umstiegLinien.map((l) => (
                  <span key={l.id} className="atlas-layer-chip active" style={{ borderColor: l.farbe }}>
                    {l.typ === "tram" ? "🚊" : l.typ === "bus" ? "🚌" : "🚆"} {l.name}
                  </span>
                ))}
              </div>
            </RedPanel>
          )}
        </>
      ) : (
        <RedPanel eyebrow="Strecke" title="Streckendaten folgen">
          <p className="red-muted">
            Die vollständige Strecke &amp; Haltestellen dieser Linie kommen mit dem GTFS-Ausbau
            (opentransportdata.swiss). Live-Abfahrten jeder Haltestelle findest du schon jetzt
            über die <strong>Stations-Suche</strong> im ÖV-Bereich.
          </p>
        </RedPanel>
      )}

      <RedPanel eyebrow="🗺 Echte Strecke & Farbe" title="Aus OpenStreetMap laden">
        <p className="red-muted" style={{ fontSize: 13 }}>
          Lädt die echte Streckengeometrie und die <strong>offizielle Linienfarbe</strong> (colour-Tag)
          direkt aus OpenStreetMap — sofern diese Linie dort erfasst ist.
        </p>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <RedButton tone="primary" onClick={osmLaden} disabled={osmStatus === "laedt"}>
            {osmStatus === "laedt" ? "🛰️ Lädt…" : osm ? "↻ Neu laden" : "🗺 Echte Daten laden"}
          </RedButton>
          {osm?.farbe && (
            <span className="atlas-live-badge" style={{ fontSize: 12 }}>
              🎨 Offizielle Farbe: <span style={{ background: osm.farbe, color: "#0b1220", padding: "1px 8px", borderRadius: 6, fontWeight: 700 }}>{osm.farbe}</span>
            </span>
          )}
        </div>
        {osmStatus === "fehler" && <p className="red-muted" style={{ marginTop: 8 }}>⚠️ {osmFehler}</p>}
        {osm && <OsmVorschau strecke={osm} farbe={farbe} />}
        {osm && <p className="red-muted" style={{ fontSize: 11, marginTop: 6 }}>© OpenStreetMap contributors {osm.quelleName ? `· ${osm.quelleName}` : ""}</p>}
      </RedPanel>

      <RedPanel eyebrow="Ausbaustufe" title="Kommt für diese Linie">
        <div className="atlas-layerbar">
          <span className="atlas-layer-chip">📍 Live-Position (folgt)</span>
          <span className="atlas-layer-chip">🔔 Verspätungs-Meldungen (folgt)</span>
          <span className="atlas-layer-chip">📅 Fahrplan-Export (folgt)</span>
        </div>
      </RedPanel>
    </div>
  );
}

/* Inline-SVG der echten OSM-Streckengeometrie (lokale Projektion auf die
 * Bounding-Box der Wegpunkte — reine Vorschau, keine Karte). */
function OsmVorschau({ strecke, farbe }: { strecke: OsmStrecke; farbe: string }) {
  const pts = osmPunkte(strecke);
  if (pts.length < 2) return null;
  let minX = pts[0][0], maxX = pts[0][0], minY = pts[0][1], maxY = pts[0][1];
  for (const [x, y] of pts) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const W = 320, H = 150, pad = 10;
  const sx = (maxX - minX) || 1e-6, sy = (maxY - minY) || 1e-6;
  const proj = (x: number, y: number): [number, number] => [
    pad + ((x - minX) / sx) * (W - 2 * pad),
    // y invertieren (lat wächst nach oben)
    pad + (1 - (y - minY) / sy) * (H - 2 * pad),
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="atlas-osm-preview" role="img" aria-label="Echte Streckengeometrie aus OpenStreetMap">
      {strecke.segmente.map((seg, i) => (
        <polyline
          key={i}
          points={seg.map(([x, y]) => proj(x, y).join(",")).join(" ")}
          fill="none"
          stroke={farbe}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
