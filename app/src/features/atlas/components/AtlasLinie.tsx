import { useDB } from "../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../components/red-os/RedOsUi";
import { findeLinie, leseAtlas, stationenVon, toggleFavorit } from "../services/AtlasService";
import { findeRosterLinie } from "../data/bvbLinien";
import { useLiveAbfahrten } from "../hooks/useLiveAbfahrten";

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

  const ico = roster?.typ === "tram" ? "🚋" : roster?.typ === "bus" ? "🚌" : "🚆";
  // Umsteigemöglichkeiten: andere Linien an den Halten dieser Linie.
  const umstieg = new Set<string>();
  halte.forEach((h) => h.linien.forEach((lid) => { if (lid !== linie?.id) umstieg.add(lid); }));
  const umstiegLinien = [...umstieg].map(findeLinie).filter((l): l is NonNullable<typeof l> => !!l);

  return (
    <div className="atlas-stack">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <RedButton onClick={onZurueck}>← Zurück</RedButton>
        <span className="atlas-linien-badge" style={{ background: roster?.farbe ?? "#868e96", fontSize: 15, padding: "3px 11px" }}>{ico} {nr}</span>
        <h2 style={{ margin: 0 }}>{linie ? `${linie.von} → ${linie.nach}` : `Linie ${nr}`}</h2>
        <RedButton onClick={() => update(toggleFavorit(favId))}>{favorit ? "★ Favorit" : "☆ Merken"}</RedButton>
      </div>

      {linie ? (
        <>
          <RedPanel eyebrow="🚏 Strecke" title={`${halte.length} Haltestellen · alle ${linie.taktMin} min`}>
            <div className="atlas-linien-strang" style={{ borderColor: roster?.farbe }}>
              {halte.map((s) => (
                <button key={s.id} className="atlas-strang-halt" onClick={() => onStation(s.id)}>
                  <span className="atlas-strang-punkt" style={{ background: roster?.farbe }} />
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
                    {a.gleis && <span className="red-muted">Gleis {a.gleis}</span>}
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

      <RedPanel eyebrow="Ausbaustufe" title="Kommt für diese Linie">
        <div className="atlas-layerbar">
          <span className="atlas-layer-chip">📍 Live-Position (folgt)</span>
          <span className="atlas-layer-chip">🔔 Verspätungs-Meldungen (folgt)</span>
          <span className="atlas-layer-chip">📅 Fahrplan-Export (folgt)</span>
          <span className="atlas-layer-chip">🎨 offizielle Linienfarbe via GTFS (folgt)</span>
        </div>
      </RedPanel>
    </div>
  );
}
