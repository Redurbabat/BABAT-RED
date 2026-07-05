# WORKLOG — BABAT RED

Chronologisches Arbeitsprotokoll. Neueste zuerst.

## 2026-07-05 — Ökosystem: alle 75 Spaces benutzbar (Branch `feature/ecosystem-live-apps`)

Jeder der 75 Spaces ist jetzt eine echte, benutzbare App:
- **~49 Spaces docken an bestehende Module an** (`spaceToTab.ts`): ein Klick
  („▶ App öffnen") öffnet das voll funktionale Modul (Finanzen, Atlas, Gesundheit,
  Schule, Elektriker, Kalender, Bücher, Passwort, RED-AI, Universe …).
- **~26 Spaces ohne eigenes Modul** bekommen den generischen **RED-Space-Workspace**
  (`RedSpaceApp.tsx` + `SpaceAppService.ts`): persistente Aufgaben/Einträge (Häkchen),
  Notizen (auto-save), Zähler/Tracker (+/−) und die KI-Funktionen als Buttons in die
  RED-AI. Speicher: `localStorage` `redOs.spaceApps` (lokal-first, isoliert, additiv).
- Grid-Karten + Detailseite haben einen prominenten Öffnen-Button; `onNavigate` aus
  App.tsx durchgereicht. tsc/oxlint sauber, Build grün (Haupt-Bundle 190 kB), Playwright
  verifiziert (Workspace CRUD + Persistenz, gemappte Spaces öffnen echtes Modul). sw v51→v52.

## 2026-07-05 — RED Ecosystem Database (Branch `feature/red-ecosystem-database`)
Ziel: das gesamte RED-Ökosystem als maschinenlesbare Datenbank beschreiben (additiv,
kein `main`, nichts gelöscht).

**Erstellt in `brain/red-ecosystem/`:**
- Deterministischer Generator `_generate.mjs` (Seed: 75 Spaces + Kategorie-Templates).
- `redSpaces.json` — **75 Spaces** (voll: Zweck, Features, KI-Funktionen, Verbindungen, 5-Phasen-Roadmap).
- `redTopics.json` — **1500 Topics** (20/Space) mit Use-Cases, Visualisierung, Related.
- `redConnections.json` — **7892 Verbindungen** (Space↔Space + Topic↔Topic, 12 Relation-Typen).
- `redSettings.json`, `redDesignModes.json` (15 Modi), `redAiAgents.json` (12 Agenten), `redRoadmap.json`.
- `obsidian/` — Ecosystem-MOC + 3 Index-MOCs + **75 Space-MOCs**; `categories/` — 9 Kategorie-Docs.

**Doku:** `docs/RED_ECOSYSTEM_PLAN.md`, `RED_SPACE_ARCHITECTURE.md` (inkl. UI-Komponenten-Vorschläge),
`RED_UI_SETTINGS_SYSTEM.md`, `RED_KNOWLEDGE_GRAPH_PLAN.md`, `RED_DESIGN_MODES.md`,
`RED_AI_AGENT_SYSTEM.md`; `brain/red-ecosystem/README.md` + `RED_ECOSYSTEM_DATABASE.md`;
Prompts in `brain/red-ecosystem/prompts/`.

**Entscheidungen (dokumentiert):**
- Generator statt 1500 handgeschriebene Topics → reproduzierbar, wartbar, konsistent.
- Space-IDs kompatibel zur App-Registry (`red-atlas`, `red-brain` …), damit ein späteres
  `features/ecosystem/`-Modul die Daten direkt nutzen kann.
- Nur Daten/Doku, kein App-Code geändert → `npm run build` unberührt.

**Regeln eingehalten:** additiv, kein `main`, keine Löschung, keine Secrets, Charta,
sensible Spaces als `sensitiveDataProtected`, Unsicheres `(?)`.
