# Scout-Dossier: Atlas, Karten & Geo (S-149…S-162)

> Ist-Stand: maplibre-gl ^5 installiert (RED Atlas, Licht-Fluss-Layer), swiss-maps
> + topojson-client als devDependencies, open-meteo-Anbindung (Atlas-📡).

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-149 | @turf/turf (Gesamtpaket) | 7.3.5 | 2026-05 | MIT | 👁 Geo-Rechenkasten; das GESAMT-Paket ist schwer — bei Bedarf einzelne Module ziehen (S-150) |
| S-150 | @turf/distance, @turf/buffer … (einzeln) | 7.3.5 | 2026-05 | MIT | ⭐ modulare Einzel-Imports (je wenige kB): Distanz Wohnort→Ort, Umkreis-Suche „Orte < 5 km" — genau so viel Geo-Mathe wie nötig |
| S-151 | **pmtiles** | 4.4.1 | 2026-04 | BSD-3 | ⭐ EINE .pmtiles-Datei = komplette Offline-Karte (HTTP-Range-Reads, kein Tile-Server!): DIE Local-First-Antwort für Atlas — CH-Basiskarte als Asset, funktioniert im Flugmodus. Protomaps liefert fertige Builds (Lizenz der Daten: ODbL-Attribution, wie OSM heute schon) |
| S-152 | supercluster | 8.0.1 | 2023-04 | ISC | 👁 Marker-Clustering bei vielen Orten; ABER maplibre-gl hat Cluster-Support für GeoJSON-Quellen EINGEBAUT → erst native Option nutzen, Paket nur für Spezialfälle |
| S-153 | geojson-vt | 4.0.3 | 2026-05 | ISC | ❌ steckt intern bereits in maplibre — nie direkt nötig |

**Prozess-/Wissens-Einträge:**

| ID | Eintrag | Inhalt |
|---|---|---|
| S-154 | GTFS Schweiz | opentransportdata.swiss: kompletter ÖV-Fahrplan als offene Daten + transport.opendata.ch als freie JSON-API (keine Keys für Basisnutzung) → ECHTE Abfahrtszeiten im Atlas ohne Kommerz-API. Details Datenquellen S-295 |
| S-155 | swisstopo frei | Seit 2021 sind Landeskarten/Luftbilder als Open Government Data frei (WMTS) — legale Premium-Kartenschicht für die Schweiz; Attribution genügt |
| S-156 | Offline-Routing | Ehrlich: echtes Routing (Valhalla/BRouter/OSRM) ist serverseitig → passt exakt ins Sidecar-Muster (Katalog-Kandidat), NICHT als Browser-Paket vortäuschen. Luftlinie+ÖV-API decken 80 % |
| S-157 | Geocoding | Nominatim (OSM) frei mit Rate-Limit/Attribution; photon.komoot.io als schnellere freie Alternative — für Ort-Suche im Atlas dokumentiert, Cache lokal |
| S-158 | Geolocation-Watch | `watchPosition` nativ für „Wo bin ich"-Marker; Akku-Hinweis + nur-bei-geöffnetem-Atlas als Regel |
| S-159 | Orte↔Module-Brücke | Architektur-Notiz: Termine/Kontakte/Baustellen mit `ort?`-Feld → Atlas zeigt sie als Layer (reine Ableitung, Muster FinanzenBridge) — kein Paket, großer Zusammenhalt-Gewinn |
| S-160 | Wetter-Ausbau | open-meteo (läuft) hat auch Warnungen/Historie-Endpunkte — Widget-Ausbau ohne neuen Anbieter |
| S-161 | Karten-Export | Atlas-Ansicht als Bild: `map.getCanvas().toDataURL()` nativ (maplibre) statt html2canvas — 0 Dependencies |
| S-162 | **Dossier-Fazit** | pmtiles (S-151) ist der strategische Fund: Offline-CH-Karte als Asset passt perfekt zu Local-First. Dazu turf-Einzelmodule nach Bedarf und die GTFS/ÖV-Schiene über offene CH-Daten |
