import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseAtlas, setLiveDaten } from "../services/AtlasService";
import type { LiveStation } from "../services/TransportApi";
import { AtlasDashboard } from "./AtlasDashboard";
import { AtlasMap } from "./AtlasMap";
import { AtlasPlaces } from "./AtlasPlaces";
import { AtlasLinie } from "./AtlasLinie";
import { AtlasRoutePlanner } from "./AtlasRoutePlanner";
import { AtlasRouten } from "./AtlasRouten";
import { AtlasSchweiz } from "./AtlasSchweiz";
import { AtlasShops } from "./AtlasShops";
import { AtlasStations } from "./AtlasStations";
import { AtlasTransit } from "./AtlasTransit";

/* ============================================================
 * RED Atlas — Space-Shell (Phase 1). Eigene Sidebar mit Unter-
 * bereichen (Muster wie ElektrikerView-Modes): ein Router-Tab
 * "atlas", die Feinnavigation lebt hier im Modul.
 * ============================================================ */

export type AtlasBereich = "dashboard" | "karte" | "transit" | "station" | "linie" | "route" | "routen" | "orte" | "laeden" | "schweiz";

const BEREICHE: { id: AtlasBereich; label: string; ico: string }[] = [
  { id: "dashboard", label: "Übersicht", ico: "🧭" },
  { id: "karte", label: "Karte", ico: "🗺️" },
  { id: "transit", label: "ÖV & Linien", ico: "🚊" },
  { id: "route", label: "Route planen", ico: "🧭" },
  { id: "routen", label: "Health Routes", ico: "❤️" },
  { id: "station", label: "Basel SBB", ico: "🚉" },
  { id: "orte", label: "Orte", ico: "📍" },
  { id: "laeden", label: "Läden", ico: "🛒" },
  { id: "schweiz", label: "Schweiz", ico: "🇨🇭" },
];

/* 📁 Apple/Notion-Prinzip (Nutzer-Entscheid): die 5 wichtigsten Karten offen,
 * der Rest hinter „▼ Weitere Karten (n)" — Zustand wird gemerkt. */
const SICHTBARE_KARTEN = 5;

export function AtlasPage({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const liveDaten = leseAtlas(db).liveDaten;
  const [bereich, setBereich] = useState<AtlasBereich>("dashboard");
  const [mehrKarten, setMehrKarten] = useState(() => {
    try { return localStorage.getItem("redOs.klapp.atlas.mehr") === "1"; } catch { return false; }
  });
  const [stationId, setStationId] = useState("bs_bahnhofsbb");
  const [liveStationName, setLiveStationName] = useState<string | null>(null);
  const [linieNr, setLinieNr] = useState<string>("8");
  const [healthRouteId, setHealthRouteId] = useState<string | null>(null);

  const openStation = (id: string) => {
    setStationId(id);
    setLiveStationName(null); // statische Station → kein Live-Override
    setBereich("station");
  };

  const openLiveStation = (s: LiveStation) => {
    setLiveStationName(s.name);
    setBereich("station");
  };

  const openLinie = (nr: string) => {
    setLinieNr(nr);
    setBereich("linie");
  };

  const zeigeRouteAufKarte = (routeId: string) => {
    setHealthRouteId(routeId);
    setBereich("karte");
  };

  return (
    <div className="atlas-shell">
      <aside className="atlas-sidebar" aria-label="RED Atlas Bereiche">
        <p className="atlas-sidebar-titel">🗺️ RED Atlas</p>
        {BEREICHE.slice(0, SICHTBARE_KARTEN).map((b) => (
          <button
            key={b.id}
            className={`atlas-nav-btn${bereich === b.id ? " active" : ""}`}
            onClick={() => setBereich(b.id)}
          >
            <span aria-hidden="true">{b.ico}</span> {b.label}
          </button>
        ))}
        {(mehrKarten || BEREICHE.slice(SICHTBARE_KARTEN).some((b) => b.id === bereich)) &&
          BEREICHE.slice(SICHTBARE_KARTEN).map((b) => (
            <button
              key={b.id}
              className={`atlas-nav-btn${bereich === b.id ? " active" : ""}`}
              onClick={() => setBereich(b.id)}
            >
              <span aria-hidden="true">{b.ico}</span> {b.label}
            </button>
          ))}
        <button
          className="klapp-weitere"
          aria-expanded={mehrKarten}
          onClick={() => {
            setMehrKarten(!mehrKarten);
            try { localStorage.setItem("redOs.klapp.atlas.mehr", mehrKarten ? "0" : "1"); } catch { /* egal */ }
          }}
        >
          {mehrKarten ? "▲ Weniger anzeigen" : `▼ Weitere Karten (${BEREICHE.length - SICHTBARE_KARTEN})`}
        </button>
        <button
          className={`atlas-layer-chip${liveDaten ? " active" : ""}`}
          style={{ marginTop: 8 }}
          aria-pressed={liveDaten}
          title="Echte ÖV-Daten von transport.opendata.ch (es werden nur Stationsnamen gesendet)"
          onClick={() => {
            update(setLiveDaten(!liveDaten));
            showToast(liveDaten ? "📡 Live-Daten aus — Mock-Fahrplan aktiv." : "📡 Live-Daten an.");
          }}
        >
          📡 Live-Daten {liveDaten ? "an" : "aus"}
        </button>
        <p className="red-muted atlas-sidebar-fuss">Schweiz · Basel · Phase 6 (Live-Suche ganz CH)</p>
      </aside>
      <div className="atlas-inhalt">
        {bereich === "dashboard" && <AtlasDashboard onBereich={setBereich} onStation={openStation} />}
        {bereich === "karte" && <AtlasMap onStation={openStation} healthRouteId={healthRouteId} />}
        {bereich === "transit" && <AtlasTransit onStation={openStation} onLiveStation={openLiveStation} onLinie={openLinie} />}
        {bereich === "station" && <AtlasStations stationId={stationId} liveName={liveStationName} onZurueck={() => setBereich("transit")} onStation={openStation} />}
        {bereich === "linie" && <AtlasLinie nr={linieNr} onZurueck={() => setBereich("transit")} onStation={openStation} onKarte={() => setBereich("karte")} />}
        {bereich === "route" && <AtlasRoutePlanner showToast={showToast} />}
        {bereich === "routen" && <AtlasRouten onKarte={zeigeRouteAufKarte} />}
        {bereich === "orte" && <AtlasPlaces showToast={showToast} onRoute={() => setBereich("route")} />}
        {bereich === "laeden" && <AtlasShops onStation={openStation} />}
        {bereich === "schweiz" && <AtlasSchweiz onKarte={() => setBereich("karte")} />}
      </div>
    </div>
  );
}
