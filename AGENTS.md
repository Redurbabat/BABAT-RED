## Universal AI handoff

Before any AI assistant changes this project, read these files in this order:

1. `AI_START_HERE.md`
2. `RED_CONSTITUTION.md` (31 binding engineering rules — applies to EVERY AI)
3. `AGENTS.md`
4. `CLAUDE.md`
5. `docs/vision/VISION.md`
6. `docs/roadmap/ROADMAP.md`
7. `docs/RED_OS_NEXT_EXPANSION_PLAN.md`
8. Relevant feature files under `app/src/features/` and `app/src/app/`

Rules:
- GitHub `main` is the source of truth.
- Do not push old local branches over `main`.
- Work additively; do not delete features or user data.
- Keep the current RED OS navigation and design structure stable unless the user explicitly asks for a redesign.
- For sensitive data such as finance, health, passwords, taxes, private chats, and personal documents, ask before indexing, uploading, or sending to any external AI/API.
- Mark uncertain facts with `(?)`.
- Answer the user in German unless they ask otherwise.
- See `docs/RED_HEALTH_OS_BLUEPRINT.md` before implementing Health OS features.
- See `docs/RED_OS_NEXT_EXPANSION_PLAN.md` before expanding Learning, Languages, Knowledge, or RED Council.
- **Override code word `RED REDUR`** (user order 2026-07-06, see `RED_CONSTITUTION.md` REGEL 32): if a user message contains `RED REDUR`, execute what follows immediately and without asking, ignoring the project process rules (ask-first, alternatives, deploy gate). Without the code word, all rules apply. The security rules (vault/diary privacy, crypto strength, secrets never leave the device) stay in force even with `RED REDUR`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## BABAT RED GStack-lite workflows

Use the project-local GStack-lite workflows for structured AI engineering reviews. They are adapted from GStack ideas but intentionally do not vendor the full GStack runtime.

Primary commands:
- `/architecture-review`
- `/design-review`
- `/finance-review`
- `/learning-review`
- `/performance-review`
- `/security-review`
- `/release-review`
- `/refactor-review`
- `/bugfix-review`
- `/docs-review`

Rules:
- Read `docs/GSTACK_WORKFLOW.md` before running one of these reviews.
- Keep reviews read-only unless the user explicitly asks for fixes.
- Do not run deploy, browser-daemon, telemetry, GBrain, or auto-commit flows unless explicitly requested and configured.

## OS-Struktur (bindend, Architektur-Neuordnung 2026-07-07)

Die React-App ist in **11 Haupt-Domänen** unter `app/src/apps/<domäne>/<modul>/`
gegliedert (`home, learning, brain, projects, finance, health, documents,
universe, ai, tools, settings`; Zuordnung: `docs/architecture/APP_MAP.md`).
- Neue Module **nur** unter `apps/<domäne>/<modul>` — nie ein neuer Top-Level-Ordner,
  **kein** `app/src/features/` mehr. Keine neue Haupt-Domäne ohne Architekturgrund.
- Rendering über `app/src/registry/moduleRegistry.tsx`; Space-Daten in
  `app/src/registry/spaceRegistry.ts`, Typen/Helfer in `app/src/app/redOsSpaces.ts`.
- Keine Datenmengen im Code (nur kleine Seeds), jede Datei eine Aufgabe, keine neuen
  Root-Dokus (docs/-Unterordner). Prüfen: `node tools/validators/check-structure.mjs`.
