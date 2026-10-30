## Universal AI handoff

Before any AI assistant changes this project, read these files in this order:

0. `docs/RED_QUALITAETS_GEHIRN.md` (Standing Instructions: verifizieren,
   Sicher/Wahrscheinlich/Annahme markieren, Selbst-Angriff, finales Gate — gilt für JEDE Antwort)
1. `AI_START_HERE.md`
2. `RED_CONSTITUTION.md` (31 binding engineering rules — applies to EVERY AI)
3. `AGENTS.md`
4. `CLAUDE.md`
5. `docs/vision/VISION.md`
6. `docs/design/RED_VISUAL_STANDARD.md` (binding visual standard for every AI)
7. `docs/roadmap/ROADMAP.md`
8. `docs/RED_OS_NEXT_EXPANSION_PLAN.md`
9. Relevant module files under `app/src/apps/`, `app/src/components/`, and `app/src/registry/`

Rules:
- GitHub `main` is the source of truth.
- Do not push old local branches over `main`.
- Work additively; do not delete features or user data.
- Keep the current RED OS navigation and design structure stable unless the user explicitly asks for a redesign.
- Every UI change must follow `docs/design/RED_VISUAL_STANDARD.md`. This applies equally to Codex, Claude Code, Claude, Gemini, Cursor, Copilot, RED agents, and human contributors. The classic graphite/ivory/gold visual language is the default; older Aurora/Neon/Maximal-Wow notes are historical or optional modes, not the baseline.
- For UI work, also read the complete local `.claude/skills/touch-kit/SKILL.md` and relevant references (explicit user instruction, 2026-09-27). Follow `docs/design/TOUCH-KIT-INTEGRATION.md`: keep the pinned upstream manifest and skill snapshot unchanged; adapt product
  behavior outside the vendor tree. The repair continuation on 2026-10-30 records
  six reviewed compatibility/correction patches under `tools/vendor-patches/touch-kit/`
  (see `docs/design/TOUCH-KIT-PATCHES.md`). Only those exact diffs are accepted by
  the integrity guard; this is not permission for undocumented vendor edits.
  Run `npm run test:touch-kit`; never blindly overwrite local changes when upgrading the kit.
- For sensitive data such as finance, health, passwords, taxes, private chats, and personal documents, ask before indexing, uploading, or sending to any external AI/API.
- Mark uncertain facts with `(?)`.
- Answer the user in German unless they ask otherwise.
- See `docs/RED_HEALTH_OS_BLUEPRINT.md` before implementing Health OS features.
- See `docs/RED_OS_NEXT_EXPANSION_PLAN.md` before expanding Learning, Languages, Knowledge, or RED Council.
- **The former override code word `RED REDUR` is REVOKED** (user order 2026-07-10, `RED-ARBEITSAUFTRAG.md` A7 / `RED_CONSTITUTION.md` REGEL 32): it bypassed the protection and review rules and must no longer be honored. Security and review rules apply ALWAYS. For uninterrupted work sessions, follow the work-through rule in `RED-ARBEITSAUFTRAG.md` A4 instead (plan → execute all steps; hard stop exceptions in A4.5).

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

## Aktuelle Orientierung

Aufgaben nur aus `docs/roadmap/ROADMAP.md`; Zuständigkeiten in
`docs/architecture/STRUKTUR.md`. `WOCHE.md` protokolliert Ergebnisse,
`BACKLOG-500.md` ist Verlauf.

## OS-Struktur (bindend, Architektur-Neuordnung 2026-07-07)

Die React-App ist in **11 Haupt-Domänen** unter `app/src/apps/<domäne>/<modul>/`
gegliedert (`home, learning, brain, projects, finance, health, documents,
universe, ai, tools, settings`; Zuordnung: `docs/architecture/APP_MAP.md`).
- Neue Module **nur** unter `apps/<domäne>/<modul>` — nie ein neuer Top-Level-Ordner,
  **kein** `app/src/features/` mehr. Keine neue Haupt-Domäne ohne Architekturgrund.
- Statischer Feature-Bestand: `app/src/kernel/registry/featureCatalog.ts`;
  Produktprojektion: `featureRegistry.ts`, Apps/Sections: `domainRegistry.ts`.
- Rendering über `app/src/registry/moduleRegistry.tsx`; Space-Daten in
  `app/src/registry/spaceRegistry.ts`, Typen/Helfer in `app/src/app/redOsSpaces.ts`.
- Keine Datenmengen im Code (nur kleine Seeds), jede Datei eine Aufgabe, keine neuen
  Root-Dokus (docs/-Unterordner). Prüfen: `node tools/validators/check-structure.mjs`.

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

> Hinweis (Betreiber-Workflow): Die MUST-Regeln unten gelten NUR, wenn die GitNexus-MCP-Tools
> in der Session verfügbar sind. Ohne den MCP-Server: normale Sorgfalt + bestehende E2E/Validator-Kadenz.

This project is indexed by GitNexus as **BABAT-RED** (20468 symbols, 49061 relationships, 300 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> Index stale? Run `node .gitnexus/run.cjs analyze` from the project root — it auto-selects an available runner. No `.gitnexus/run.cjs` yet? `npx gitnexus analyze` (npm 11 crash → `npm i -g gitnexus`; #1939).

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows. For regression review, compare against the default branch: `detect_changes({scope: "compare", base_ref: "main"})`.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `query({search_query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `context({name: "symbolName"})`.
- For security review, `explain({target: "fileOrSymbol"})` lists taint findings (source→sink flows; needs `analyze --pdg`).

## Never Do

- NEVER edit a function, class, or method without first running `impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `rename` which understands the call graph.
- NEVER commit changes without running `detect_changes()` to check affected scope.

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/BABAT-RED/context` | Codebase overview, check index freshness |
| `gitnexus://repo/BABAT-RED/clusters` | All functional areas |
| `gitnexus://repo/BABAT-RED/processes` | All execution flows |
| `gitnexus://repo/BABAT-RED/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->
