# RED Ecosystem Database — Datenmodell & Nutzung

## Zahlen
- **75** RED Spaces (9 Kategorien: universe, ai, health, finance, learning, atlas, science, productivity, future)
- **1500** Themen (20 pro Space)
- **7892** Verbindungen (Space↔Space + Topic↔Topic), 12 Relation-Typen
- **12** KI-Agenten (RED CEO + NOVA, ATLAS, PULSE, MINT, VOLT, FORGE, ECHO, ORION, LUX, VAULT, LYRA)
- **15** Design-Modi · vollständiges Settings-Datenmodell · Roadmap Phase 1–5 pro Space

## Datenmodell

### Space (`redSpaces.json`)
```
id, redName, displayName, shortDescription, longDescription, purpose,
category, icon, colorHint, targetUser, whyItExists, inspirationApps,
coreFeatures[], advancedFeatures[], exampleContent[], aiFunctions[],
dataTypes[], dashboards[], widgets[], pages[], settings{}, privacyLevel,
offlineSupport, redCeoRole, connectedSpaces[], roadmap{ phase1Mvp … phase5Vision }
```

### Topic (`redTopics.json`)
```
id, title, redSpaceId, category, subcategory, description, contentIdeas[],
websiteUseCase, aiUseCase, visualizationIdea, relatedTopicIds[],
relatedSpaceIds[], tags[], difficulty, priority
```

### Connection (`redConnections.json`)
```
sourceId, targetId, relationType, strength(1–3), description, example, redCeoInsight
```
Relation-Typen: `feeds_into, depends_on, improves, analyzes, visualizes,
stores_data_for, creates_tasks_for, gives_context_to, warns_about, recommends,
automates, learns_from`.

## Wie die Website/App das nutzt (später, additiv)
- **App-Grid aller Spaces** ← `redSpaces.json` (Icon, Farbe, Kurzbeschreibung).
- **Space-Detailseiten** ← ein Space-Objekt (Features, Beispiele, Roadmap, verbundene Spaces).
- **Topic-Detailseiten** ← ein Topic (Beschreibung, Use-Cases, Visualisierung, Related).
- **Knowledge-Graph / 3D-Galaxie** ← `redConnections.json` als Kanten, Topics/Spaces als Knoten
  (dieselbe Engine wie der bereits gebaute `RedWissensGraph`/`RedUniverse`).
- **Suche & Filter** ← Volltext über Titel/Beschreibung/Tags; Filter nach Kategorie/Priorität/Difficulty.
- **RED CEO „Was hängt womit zusammen?"** ← Nachbarschaft in `redConnections.json` + `redCeoInsight`.
- **Empfehlungen** ← Relation-Typen `recommends`/`improves`/`warns_about`.
- **Settings-System** ← `redSettings.json`/`redDesignModes.json` als Schaltoptionen.

## Verhältnis zur bestehenden App
Die App hat bereits echte Spaces (`app/src/app/redOsSpaces.ts`) und Agenten
(`app/src/features/agenten/`, `brain/agents/`). Diese Datenbank ist die **breitere
Landkarte des Ziel-Ökosystems** — sie ersetzt nichts, sondern beschreibt, wohin es
wächst, und liefert Daten, aus denen ein künftiges `features/ecosystem/`-Modul App-Grid,
Detailseiten und Graph speisen kann. Space-`id`s sind mit den App-Space-IDs kompatibel
gehalten (z. B. `red-atlas`, `red-brain`, `red-finance`).

## Qualität
Jeder Space hat einen eigenen Zweck (kein Duplikat), ≥15 Features, ≥10 Beispielinhalte,
5 KI-Funktionen, ≥5 Verbindungen und eine 5-Phasen-Roadmap — gedacht, dass sich jeder
Space später wie eine eigene, echte App anfühlen kann (Vorbild: iPhone Maps/Health/Files/Settings).
