import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseFavStations, toggleFavStation } from "../services/AtlasService";
import { liveAbfahrten, naheStationen, type LiveStation } from "../services/TransportApi";
import type { AtlasAbfahrt } from "../types/atlasTypes";
import { AtlasNaeheKarte } from "./AtlasNaeheKarte";

/* ============================================================
 * RED Atlas — „In der Nähe" (wie die SBB-App):
 * erkennt den Standort (Geolocation API, nur auf Knopfdruck) und
 * zeigt die nächsten Haltestellen der GANZEN Schweiz (Bus/Tram/
 * Zug) über transport.opendata.ch, sortiert nach Distanz.
 * Datenschutz: Der Standort wird NUR an die ÖV-API gesendet, um
 * nahe Stationen zu finden — nichts wird gespeichert.
 * ============================================================ */

type Status = "idle" | "laedt" | "ok" | "kein_geo" | "verweigert" | "fehler";

function distanzText(m?: number): string {
  if (m == null) return "";
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

export function AtlasNaehe({ onLiveStation, onRoute, showToast }: { onLiveStation: (s: LiveStation) => void; onRoute?: (stationName: string) => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const favs = leseFavStations(db);
  const [status, setStatus] = useState<Status>("idle");
  const [stationen, setStationen] = useState<LiveStation[]>([]);
  const [ort, setOrt] = useState<{ lat: number; lon: number } | null>(null);
  const oeffneName = (name: string) => onLiveStation({ id: name, name, lon: 0, lat: 0 });

  const suchen = () => {
    if (!("geolocation" in navigator)) { setStatus("kein_geo"); return; }
    setStatus("laedt");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setOrt({ lat, lon });
        try {
          const res = await naheStationen(lat, lon);
          setStationen(res);
          setStatus("ok");
          if (!res.length) showToast("Keine Haltestellen in der Nähe gefunden.");
        } catch {
          setStatus("fehler");
        }
      },
      (err) => {
        setStatus(err.code === err.PERMISSION_DENIED ? "verweigert" : "fehler");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <div className="atlas-naehe">
      <div className="atlas-land-kopf">
        <h2 className="atlas-land-name">📍 In der Nähe</h2>
        <button className="red-btn" onClick={suchen} data-e2e="atlas-naehe-suchen">
          {status === "laedt" ? "📡 Suche …" : "📍 Standort verwenden"}
        </button>
      </div>
      <p className="red-muted" style={{ marginTop: -6 }}>
        Findet die nächsten Bus-, Tram- und Bahnhaltestellen der ganzen Schweiz. Dein
        Standort wird nur an die ÖV-Datenquelle gesendet, um nahe Stationen zu finden.
      </p>

      {favs.length > 0 && (
        <div className="atlas-fav-reihe" aria-label="Favoriten-Haltestellen">
          <span className="atlas-fav-titel">⭐ Favoriten</span>
          {favs.map((n) => (
            <span key={n} className="atlas-wunsch-chip">
              <button className="atlas-chip" onClick={() => oeffneName(n)} data-e2e="atlas-fav-station">🚉 {n}</button>
              <button className="atlas-wunsch-x" onClick={() => update(toggleFavStation(n))} title="Aus Favoriten entfernen" aria-label={`${n} aus Favoriten entfernen`}>✕</button>
            </span>
          ))}
        </div>
      )}

      {status === "kein_geo" && <p className="atlas-hinweis">⚠️ Dieses Gerät/Browser unterstützt keine Standortbestimmung.</p>}
      {status === "verweigert" && <p className="atlas-hinweis">🔒 Standortzugriff wurde abgelehnt. Erlaube ihn in den Browser-Einstellungen und versuche es erneut.</p>}
      {status === "fehler" && <p className="atlas-hinweis">⚠️ Standort oder ÖV-Daten aktuell nicht verfügbar (offline?). Nutze die Stations-Suche im ÖV-Bereich.</p>}

      {status === "ok" && (
        <>
          {ort && <p className="red-muted" style={{ fontSize: 12 }}>Standort erkannt ({ort.lat.toFixed(3)}, {ort.lon.toFixed(3)}) · {stationen.length} Haltestellen</p>}
          {ort && stationen.length > 0 && <AtlasNaeheKarte ort={ort} stationen={stationen} onLiveStation={onLiveStation} />}
          <ul className="atlas-naehe-liste">
            {stationen.map((s) => (
              <NaeheStation key={s.id} station={s} onVoll={() => onLiveStation(s)} onRoute={onRoute ? () => onRoute(s.name) : undefined}
                istFav={favs.includes(s.name)} onFav={() => { update(toggleFavStation(s.name)); showToast(favs.includes(s.name) ? "Favorit entfernt" : `⭐ ${s.name} gespeichert`); }} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/* Aufklappbare Haltestelle: tippen → nächste Live-Abfahrten inline (wie SBB-App). */
function NaeheStation({ station, onVoll, onRoute, istFav, onFav }: { station: LiveStation; onVoll: () => void; onRoute?: () => void; istFav?: boolean; onFav?: () => void }) {
  const [offen, setOffen] = useState(false);
  const [abf, setAbf] = useState<AtlasAbfahrt[] | null>(null);
  const [status, setStatus] = useState<"" | "laedt" | "fehler" | "leer">("");

  const umschalten = async () => {
    const neu = !offen;
    setOffen(neu);
    if (neu && abf === null) {
      setStatus("laedt");
      try {
        const res = await liveAbfahrten(station.name, 6);
        setAbf(res);
        setStatus(res.length ? "" : "leer");
      } catch {
        setStatus("fehler");
      }
    }
  };

  return (
    <li className="atlas-naehe-item">
      <div className="atlas-naehe-kopf">
        {onFav && (
          <button className={`atlas-naehe-stern${istFav ? " active" : ""}`} onClick={onFav} aria-pressed={!!istFav} aria-label={istFav ? "Favorit entfernen" : "Als Favorit speichern"} data-e2e="atlas-naehe-fav">{istFav ? "⭐" : "☆"}</button>
        )}
        <button className="atlas-naehe-zeile" onClick={umschalten} aria-expanded={offen} data-e2e="atlas-naehe-station">
          <span className="atlas-naehe-pin" aria-hidden="true">🚏</span>
          <span className="atlas-naehe-name">{station.name}</span>
          <span className="atlas-naehe-dist">{distanzText(station.distanzM)}</span>
          <span className="atlas-naehe-pfeil">{offen ? "▲" : "▼ Abfahrten"}</span>
        </button>
      </div>
      {offen && (
        <div className="atlas-naehe-abf" data-e2e="atlas-naehe-abfahrten">
          {status === "laedt" && <p className="red-muted">📡 Abfahrten laden …</p>}
          {status === "fehler" && <p className="red-muted">⚠️ Abfahrten nicht erreichbar (offline?).</p>}
          {status === "leer" && <p className="red-muted">Keine Abfahrten.</p>}
          {abf?.map((a, i) => (
            <div key={i} className="atlas-abf-zeile">
              <span className="atlas-abf-linie" style={{ background: a.farbe }}>{a.linieName}</span>
              <span className="atlas-abf-ziel">{a.ziel}</span>
              {a.gleis && <span className="atlas-abf-gleis">Gl. {a.gleis}</span>}
              <span className={`atlas-abf-min${a.status === "verspaetet" ? " spaet" : ""}`}>{a.inMin === 0 ? "jetzt" : `${a.inMin}′`}</span>
            </div>
          ))}
          <div className="atlas-naehe-aktionen">
            {abf && abf.length > 0 && <button className="atlas-chip" onClick={onVoll}>Volle Tafel →</button>}
            {onRoute && <button className="atlas-chip" data-e2e="atlas-naehe-route" onClick={onRoute}>🧭 Route von hier</button>}
          </div>
        </div>
      )}
    </li>
  );
}
