import { useState } from "react";
import { naheStationen, type LiveStation } from "../services/TransportApi";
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

export function AtlasNaehe({ onLiveStation, showToast }: { onLiveStation: (s: LiveStation) => void; showToast: (msg: string) => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [stationen, setStationen] = useState<LiveStation[]>([]);
  const [ort, setOrt] = useState<{ lat: number; lon: number } | null>(null);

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

      {status === "kein_geo" && <p className="atlas-hinweis">⚠️ Dieses Gerät/Browser unterstützt keine Standortbestimmung.</p>}
      {status === "verweigert" && <p className="atlas-hinweis">🔒 Standortzugriff wurde abgelehnt. Erlaube ihn in den Browser-Einstellungen und versuche es erneut.</p>}
      {status === "fehler" && <p className="atlas-hinweis">⚠️ Standort oder ÖV-Daten aktuell nicht verfügbar (offline?). Nutze die Stations-Suche im ÖV-Bereich.</p>}

      {status === "ok" && (
        <>
          {ort && <p className="red-muted" style={{ fontSize: 12 }}>Standort erkannt ({ort.lat.toFixed(3)}, {ort.lon.toFixed(3)}) · {stationen.length} Haltestellen</p>}
          {ort && stationen.length > 0 && <AtlasNaeheKarte ort={ort} stationen={stationen} onLiveStation={onLiveStation} />}
          <ul className="atlas-naehe-liste">
            {stationen.map((s) => (
              <li key={s.id}>
                <button className="atlas-naehe-zeile" onClick={() => onLiveStation(s)} data-e2e="atlas-naehe-station">
                  <span className="atlas-naehe-pin" aria-hidden="true">🚏</span>
                  <span className="atlas-naehe-name">{s.name}</span>
                  <span className="atlas-naehe-dist">{distanzText(s.distanzM)}</span>
                  <span className="atlas-naehe-pfeil">Abfahrten →</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
