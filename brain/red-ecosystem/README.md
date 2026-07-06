# RED Ecosystem Database

Eine echte, maschinenlesbare Datenbank des BABAT-RED-Ökosystems: **75 RED Spaces**,
**1500 Themen**, **7892 Verbindungen**, ein **Settings-System**, **12 KI-Agenten**,
eine **Roadmap** und Obsidian-MOCs. Additiv gebaut — ändert **keinen** App-Code und
**kein** `main` (liegt auf `feature/red-ecosystem-database`).

## Warum
Aus vielen verstreuten Ideen wird EINE strukturierte Wahrheit: Jeder Space hat Zweck,
Features, Beispielinhalte, KI-Funktionen, Verbindungen und eine 5-Phasen-Roadmap.
Die App (Knowledge-Graph, 3D-Galaxie, App-Grid, RED CEO, Suche) kann sich später aus
diesen Daten speisen — ohne dass Inhalte im Code hartkodiert sind.

## Dateien
| Datei | Inhalt |
|---|---|
| `redSpaces.json` | 75 Spaces (voll: id, redName, category, purpose, coreFeatures, aiFunctions, connectedSpaces, roadmap …) |
| `redTopics.json` | 1500 Themen (20/Space) mit Beschreibung, Use-Cases, Visualisierung, relatedTopicIds |
| `redConnections.json` | 7892 Verbindungen (Space↔Space + Topic↔Topic) mit Relation-Typ, Stärke, CEO-Insight |
| `redSettings.json` | Settings-Datenmodell (Display/Animation/3D/Navigation/AI/Density/A11y/Privacy) |
| `redAiAgents.json` | RED CEO + 11 Agenten (Rolle, Personality, Tasks, connectedSpaces, safetyRules) |
| `redRoadmap.json` | globale Phasen + Phase 1–5 pro Space |
| `redDesignModes.json` | 15 Display-Modi (Pros/Cons/betroffene Spaces/Performance/UI-Verhalten) |
| `obsidian/` | MOCs: Ecosystem-MOC, Spaces-/Topics-/Connections-Index + 75 Space-MOCs (`spaces/`) |
| `categories/` | 9 Kategorie-Übersichten |
| `_generate.mjs` | **Deterministischer Generator** — Quelle der JSON/MOC-Dateien |

## Regenerieren
Die JSON- und MOC-Dateien werden aus `_generate.mjs` erzeugt (rein deterministisch,
kein Zufall/Datum → reproduzierbar). Zum Aktualisieren den Seed/die Templates im Skript
ändern und neu erzeugen:

```bash
node brain/red-ecosystem/_generate.mjs
```

## Regeln (eingehalten)
- Additiv: kein App-Code, keine bestehenden Dateien, kein `main` geändert.
- Keine echten privaten Daten, keine Secrets. Unsicheres ist mit `(?)` markiert.
- Charta gilt: keine Anlage-/Heil-/Rechtsberatung; sensible Spaces (Vault, Journal,
  Health, Finance) sind als `sensitiveDataProtected` markiert.

Siehe auch: `RED_ECOSYSTEM_DATABASE.md` (Datenmodell & Nutzung), `docs/archiv/RED_ECOSYSTEM_PLAN.md`.
