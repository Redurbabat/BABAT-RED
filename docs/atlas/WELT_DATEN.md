# RED Atlas — Welt-Daten (Quelle & Lizenz)

> Für den 3D-Welt-Globus (Tab „🌍 Welt (3D)") und die Länder-Detailseiten.

## Quelle
**Natural Earth** — 1:110m Cultural Vectors, via
[nvkelso/natural-earth-vector](https://github.com/nvkelso/natural-earth-vector):
- `ne_110m_admin_0_countries` → Länder-Polygone + Fakten (Name, Kontinent,
  Region, Subregion, Einwohner-Schätzung, BIP, Einkommensgruppe, ISO-Codes).
- `ne_110m_populated_places` → Hauptstädte (Name + Koordinaten).

## Lizenz
Natural Earth ist **Public Domain** — keine Attribution erforderlich, aber hier
freiwillig dokumentiert. Kein Copyright, freie Nutzung/Weitergabe/Bearbeitung.
Zitat der Natural-Earth-Nutzungsbedingungen: „All versions of Natural Earth
raster + vector map data found on this website are in the public domain."

## Aufbereitung (reproduzierbar)
Generator: `tools/atlas/generate-welt.py`
```
python3 tools/atlas/generate-welt.py <ne_countries.geojson> <ne_places.geojson>
```
Erzeugt ADDITIV, ohne externen Runtime-Call:
- `app/src/apps/home/atlas/data/geo/welt-laender.json` — Geometrie-Chunk
  (2-Dezimal-gerundet, ~172 KB / 56 KB gzip; als eigener Lazy-Import, lädt
  NUR wenn der Globus gerendert wird — Haupt-Bundle unberührt).
- `app/src/apps/home/atlas/data/weltLaenderData.ts` — 176 Länder mit Fakten,
  typisiert (`WeltLand`), 169 mit Hauptstadt.

Flaggen-Emoji werden zur Laufzeit deterministisch aus dem ISO2-Code abgeleitet
(Regional-Indicator-Symbole) — keine Bilddaten nötig.

## Boden (bewusst so)
- **Kein externer Tile-Server / kein API-Key** — alle Geodaten liegen lokal,
  offline-fähig (Muster wie das Schweiz-GeoJSON des Atlas).
- **Deterministisch:** Quiz + Lernkarten werden aus den Fakten generiert
  (`WeltService.baueLaenderQuiz`/`baueLandQuiz`/`baueLandKarten`, seed-PRNG,
  kein `Math.random`).
- **Niveau der Einwohner-/BIP-Zahlen** sind Natural-Earth-Schätzwerte (Stand des
  110m-Datensatzes) — als Größenordnung gedacht, nicht tagesaktuell.
