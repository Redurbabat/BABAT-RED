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

- **Phase 2 — echte Karte:** MapLibre GL (Begründung + Bundle-Messung vorlegen),
  echte Schweizer Geodaten (swisstopo/OSM), Basel-Detaildaten, Karten-Suche.
- **Phase 3 — echter ÖV:** GTFS von opentransportdata.swiss (Import-Pipeline),
  echte Fahrpläne & Linien, Routen über deren Journey-API; AtlasService-Kern
  austauschen, UI bleibt.
- **Phase 4 — Live:** GTFS-RT-Verspätungen, Störungsmeldungen, Wetter-Layer
  mit echten Daten (MeteoSwiss/open-meteo), Abfahrten-Auto-Refresh.
- **Phase 5 — 3D & Integration:** 3D-Schweiz mit Gelände (Cesium/Terrain),
  RED-Health-Routen (Lauf-/Velostrecken aus dem Health Space, GPX),
  echte RED-CEO-Empfehlungen (KI über OllamaService + CoreSnapshot),
  Mobilitätskosten → RED Finance.
