# RED Atlas — Karten-, Mobilitäts- & ÖV-Zentrale (Phase 1)

> Eigener Space in RED OS (`app/src/features/atlas/`). Vom Nutzer am 2026-07-04
> ausdrücklich als NEUER Space beauftragt (Ausnahme von der Space-Einfrierung
> in CLAUDE.md §8 — nur diese Ergänzung, kein Umbau bestehender Spaces).

## Vision

RED Atlas ist die Karten-, Mobilitäts-, Schweiz-, Reise- und ÖV-Zentrale von
RED OS: Schweiz-Karte mit Basel als Startfokus, Kantone/Städte/Seen/Berge,
Bahnhöfe, Tram/Bus/Zug mit Fahrplänen und Routen, Wetter, Orte & Favoriten —
verbunden mit RED CEO (Empfehlungen), RED Health (Routen), RED Calendar
(Termine → Abfahrten), RED Finance (Mobilitätskosten, später) und RED Brain.

## Aktuelle Phase: 1 (Mock-Fundament) — umgesetzt 2026-07-04

**Prinzip:** Die UI ist echt, die Daten sind Mock — und zwar NUR im Service
(`services/AtlasService.ts`) und in `data/atlasData.ts`. Echte APIs ersetzen
später diese zwei Dateien; Komponenten und Typen bleiben unverändert.

### Umgesetzte Features
- **Eigener Space** „RED Atlas" (Sidebar-Eintrag, Accent `#38bdf8`, Route `#/atlas`),
  eigene Modul-Sidebar mit Unterbereichen: Übersicht, Karte, ÖV & Linien,
  Basel SBB, Route planen, Orte.
- **Atlas-Dashboard:** Karten-Panel (kompakt), RED-CEO-Empfehlung, Wetter (CH-Städte),
  ÖV-Status (Störungen zuerst), Favoriten, nächste Abfahrten Basel SBB.
- **Mock-Map (SVG, 0 Abhängigkeiten):** stilisierte Schweiz aus grob projizierter
  echter Geometrie (Umriss, Seen, Berge, Städte) + Basel-Netzschema (Rhein,
  Stationen, Linienfarben). Layer-Schalter: Schweiz, Basel, ÖV, Tram, Bus, Zug,
  Wetter, Orte, Health Routes. Stationen in der Karte sind klickbar → Detail.
- **Public Transport:** Linien 8/10 (Tram), Bus 30, IC 3 Basel–Zürich, S1/S3 mit
  Linienfarben, Stationsliste je Linie (Strang-Darstellung), Stations-Raster,
  deterministische Mock-Abfahrten aus der Uhrzeit (kein Zufall im Fahrplan).
- **Stations-Detail Basel SBB:** Abfahrten mit Gleis & Verspätung, Tram-/Bus-
  Anschlüsse, Services (Shops, WC, Velostation, Gepäck, Reisezentrum) als UI,
  Direktlinks (Badischer Bahnhof, Zürich HB). Favoriten-Stern.
- **Route Planner:** Von/Nach (mit Orte-Datalist), Tausch-Button, 7 Verkehrsmittel
  (zu Fuss, Velo, Auto, ÖV-Kombi, Zug, Tram, Bus) mit plausiblen deterministischen
  Mock-Ergebnissen, Schritten und Hinweisen, sortiert nach Dauer.
- **Places:** Zuhause/Schule/Arbeit/Fitness als Standard, eigene Orte anlegen/
  löschen, **Notiz pro Ort**, Route-Shortcut. Persistenz in `DB.atlas`
  (localStorage → Teil von Export + E2E-Cloud-Backup).
- **RED-CEO-Integration (Mock-Architektur):** `ceoEmpfehlungen(db)` regelbasiert:
  Linie-8-Status, „Wenn du jetzt losgehst…" mit ECHTEM nächsten Kalender-Termin
  + nächster Zug ab Basel SBB, Velo-Empfehlung nach Wetterlage. Später verbessert
  die KI (OllamaService) nur die Formulierung — Muster wie beim Tages-Briefing.

### Architektur
```
app/src/features/atlas/
  types/atlasTypes.ts      API-neutrale Typen (Linie, Station, Abfahrt, Wetter, Route, Ort)
  data/atlasData.ts        Mockdaten + Karten-Geometrie (CH-Umriss, Basel-Schema)
  services/AtlasService.ts EINZIGE Datenquellen-Stelle (Abfahrten, Wetter, Routen,
                           Netzstatus, CEO-Empfehlungen, DB.atlas-Zustand)
  components/AtlasPage.tsx        Space-Shell + eigene Sidebar
             AtlasDashboard.tsx   Übersicht
             AtlasMap.tsx         SVG-Mock-Map (CH + Basel) mit Layern
             AtlasTransit.tsx     Linien & Stationen
             AtlasStations.tsx    Stations-Detail
             AtlasRoutePlanner.tsx Von/Nach-Planer
             AtlasPlaces.tsx      Orte + Notizen
             AtlasAiPanel.tsx     RED-CEO-Karte
```
- Registrierung: `redOsSpaces.ts` (SpaceId/TabId/SPACES), `redOsRouter.ts`,
  `App.tsx` (Lazy-Chunk — Atlas lädt erst beim Öffnen).
- Zustand: additives `DB.atlas { orte, favoriten }` in `database/schema.ts`,
  selbstheilend über `atlasDB()`/`leseAtlas()` (Muster `elDB`/`ros`).

### Warum keine Map-Library in Phase 1
MapLibre GL (~250 kB gzip) + Vektor-Tiles brauchen einen Tile-Server/Key und
sprengen Phase 1 (Mock-Fokus, Bundle klein halten, `keine unnötigen Libraries`).
Die SVG-Mock-Map kostet 0 kB Abhängigkeiten und wird in Phase 2 als EIN Bauteil
(`AtlasMap.tsx`) ersetzt — Layer-Logik und alle anderen Bereiche bleiben.

## Phase 2 — echte Karte: ✅ umgesetzt 2026-07-04

**Entscheidung MapLibre GL (mit Messung):** Alternativen waren (a) MapLibre GL,
(b) Leaflet (~40 kB, aber Raster-Tiles → externer Tile-Server nötig, weniger
premium), (c) SVG behalten. Gewählt: **MapLibre GL 5 ohne Tile-Server** —
alle Geodaten lokal, kein API-Key, keine externen Calls, offline-fähig.

- **Bundle-Messung:** maplibre-gl = **273 kB gzip**, als eigener Lazy-Chunk —
  lädt erst beim Öffnen der Karte; Haupt-Bundle unverändert. Geodaten-Chunks:
  Kantone 35 kB, Schweiz 10.5 kB, Seen 6.8 kB (gzip), ebenfalls lazy.
- **Echte Schweizer Geodaten:** `swiss-maps` (npm, swisstopo-basiert,
  Stand 2024) → einmalig generiertes GeoJSON in `data/geo/` (26 Kantone,
  22 Seen, Landesgrenze; WGS84, auf 4 Dezimalstellen gerundet ≈ 11 m).
  Generator-Aufruf ist im Commit dokumentiert; Attribution © swisstopo
  in der Karten-Fusszeile.
- **Basel-Detaildaten:** echte Koordinaten für 21 Stationen + geografische
  Linienverläufe (Tram 8/10, Bus 30, IC 3, S1/S3) in `data/geoPunkte.ts`
  (~50 m Genauigkeit; Phase 3 ersetzt sie durch GTFS-Stops).
- **Features:** dunkler Premium-Stil passend zu RED OS, Kantons-/Landesgrenzen,
  Seen, ÖV-Linien mit Linienfarben, klickbare Stationen (→ Detailansicht),
  Städte-/Wetter-Labels als DOM-Marker (kein Glyph-Server nötig), Health-Route,
  Zoom-Buttons, flüssiges `flyTo` zwischen Schweiz- und Basel-Fokus,
  Layer-Schalter wirken live auf die GL-Layer.
- **Fallback:** Ohne WebGL schaltet die Karte automatisch auf das Phase-1-Schema
  zurück; die Schema-Ansicht bleibt zusätzlich per Umschalter verfügbar
  (keine Funktionalität entfernt).
- **Screenshots möglich:** `preserveDrawingBuffer` aktiv (Canvas-Exporte).

## Phase 3 — echter ÖV: ✅ umgesetzt 2026-07-04

**Datenquelle: `transport.opendata.ch`** (offizielle Schweizer OpenData-ÖV-API,
gespeist aus SBB-/GTFS-Daten): kostenlos, ohne Key, CORS-freundlich. Der rohe
GTFS-Download von opentransportdata.swiss wäre hunderte MB und clientseitig
unbrauchbar — die REST-API ist für eine lokal-first Browser-App der richtige Weg.

- **Live-Abfahrten** (`/stationboard`): echte Abfahrtstafel im Stations-Detail
  und auf dem Atlas-Dashboard (Basel SBB), mit Gleis, Verspätung (+n rot),
  „📡 LIVE"-Badge und Auto-Refresh alle 60 s (`hooks/useLiveAbfahrten.ts`).
- **Echte Verbindungen** (`/connections`): Route-Planner zeigt bis zu 4 echte
  Verbindungen (Abfahrt/Ankunft/Gleis, Dauer, Umstiege, Produkte, Abschnitte
  inkl. Fusswege); Mock bleibt als Vergleich für Fuss/Velo/Auto.
- **Datenschutz & Kontrolle:** Anfragen enthalten NUR Stations-/Ortsnamen.
  📡-Schalter in der Atlas-Sidebar (persistiert in `DB.atlas.liveDaten`,
  Standard AN laut Nutzer-Freigabe Phase 3); aus = rein lokaler Mock-Modus.
- **Robustheit:** 6-s-Timeout; jeder API-Fehler fällt sichtbar gekennzeichnet
  auf die deterministischen Mockdaten zurück („⚠️ Live-Daten nicht erreichbar").
- **Getestet** per Playwright mit abgefangener API auf Netzwerk-Ebene
  (realistische Fixtures): Live-Pfad, Verspätungs-Anzeige, Verbindungs-Mapping,
  API-Ausfall-Fallback, Schalter-Persistenz.
- Offen aus Phase 3: Stations-Suche (`/locations`) für beliebige Schweizer
  Bahnhöfe, Favoriten-Abfahrten auf dem Dashboard.

## Phase 4 — Live-Wetter & Störungslage: ✅ umgesetzt 2026-07-04

**Wetterquelle: open-meteo.com** (frei, ohne Key, CORS-offen; MeteoSwiss bietet
kein offen zugängliches CORS-JSON — daher open-meteo, wie im Plan als Option
vorgesehen). Eine Sammelanfrage für alle 10 Atlas-Städte, 30 min Cache,
gesendet werden nur die fixen Stadt-Koordinaten.

- **Echtes Wetter überall:** Dashboard-Panel (📡 LIVE), Wetter-Layer der
  GL-Karte (Marker werden live nachgeführt) und Schema-Ansicht; WMO-Wettercode
  → Zustand/Icon (`services/WetterApi.ts`, `hooks/useLiveWetter.ts`).
- **RED CEO mit echtem Wetter:** Die Velo-/Tram-Empfehlung basiert jetzt auf
  dem echten Regenrisiko (Override-Parameter in `ceoEmpfehlungen`) — Badge
  „📡 Mit echtem Wetter" im Panel.
- **Störungslage aus echten Verspätungen:** Der ÖV-Status auf dem Dashboard
  leitet sich im Live-Modus aus den realen Verspätungen der Basel-SBB-
  Abfahrtstafel ab (statt Mock-Netzlage); Abfahrten-Auto-Refresh 60 s war
  bereits Teil von Phase 3.
- **Gleicher 📡-Schalter, gleicher Fallback:** Wetter hängt am selben
  `DB.atlas.liveDaten`; jeder API-Fehler fällt still auf den Mock zurück
  (ohne LIVE-Badge erkennbar).
- Offen aus Phase 4: Niederschlags-Radar-Layer, Störungsmeldungen als Texte
  (braucht eine zusätzliche Quelle, z. B. opentransportdata.swiss-Meldungen).

## Phase 5 — 3D, Health-Routen, KI-CEO, Finanzen: ✅ umgesetzt 2026-07-04

- **3D-Gelände:** ⛰️-Schalter auf der Live-Karte kippt die Perspektive (Pitch/
  Bearing) und legt einen `raster-dem`-Terrain-Layer + Hillshade darüber.
  Höhendaten: offene **Terrarium-Tiles aus dem AWS-Open-Data-Programm**
  (Mapzen/Nextzen-Erbe, ohne Key). Wichtig: die Tiles werden NUR geladen,
  solange 3D aktiv ist; fehlende Tiles sind nie fatal (Karte bleibt 2D nutzbar).
- **Health-Routen:** eigener Bereich „Health Routes" mit 3 kuratierten Basler
  Lauf-/Velostrecken (`data/healthRouten.ts`); Distanz wird echt per **Haversine**
  aus den Wegpunkten berechnet (`routenDistanzKm`), Dauer geschätzt. „Auf Karte
  zeigen" hebt die Route hervor und rahmt sie (`fitBounds`). Persönliche
  GPS-Strecken folgen mit dem Health OS (Master-Plan R4).
- **RED CEO — KI-Ausformulierung:** Der ✨-Knopf im CEO-Panel lässt die
  deterministischen Empfehlungen (echtes Wetter + Kalender + Netzlage) von der
  KI (`OllamaService`, Ollama/Groq/…) zu 2–3 natürlichen Sätzen verdichten.
  Mechanik bleibt regelbasiert; die KI verbessert nur den Text. Zusätzlich
  schlägt der CEO bei gutem Wetter eine Health-Route vor.
- **RED Finance-Anbindung:** Im Routen-Planer lässt sich der Ticketpreis einer
  echten ÖV-Verbindung per Knopf als Ausgabe (Kategorie „Mobilität") in
  RED Finance erfassen — über den bestehenden `FinanzenService.addEintrag`
  (eine Wahrheit, kein Duplikat).
- **Verifiziert** per Playwright (8 Checks): CEO-Routen-Tipp, KI-Ausformulierung
  (gemockte Ollama-Antwort), Routen-Katalog mit Haversine-Distanz, Karten-
  Highlight + fitBounds (Zoom 13), 3D an/aus (Terrain + Pitch, DEM-Tiles
  bewusst offline → kein Crash), Ticket→Finanzen; keine Exceptions.

## Phase 6 — Live-Stations-Suche für die ganze Schweiz: ✅ umgesetzt 2026-07-04

Statt eines schweren clientseitigen GTFS-Vollimports (hunderte MB, für eine
lokal-first Browser-App unbrauchbar) nutzt Phase 6 die **`/locations`-API von
transport.opendata.ch** — dieselbe authoritative Quelle (GTFS/HAFAS) wie die
Live-Abfahrten. Damit findet RED Atlas **jede Haltestelle in der Schweiz**:

- **Stations-Suche** im ÖV-Bereich (`sucheStationen` → `/locations`): Eingabe
  eines Namens liefert echte Treffer mit Koordinaten; Klick öffnet das
  Stations-Detail mit **echten Live-Abfahrten** (auch für Halte, die nicht im
  statischen Basler Katalog stehen — z. B. Luzern, Bern, Genf).
- `AtlasStations` kann jetzt gesuchte Live-Stationen (nur Name) darstellen;
  Favoriten funktionieren auch für sie (`DB.atlas.favoriten`).
- Datenschutz/Fallback wie gehabt: nur der Suchbegriff/Name wird gesendet,
  am `📡`-Schalter abschaltbar, Fehler werden sichtbar gemeldet.

Damit ist das **komplette Schweizer ÖV-Netz** on-demand abgedeckt (jede Station,
echte Abfahrten). Das handkuratierte Basler Kernnetz-Roster (unten) bleibt als
schnelle, immer sichtbare Übersicht + Karten-Geometrie erhalten.

## Echte Geometrie + offizielle Farbe aus OpenStreetMap (2026-07-04)

**Warum nicht GTFS-Static:** Der komplette Schweizer GTFS-Feed sind hunderte MB
und für eine lokal-first Browser-App unbrauchbar; zudem blockt die
Build-Umgebung externe Downloads. Stattdessen holt die App die echten Daten
**im Browser des Nutzers aus OpenStreetMap** (`services/OverpassApi.ts`,
Overpass API, CORS-fähig, ohne Key): OSM hat die BVB/BLT-Linien als
`type=route`-Relationen mit **`colour`-Tag (offizielle Linienfarbe)** und
Wege-Geometrie.

- Auf jeder Linienseite: Button **„🗺 Echte Daten laden"** → holt die offizielle
  Farbe (übernimmt sie sofort für Badge/Strecke) und zeichnet die **echte
  Streckengeometrie** als Inline-SVG-Vorschau. Ergebnis wird gecacht.
- Ehrlicher Fehlerfall: ist eine Linie in OSM (Region Basel) nicht als Route
  erfasst, erscheint eine klare Meldung statt erfundener Daten.
- Attribution: „© OpenStreetMap contributors" wird angezeigt.
- Damit sind **echte Geometrie + offizielle Farben** on-demand für jede Linie
  verfügbar, ohne Riesen-Download und ohne geratene Farbwerte.

## Vollständiges Linien-Register + eigene Seite pro Linie (2026-07-04)

Auf Basis der offiziellen Liniennummern aus dem TNW-Liniennetzplan (Nutzer-
Vorlage) sind **alle Linien registriert** (`data/bvbLinien.ts`): 11 Trams
(1,2,3,6,8,10,11,14,15,16,17), 37 Buslinien (21–85) und die Bahnen SBB/DB/SNCF.
Der ÖV-Bereich zeigt sie als klickbares Register (Tram/Bus/Bahn).

**Jede Linie hat eine eigene Seite** (`AtlasLinie`, Nutzer-Vision „hochwertigste
Lösung"): Liniennummer + Farbe, komplette Strecke mit allen Haltestellen
(klickbar → Station), Live-Abfahrten der Endhaltestelle (📡), Umsteige-/
Anschlusslinien entlang der Strecke, Favorit, „Route auf der Karte". Für Linien
mit hinterlegter Strecke (Trams 1/2/3/6/8/10/11/14, Busse 30/33/34/36/38/48/50)
ist alles gefüllt; die übrigen zeigen ehrlich „Streckendaten folgen" — ihre
Halte + Live-Abfahrten sind schon jetzt über die Stations-Suche erreichbar.
Ausbaustufen pro Linie klar markiert: 📍 Live-Position, 🔔 Verspätungs-
Meldungen, 📅 Fahrplan-Export, 🎨 offizielle Linienfarbe (via GTFS `route_color`).

## Echtes BVB/BLT-Kernnetz — Tram + Bus (Roster, 2026-07-04)

Buslinien ergänzt: **30** (SBB–Bad. Bahnhof), **33** (Schifflände–Schönenbuch),
**34** (Bottmingen Schloss–Claragraben), **36** (Kleinhüningen–Bruderholz),
**38** (Wiesenplatz–Weil am Rhein/D, grenzüberschreitend), **48** (Bachgraben–
SBB), **50** (SBB–EuroAirport). Damit rendert die Karte 18 Linien-Layer
(Tram + Bus + Zug).

> **Bewusst KEIN vollständiger Bus-Roster von Hand.** Das Basler Nebennetz hat
> ~40 Buslinien; ein garantiert vollständiger & exakter Satz lässt sich aus dem
> Grafik-PDF (keine Datentabelle) und ohne offizielle Liniendaten nicht
> fehlerfrei kodieren. Hinterlegt sind nur die **Kern-Buslinien, deren
> Endstationen belegbar sind**; das **komplette Nebennetz (jede Buslinie, jede
> Haltestelle) deckt die Phase-6-Live-Suche authoritativ** ab. Farben sind
> RED-Atlas-Zuordnungen (nicht die offiziellen BVB-Signete).

## Echtes BVB/BLT-Kernnetz (Roster, 2026-07-04)

Auf Basis des offiziellen Liniennetzplans Basel (Fahrplan ab 14.12.2025) sind
die **echten Kern-Tramlinien** hinterlegt (`data/atlasData.ts`): 1 (Bad. Bahnhof–
Dreirosenbrücke), 2 (Eglisee–Binningen Kronenplatz), 3 (Birsfelden Hard–
Saint-Louis F), 6 (Allschwil Dorf–Riehen Grenze), 8 (Neuweilerstrasse–Weil am
Rhein D), 10 (Rodersdorf–Dornach), 11 (Aesch–Saint-Louis F), 14 (Pratteln–
Dreirosenbrücke) + Bus 30 + IC 3 / S1 / S3. Liniennummern und Endstationen sind
real; Linienfarben sind RED-Atlas-Zuordnungen (nicht die offiziellen BVB-Signete),
Stationskoordinaten auf ~100 m nachgeschlagen, Streckengeometrie aus den
Stationsketten abgeleitet (`geoPunkte.linienVerlauf`).

> Der PDF-Liniennetzplan selbst ist **nicht importierbar** (reine Vektor-/
> Bildgrafik ohne Text- oder Koordinatentabelle — 20 von 21 Seiten haben null
> maschinenlesbaren Text). Die vollständige, authoritative Fassung (ALLE
> Linien inkl. Nebennetz, echte Haltestellen-Koordinaten, offizielle Farben)
> kommt über den **GTFS-Import in Phase 6** (opentransportdata.swiss).

## Zukünftige echte Datenquellen

| Bereich | Quelle | Hinweis |
|---|---|---|
| Karte | **MapLibre GL JS** + OpenStreetMap-Vektortiles (z. B. OpenFreeMap/MapTiler) | Open Source, kein Google-Lock-in |
| 3D/Gelände | **Cesium** oder MapLibre-Terrain + swisstopo-Höhenmodell | Phase 5 |
| Geodaten CH | **swisstopo** (Amtliche Vermessung, api3.geo.admin.ch), OSM | Kantone/Gemeinden/Seen/Berge |
| ÖV statisch | **opentransportdata.swiss** (GTFS Static) | Linien, Fahrpläne, Stationen |
| ÖV live | opentransportdata.swiss **GTFS-RT** / transport.opendata.ch | Verspätungen, Ausfälle |
| Wetter | **MeteoSwiss** (open data) oder open-meteo.com | open-meteo braucht keinen Key |

⚠️ Externe APIs erst nach Nutzer-Freigabe anbinden (AGENTS.md: keine externen
Calls ohne Erklärung; Keys nur lokal).

## Roadmap

- **Phase 2 — echte Karte: ✅ erledigt** (siehe Abschnitt oben). Offen daraus:
  Karten-Suche, Gemeinde-Ebene (municipalities liegen im swiss-maps-Paket bereit).
- **Phase 3 — echter ÖV: ✅ erledigt** (siehe Abschnitt oben; via
  transport.opendata.ch statt Roh-GTFS). Offen: Stations-Suche, Favoriten-Board.
- **Phase 4 — Live: ✅ erledigt** (siehe Abschnitt oben; Verspätungen via
  stationboard, Wetter via open-meteo). Offen: Regen-Radar, Störungs-Texte.
- **Phase 5 — 3D & Integration: ✅ erledigt** (siehe Abschnitt oben). Offen für
  die Zukunft: GPX-Import persönlicher Strecken (mit Health OS), 3D-Gebäude,
  KI-Empfehlungen automatisch statt auf Knopfdruck, Regen-Radar-Layer,
  Stations-Suche für beliebige CH-Bahnhöfe.
