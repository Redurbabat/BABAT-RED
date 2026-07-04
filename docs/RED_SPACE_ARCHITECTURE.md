# RED Space & Website-Architektur

## Website-/App-Architektur (wie die Daten genutzt werden)
| Baustein | Quelle | Beschreibung |
|---|---|---|
| **App-Grid aller Spaces** | `redSpaces.json` | Raster aus `RedSpaceCard`, Filter nach Kategorie |
| **Space Detail Pages** | ein Space-Objekt | Zweck, Features, Beispiele, Roadmap, verbundene Spaces |
| **Topic Detail Pages** | ein Topic-Objekt | Beschreibung, Use-Cases, Visualisierung, Related |
| **Knowledge Graph** | `redConnections.json` | 2D-Graph (Topics/Spaces als Knoten) |
| **3D Knowledge Galaxy** | `redConnections.json` | bestehende Universe/Graph-Engine, Spaces = Planeten |
| **Search** | Titel/Beschreibung/Tags | Volltext über Spaces + Topics |
| **Filter** | category, priority, difficulty | Facetten-Filter |
| **RED CEO Empfehlungen** | Relation-Typen | `recommends`/`improves`/`warns_about` |
| **„Was hängt womit zusammen?"** | Nachbarschaft | Kanten eines Knotens + `redCeoInsight` |
| **Dashboard Widgets** | `redSpaces[].widgets` | Kennzahl/Chart/Nächste-Aktion/Status/Liste |
| **Settings System** | `redSettings.json` | Display/Animation/3D/Navigation/AI/Density/A11y/Privacy |
| **Design Modes** | `redDesignModes.json` | 15 Modi (minimal … interstellar) |

## Vorgeschlagene UI-Komponenten
Alle im bestehenden Wow-Baukasten (`app/src/components/wow/`) verankert, additiv:

- **RedSpaceCard** — Kachel je Space (Icon, Farbe, Name, Kurzbeschreibung, Themen-Zahl); TiltCard-basiert. Props: `space`.
- **RedTopicCard** — Kachel je Thema (Titel, Difficulty, Priorität, Tags). Props: `topic`.
- **RedConnectionGraph** — 2D-Graph aus Connections (SVG). Props: `nodes`, `edges`, `onSelect`.
- **RedKnowledgeGalaxy** — 3D-Galaxie (bestehende Projektion aus `RedWissensGraph`/`RedUniverse`). Props: `nodes`, `edges`.
- **RedSettingsPanel** — Instagram-Stil (bestehende `WowEinstellungen`) für `redSettings.json`.
- **RedCeoBriefingCard** — existiert bereits (`features/nexus/CeoBriefingCard`); wird um Ecosystem-Insights ergänzt.
- **RedAgentCard** — existiert im Council-Grid; hier Daten aus `redAiAgents.json`.
- **RedRoadmapTimeline** — Phase-1–5-Zeitleiste je Space/global aus `redRoadmap.json`.
- **RedModuleSwitcher** — schneller Space-Wechsel (Command-Palette/AppGrid/3dGalaxy je nach `navigationMode`).

## Qualitätsanspruch
Jeder Space fühlt sich wie eine echte iPhone-App an (Maps/Health/Music/Files/Settings als
RED-Version): eigener Zweck, nicht doppelt, verbunden, später als eigenständige App umsetzbar.
Design folgt VISION.md (Premium, Glas, 60fps, `prefers-reduced-motion` immer respektiert).
