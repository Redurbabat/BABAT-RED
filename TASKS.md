# TASKS — BABAT RED

## Erledigt (RED Ecosystem Database, 2026-07-05)
- [x] 75 RED Spaces als Daten (`redSpaces.json`)
- [x] 1500 Topics (`redTopics.json`)
- [x] 7892 Connections (`redConnections.json`)
- [x] Settings-System + 15 Design-Modi (`redSettings.json`, `redDesignModes.json`)
- [x] 12 KI-Agenten (`redAiAgents.json`) + RED-CEO-Prompt
- [x] Roadmap Phase 1–5 pro Space (`redRoadmap.json`)
- [x] Obsidian-MOCs (Ecosystem + 3 Index + 75 Space-MOCs) + 9 Kategorie-Docs
- [x] Doku (`docs/RED_ECOSYSTEM_*`, `RED_SPACE_ARCHITECTURE`, `RED_UI_SETTINGS_SYSTEM`,
      `RED_KNOWLEDGE_GRAPH_PLAN`, `RED_DESIGN_MODES`, `RED_AI_AGENT_SYSTEM`)
- [x] Deterministischer Generator `_generate.mjs`

## Offen / nächste Schritte (spätere Branches, additiv)
- [ ] `app/src/features/ecosystem/{types,data,services}` — Daten in die App laden
- [ ] `RedAppGrid` (App-Grid aller Spaces) aus `redSpaces.json`
- [ ] `RedSpaceDetail` / `RedTopicDetail` Seiten
- [ ] Graph/Galaxie aus `redConnections.json` speisen (bestehende Engine)
- [ ] Settings-System live schaltbar (Display/Animation/3D/Navigation/AI/Density)
- [ ] RED CEO „Was hängt womit zusammen?" über die Connections
- [ ] (?) Aktien-Live-Kurse, weitere externe Datenquellen — nur nach AI_STACK-Regeln

## Hinweise
- Regeln: additiv, kein `main`, nichts löschen, Charta, sensible Daten geschützt.
- Datenbank neu erzeugen: `node brain/red-ecosystem/_generate.mjs`.
