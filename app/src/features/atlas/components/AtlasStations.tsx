import { useDB } from "../../../hooks/useDB";
import { RedButton, RedPanel } from "../../../components/red-os/RedOsUi";
import { abfahrten, findeLinie, findeStation, leseAtlas, toggleFavorit } from "../services/AtlasService";
import { useLiveAbfahrten } from "../hooks/useLiveAbfahrten";

const STATUS_TEXT = {
  live: "📡 LIVE · transport.opendata.ch · Auto-Refresh 60 s",
  laedt: "📡 Live-Abfahrten werden geladen…",
  fallback: "⚠️ Live-Daten nicht erreichbar — Mock-Fahrplan wird gezeigt.",
  aus: "Mock-Fahrplan (Live-Daten im Atlas ausgeschaltet).",
} as const;

/* RED Atlas — Stations-Detail (z. B. Basel SBB): Abfahrten mit Gleis,
 * Tram-/Bus-Anschlüsse, Services (Shops/WC/Velostation) als UI. */
export function AtlasStations({ stationId, onZurueck, onStation }: {
  stationId: string;
  onZurueck: () => void;
  onStation: (id: string) => void;
}) {
  const [db, update] = useDB();
  const station = findeStation(stationId);
  const { daten: live, status } = useLiveAbfahrten(station?.name ?? "", leseAtlas(db).liveDaten && !!station);
  if (!station) {
    return (
      <div className="atlas-stack">
        <RedButton onClick={onZurueck}>← Zurück</RedButton>
        <p className="red-muted">Station nicht gefunden.</p>
      </div>
    );
  }

  const liste = live ?? abfahrten(station.id, new Date(), 2).slice(0, 10);
  const favorit = leseAtlas(db).favoriten.includes(station.id);
  const anschluesse = station.linien
    .map(findeLinie)
    .filter((l): l is NonNullable<typeof l> => !!l && (l.typ === "tram" || l.typ === "bus"));

  return (
    <div className="atlas-stack">
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <RedButton onClick={onZurueck}>← Zurück</RedButton>
        <h2 style={{ margin: 0 }}>🚉 {station.name}</h2>
        <RedButton onClick={() => update(toggleFavorit(station.id))}>
          {favorit ? "★ Favorit" : "☆ Merken"}
        </RedButton>
      </div>
      <p className="red-muted" style={{ margin: 0 }}>
        {station.stadt}{station.gleise ? ` · ${station.gleise} Gleise` : ""} · {station.linien.length} Linien
      </p>

      <RedPanel eyebrow="Abfahrten" title="Nächste Verbindungen">
        <p className={status === "live" ? "atlas-live-badge" : "red-muted"} style={{ fontSize: 12, marginBottom: 8 }}>
          {STATUS_TEXT[status]}
        </p>
        <div className="atlas-abfahrten">
          {liste.map((a, i) => (
            <div key={`${a.linieId}-${i}`} className="atlas-abfahrt-zeile">
              <span className="atlas-linien-badge" style={{ background: a.farbe }}>{a.linieName}</span>
              <span className="atlas-abfahrt-ziel">{a.ziel}</span>
              {a.gleis && <span className="red-muted">Gleis {a.gleis}</span>}
              <span className={`atlas-abfahrt-zeit${a.status === "verspaetet" ? " spaet" : ""}`}>
                {a.inMin}′{a.status === "verspaetet" ? ` (+${a.verspaetungMin})` : ""}
              </span>
            </div>
          ))}
        </div>
      </RedPanel>

      {anschluesse.length > 0 && (
        <RedPanel eyebrow="Anschlüsse" title="Tram & Bus ab hier">
          <div className="atlas-layerbar">
            {anschluesse.map((l) => (
              <span key={l.id} className="atlas-layer-chip active" style={{ borderColor: l.farbe }}>
                {l.typ === "tram" ? "🚊" : "🚌"} {l.name} → {l.nach}
              </span>
            ))}
          </div>
        </RedPanel>
      )}

      {station.services && (
        <RedPanel eyebrow="Im Bahnhof" title="Services">
          <div className="atlas-stationen-raster">
            {station.services.map((s) => (
              <div key={s} className="atlas-station-karte" style={{ cursor: "default" }}>{s}</div>
            ))}
          </div>
        </RedPanel>
      )}

      {station.id === "bs_bahnhofsbb" && (
        <RedPanel eyebrow="Direkt" title="Weitere Bahnhöfe">
          <button className="red-list-row" onClick={() => onStation("bs_badischer")}>
            <span>🚉</span><strong>Badischer Bahnhof öffnen</strong>
          </button>
          <button className="red-list-row" onClick={() => onStation("zuerich_hb")}>
            <span>🚆</span><strong>Zürich HB (IC 3, ~53 min)</strong>
          </button>
        </RedPanel>
      )}
    </div>
  );
}
