import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseAtlas, setLiveDaten } from "../services/AtlasService";
import { leseWelt, markiereBesucht, merkeVerlauf } from "../services/WeltService";
import type { LiveStation } from "../services/TransportApi";
import { AtlasGlobus } from "./AtlasGlobus";
import { AtlasLand } from "./AtlasLand";
import { AtlasWeltQuiz } from "./AtlasWeltQuiz";
import { AtlasEntdecken } from "./AtlasEntdecken";
import { AtlasVergleich } from "./AtlasVergleich";
import { AtlasStatistik } from "./AtlasStatistik";
import { AtlasPruefung } from "./AtlasPruefung";
import { AtlasNaehe } from "./AtlasNaehe";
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

export type AtlasBereich = "dashboard" | "welt" | "land" | "weltquiz" | "entdecken" | "vergleich" | "statistik" | "pruefung" | "karte" | "naehe" | "transit" | "station" | "linie" | "route" | "routen" | "orte" | "laeden" | "schweiz";

const BEREICHE: { id: AtlasBereich; label: string; ico: string }[] = [
  { id: "dashboard", label: "Übersicht", ico: "🧭" },
  { id: "welt", label: "Welt (3D)", ico: "🌍" },
  { id: "weltquiz", label: "Welt-Quiz", ico: "🎓" },
  { id: "entdecken", label: "Entdecken", ico: "🏆" },
  { id: "vergleich", label: "Vergleich", ico: "⚖️" },
  { id: "statistik", label: "Statistik", ico: "📊" },
  { id: "pruefung", label: "Prüfung", ico: "🎓" },
  { id: "naehe", label: "In der Nähe", ico: "📍" },
  { id: "karte", label: "Karte", ico: "🗺️" },
  { id: "transit", label: "ÖV & Linien", ico: "🚊" },
  { id: "station", label: "Basel SBB", ico: "🚉" },
  { id: "route", label: "Route planen", ico: "🧭" },
  { id: "routen", label: "Health Routes", ico: "❤️" },
  { id: "orte", label: "Orte", ico: "📍" },
  { id: "laeden", label: "Läden", ico: "🛒" },
  { id: "schweiz", label: "Schweiz", ico: "🇨🇭" },
];

export function AtlasPage({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const liveDaten = leseAtlas(db).liveDaten;
  const [bereich, setBereich] = useState<AtlasBereich>("dashboard");
  const [stationId, setStationId] = useState("bs_bahnhofsbb");
  const [liveStationName, setLiveStationName] = useState<string | null>(null);
  const [linieNr, setLinieNr] = useState<string>("8");
  const [healthRouteId, setHealthRouteId] = useState<string | null>(null);
  const [landIso, setLandIso] = useState<string | null>(null);
  const [globusZiel, setGlobusZiel] = useState<string | null>(null);
  const [routeVon, setRouteVon] = useState<string | null>(null);
  const welt = leseWelt(db);

  const openRouteVon = (name: string) => {
    setRouteVon(name);
    setBereich("route");
  };

  const openLand = (iso3: string) => {
    setLandIso(iso3);
    update(merkeVerlauf(iso3));
    setBereich("land");
  };
  const zeigeAufGlobus = (iso3: string) => {
    setGlobusZiel(iso3);
    setBereich("welt");
  };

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
        {BEREICHE.map((b) => (
          <button
            key={b.id}
            className={`atlas-nav-btn${bereich === b.id ? " active" : ""}`}
            onClick={() => setBereich(b.id)}
          >
            <span aria-hidden="true">{b.ico}</span> {b.label}
          </button>
        ))}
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
        {bereich === "welt" && (
          <AtlasGlobus
            gelernt={welt.gelernt}
            favoriten={welt.favoriten}
            besucht={welt.besucht}
            quiz={welt.quiz}
            zielIso3={globusZiel}
            onSelect={(iso3) => update(markiereBesucht(iso3))}
            onDetail={openLand}
            onFehler={() => showToast("🌍 Globus konnte nicht geladen werden.")}
          />
        )}
        {bereich === "land" && landIso && (
          <AtlasLand iso3={landIso} liveDaten={liveDaten} onZurueck={() => setBereich("welt")} onLand={openLand} onGlobus={zeigeAufGlobus} onNahverkehr={() => setBereich("transit")} showToast={showToast} />
        )}
        {bereich === "weltquiz" && <AtlasWeltQuiz showToast={showToast} />}
        {bereich === "entdecken" && <AtlasEntdecken onLand={openLand} showToast={showToast} />}
        {bereich === "vergleich" && <AtlasVergleich onLand={openLand} />}
        {bereich === "statistik" && <AtlasStatistik showToast={showToast} />}
        {bereich === "pruefung" && <AtlasPruefung showToast={showToast} />}
        {bereich === "naehe" && <AtlasNaehe onLiveStation={openLiveStation} onRoute={openRouteVon} showToast={showToast} />}
        {bereich === "karte" && <AtlasMap onStation={openStation} healthRouteId={healthRouteId} />}
        {bereich === "transit" && <AtlasTransit onStation={openStation} onLiveStation={openLiveStation} onLinie={openLinie} />}
        {bereich === "station" && <AtlasStations stationId={stationId} liveName={liveStationName} onZurueck={() => setBereich("transit")} onStation={openStation} />}
        {bereich === "linie" && <AtlasLinie nr={linieNr} onZurueck={() => setBereich("transit")} onStation={openStation} onKarte={() => setBereich("karte")} />}
        {bereich === "route" && <AtlasRoutePlanner key={routeVon ?? "route"} initialVon={routeVon ?? undefined} showToast={showToast} />}
        {bereich === "routen" && <AtlasRouten onKarte={zeigeRouteAufKarte} />}
        {bereich === "orte" && <AtlasPlaces showToast={showToast} onRoute={() => setBereich("route")} />}
        {bereich === "laeden" && <AtlasShops onStation={openStation} />}
        {bereich === "schweiz" && <AtlasSchweiz onKarte={() => setBereich("karte")} />}
      </div>
    </div>
  );
}
