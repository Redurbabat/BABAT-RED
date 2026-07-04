# RED Ecosystem — Plan

Ziel: das gesamte BABAT-RED-Ökosystem als **Daten** beschreiben (nicht als hartkodierte
UI), damit App-Grid, Space-/Topic-Seiten, Knowledge-Graph, 3D-Galaxie, Suche und RED CEO
sich künftig aus einer Quelle speisen.

## Was gebaut wurde (dieser Branch, additiv)
- `brain/red-ecosystem/` mit 75 Spaces, 1500 Topics, 7892 Connections, Settings, 12 Agenten,
  Roadmap, 15 Design-Modi, Obsidian-MOCs und einem deterministischen Generator.
- Doku unter `docs/` (dieses Set) + `brain/red-ecosystem/README.md`.

## Nächste Schritte (spätere Branches, additiv)
1. **Phase 2 — Ecosystem-Feature:** `app/src/features/ecosystem/{data,types,services}`.
   `data/` lädt die JSON (import), `types/` spiegelt das Datenmodell, `services/` bietet
   `alleSpaces()`, `spaceById()`, `topicsVonSpace()`, `nachbarn(id)`.
2. **App-Grid:** Ansicht `RedAppGrid` (RedSpaceCard-Raster), gefiltert nach Kategorie.
3. **Space-/Topic-Detailseiten:** `RedSpaceDetail`, `RedTopicDetail` aus den Daten.
4. **Graph/Galaxie:** die bestehende `RedWissensGraph`/`RedUniverse`-Engine mit
   `redConnections.json` speisen (Spaces = Planeten, Topics = Sterne, Connections = Kanten).
5. **Settings-System:** `redSettings.json` als schaltbare Optionen (Display/Animation/3D/…).
6. **RED CEO:** „Was hängt womit zusammen?" über Nachbarschaft + `redCeoInsight`.

## Regeln
Additiv, kein `main`, keine Löschungen, keine Secrets, Charta gilt. Sensible Spaces sind als
`sensitiveDataProtected` markiert; Unsicheres mit `(?)`.
