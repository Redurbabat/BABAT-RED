# BABAT RED GStack-lite Workflow

## Decision

GStack is valuable for BABAT RED as a workflow model: plan, review, test, ship, document, and reflect. The full upstream runtime is intentionally not vendored into this repository.

BABAT RED integrates a lightweight, project-specific version:

- Claude project commands in `.claude/commands/`
- Codex skill in `.codex/skills/gstack-babat-red/SKILL.md`
- Routing notes in `CLAUDE.md`, `AGENTS.md`, and `SKILL.md`
- No new app dependencies
- No telemetry, browser daemon, deployment automation, iOS tools, or GBrain setup

## Why Not Full GStack Runtime

The upstream GStack repo contains many powerful pieces: slash-command skills, browser automation, release automation, security review, model benchmarking, GBrain sync, iOS QA, telemetry, and self-updating setup scripts.

For BABAT RED right now, the full runtime is too broad because:

- the live app is a local-first static Vanilla app
- React/Vite is a parallel port, not the production root
- deployment is handled through GitHub/Vercel, not a GStack ship pipeline
- browser-daemon and cookie workflows would add operational risk
- GBrain would overlap with the existing Graphify integration
- team-mode auto-update would add moving parts before the project needs them

## Integrated Components

### 1. Structured Review Commands

Project commands live in `.claude/commands/`:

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

Each command is a Markdown workflow tuned for BABAT RED's structure and risk profile.

### 2. Agent Routing

`CLAUDE.md`, `AGENTS.md`, and `SKILL.md` point agents toward these workflows when the task matches review, planning, release, security, performance, refactor, docs, or bugfix work.

### 3. Graphify Alignment

GStack-lite does not replace Graphify. Use Graphify for codebase orientation, then use GStack-lite for decision quality and review discipline.

## Not Integrated

- Upstream `setup` scripts: not needed, can mutate global Claude/Codex state.
- Browser daemon and cookie import: useful later, not safe as default.
- `/ship` and `/land-and-deploy`: not integrated because deploy decisions should remain explicit.
- Telemetry and analytics: not integrated.
- Continuous checkpoint mode: not integrated; commit intentionally.
- GBrain sync: not integrated; Graphify already covers local project graph needs.
- iOS QA: not relevant to current BABAT RED surface.
- Benchmark model CLIs: not needed for app development yet.

## How To Use

1. Start with the desired command, for example `/learning-review`.
2. The agent reads the corresponding `.claude/commands/*.md` file.
3. The agent inspects relevant code and Graphify output.
4. The agent returns findings and recommendations.
5. Fixes are applied only when the user asks for implementation.

## Required Checks By Area

Architecture:
- `SKILL.md`
- `ARCHITECTURE.md`
- `graphify-out/GRAPH_REPORT.md`
- impacted Vanilla or React files

Design:
- `VISION.md`
- `docs/ANIMATION_SYSTEM.md`
- root `style.css` and/or `app/src/index.css`
- rendered UI when available

Finance:
- `js/finanzen/`
- `js/finanzen-pro.js`
- `app/src/features/finanzen/`
- CSV import and validator logic

Learning:
- `js/workspace.js`
- `js/elektriker.js`
- `app/src/features/elektriker/`
- `app/src/features/schule/`
- `app/src/features/flashcards/`

Security:
- `js/auth.js`
- `js/pro.js`
- `app/src/features/passwort/`
- `app/src/features/cloud/`
- `supabase/`
- package lockfiles

Release:
- `sw.js` cache behavior
- `npm run build` in `app/`
- `npm run lint` in `app/`
- root dev-server check
- docs and graph updates

## Output Format

Use this shape for all GStack-lite review outputs:

```text
VERDICT: pass | pass-with-concerns | block

Scope:
- ...

Findings:
1. [severity] file:line - problem
   Fix / recommendation: ...

Checks run:
- ...

Files inspected:
- ...

Next best step:
- ...
```

## Maintenance

Update this file when adding or changing project commands. If a command affects code structure, run Graphify update afterward.
