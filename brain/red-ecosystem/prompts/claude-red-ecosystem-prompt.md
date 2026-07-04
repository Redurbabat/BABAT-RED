# Prompt — Claude: RED Ecosystem weiterbauen

Du arbeitest an BABAT RED (persönliches digitales Betriebssystem). Lies zuerst
`AI_START_HERE.md`, `AGENTS.md`, `CLAUDE.md`, `VISION.md`, `ROADMAP.md` und
`brain/red-ecosystem/README.md`.

**Kontext:** Es gibt eine Ökosystem-Datenbank in `brain/red-ecosystem/`
(75 Spaces, 1500 Topics, 7892 Connections, Settings, 12 Agenten, Roadmap, Design-Modi).
Quelle ist der deterministische Generator `_generate.mjs`.

**Aufgabe (additiv, kein `main`, nichts löschen):**
1. Baue `app/src/features/ecosystem/{types,data,services}`: `types/` spiegelt das Datenmodell,
   `data/` importiert die JSON, `services/` bietet `alleSpaces()`, `spaceById()`,
   `topicsVonSpace()`, `nachbarn(id)`.
2. Baue Ansichten: `RedAppGrid` (RedSpaceCard-Raster), `RedSpaceDetail`, `RedTopicDetail`
   — im bestehenden Wow-Look (`components/wow/`).
3. Speise Graph/Galaxie aus `redConnections.json`.
4. Verifiziere `npx tsc -b`, `npx oxlint .`, `npm run build`; teste per Playwright; PR, nicht direkt auf `main`.

**Regeln:** Charta gilt; sensible Spaces nie an externe KI ohne Opt-in; `prefers-reduced-motion`
respektieren; Unsicheres `(?)`; auf Deutsch antworten.
