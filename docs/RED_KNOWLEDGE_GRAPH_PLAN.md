# RED Knowledge Graph & 3D Galaxy — Plan

## Datenquelle
- **Knoten:** Spaces (`redSpaces.json`) + Topics (`redTopics.json`).
- **Kanten:** `redConnections.json` (7892), Typen wie `feeds_into`, `depends_on`, `visualizes`.

## Rendering (Wiederverwendung)
Die App hat schon zwei Engines, die sich direkt speisen lassen:
- **2D/3D-Wissens-Graph:** `app/src/features/wissensgraph/RedWissensGraph.tsx`
  (Fibonacci-Kugel + SVG-Perspektiv-Projektion). Für das Ökosystem: Space als großer Knoten,
  seine Topics als kleine Knoten drumherum, Connections als Kanten.
- **3D-Galaxie:** `app/src/features/universe/RedUniverse.tsx` (Planeten = Spaces).
  Erweiterung: Topics als Monde/Sterne pro Planet.

## Interaktion
- Knoten anklicken → Space-/Topic-Detailseite.
- Hover → Nachbarn hervorheben (bereits im `RedWissensGraph` umgesetzt).
- Filter nach Kategorie/Relation-Typ.
- „Was hängt womit zusammen?" → egozentrischer Teilgraph eines Knotens + `redCeoInsight`.

## Performance
Bei 1500 Topics nicht alle gleichzeitig rendern: erst Space-Ebene (75 Knoten), beim
Öffnen eines Space dessen 20 Topics einblenden (Level-of-Detail). `threeDLevel`-Setting
steuert, ob 3D oder 2D. `prefers-reduced-motion` stoppt die Autorotation.
