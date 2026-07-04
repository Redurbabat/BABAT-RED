# RED Atlas Switzerland — Ausbaustufe „Schweiz & Läden"

> Ergänzt `docs/RED_ATLAS.md` (Grundlagen des Atlas-Space). Diese Stufe bringt
> die Schweiz-Fakten und die Läden-Schicht in den Atlas — Mockdaten zuerst,
> echte Quellen später, ohne dass die UI sich ändern muss.

## Vision

RED Atlas soll sich anfühlen wie **Apple Maps + SBB Mobile in einem** —
dunkel, ruhig, präzise, nicht kindisch: Karte, ÖV, Orte, Läden und Fakten zur
Schweiz an einem Ort, verbunden mit dem Rest von RED (Kalender, Health,
Finance, CEO-Empfehlungen). Langfristig (RED Universe): eine geplante Route
speist Kalender, Health und Finance automatisch.

## Architektur (unverändert wichtig)

```
UI (components/Atlas*)  ←  NUR über
Service (services/AtlasService.ts)  ←  EINZIGE Stelle mit Datenquellen-Wissen
Daten (data/*.ts)  ←  heute Mock, später echte APIs — Datei tauschen, fertig
```

| Gewünschtes Modul | Liegt hier |
|---|---|
| atlasTypes.ts | `types/atlasTypes.ts` (erweitert: `AtlasLaden`, `LadenKette`, `OeffnungsFenster`, `KantonInfo`) |
| atlasSwissData.ts | `data/atlasSwissData.ts` (NEU: alle 26 Kantone, echte gerundete Kennzahlen + Gesamtwerte) |
| atlasStoreData.ts | `data/atlasStoreData.ts` (NEU: 14 Basler Filialen Migros/Coop/Denner/Aldi/Lidl mit Koordinaten, Öffnungszeiten, nächster ÖV-Station) |
| atlasTransitData.ts | `data/atlasData.ts` (bestand schon: BVB/BLT-Netz inkl. Tram 8, Bus 36, Basel SBB, Badischer Bahnhof) — bewusst nicht umbenannt |
| atlasService.ts | `services/AtlasService.ts` (erweitert: `ladenStatus`, `laedenMitStatus`, `alleKantone`, `schweizGesamt`) |

## Phase-1-Features (dieser Stand)

- **🛒 Läden** (neuer Atlas-Bereich): Migros, Coop, Denner, Aldi, Lidl in Basel.
  Ketten-Filter mit Markenfarben, Suche, **„jetzt offen / schliesst bald /
  geschlossen"** deterministisch aus der Uhrzeit (kein Zufall), Hinweis auf
  Bahnhof-Filialen (sonntags offen), Sprung zur nächsten ÖV-Station
  (verzahnt mit dem bestehenden Stations-Bereich) und OSM-Kartenlink.
- **🇨🇭 Schweiz** (neuer Atlas-Bereich): alle 26 Kantone mit Hauptort,
  Einwohnern, Fläche und Amtssprachen; Gesamt-Kacheln (Kantone, Einwohner,
  Fläche); Suche; Sprung zur Karte (Kantons-Geometrie wird dort bereits
  aus `data/geo/kantone.json` gezeichnet).
- Bestehende Bereiche (Karte mit echter Geometrie, ÖV & Linien, Basel SBB,
  Badischer Bahnhof, Routenplaner, Health Routes, Orte) unverändert.

## Design

Dark Premium gemäss eingefrorener Linie: bestehende Atlas-Bausteine
(`RedPanel`, `atlas-station-karte`, `atlas-layer-chip`) wiederverwendet —
keine neuen CSS-Systeme, klare Markenfarben nur als Akzent (linker Rand,
Filter-Punkt), ruhige Status-Farben (grün offen / bernstein schliesst bald /
grau zu). Mobile-Layout erbt das vorhandene responsive Atlas-Raster.

## Echte Datenquellen (später, in Stufen)

| Bereich | Quelle | Status |
|---|---|---|
| ÖV-Abfahrten | transport.opendata.ch | ✅ bereits eingebaut (Live-Schalter) |
| Wetter | open-meteo | ✅ bereits eingebaut |
| Fahrplan/Netz komplett | GTFS opentransportdata.swiss | geplant (Phase 6 in RED_ATLAS.md) |
| Läden + Öffnungszeiten | OSM Overpass (`shop=supermarket`, `opening_hours`) | geplant — ersetzt `atlasStoreData.ts` |
| Kantons-Kennzahlen | BFS (Bundesamt für Statistik) | statisch ok; jährlich manuell aktualisieren |
| 3D/Häuser | swisstopo (swissBUILDINGS3D) / MapLibre 3D | Idee, bewusst spätere Stufe |

## Datenschutz

- Läden- und Kantons-Daten sind rein statisch — **keine Anfrage verlässt das
  Gerät**, kein Tracking, keine Standort-Abfrage.
- Der OSM-Kartenlink öffnet openstreetmap.org im neuen Tab (erst beim Klick).
- Wie im ganzen Atlas: Live-ÖV sendet nur Stationsnamen, abschaltbar
  (📡-Schalter); eigene Orte/Notizen bleiben in `DB.atlas` (E2E-Backup).

## Roadmap

1. ✅ Stufe 1 (dieser PR): Läden + Schweiz mit Mock-/statischen Daten.
2. Läden auf Karte: Marker im MapLibre-Layer (Ketten-Farben), „in der Nähe".
3. Overpass-Import für Läden (echte Öffnungszeiten, ganze Schweiz).
4. Kantons-Detail: Klick auf Karte ↔ Fakten-Karte verknüpfen.
5. GTFS-Vollimport (ersetzt Mock-Fahrplan), danach 3D-Gebäude (swisstopo).

## Bekannte Grenzen (ehrlich)

- Öffnungszeiten sind **typische Basler Zeiten, nicht tagesaktuell** (Feiertage
  fehlen); Koordinaten/Adressen ~genau, aber nicht amtlich geprüft.
- Nur 14 Filialen in Basel — bewusst kuratiert statt vollständig.
- „Schliesst bald" = fix 45 Minuten; keine Feiertags-/Sonderöffnungslogik.
- Kantons-Einwohnerzahlen gerundet (~Stand 2024), keine Live-Statistik.
