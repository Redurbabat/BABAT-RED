---
name: gstack-babat-red
description: BABAT RED's lightweight GStack-inspired AI engineering workflow. Use for architecture reviews, UI/UX reviews, Finance and Learning Space reviews, performance reviews, security reviews, documentation updates, release checks, refactoring, and bugfix investigation in this repository.
---

# BABAT RED GStack-lite Skill

Use this skill when the user asks for GStack-style planning, review, QA, release readiness, refactoring, bugfix, security, performance, design, Finance, or Learning workflow.

## Ground Rules

- Read `SKILL.md`, `docs/GSTACK_WORKFLOW.md`, and the relevant command file under `.claude/commands/`.
- Use Graphify first for architecture orientation when `graphify-out/graph.json` exists.
- Keep the live Vanilla app stable.
- Do not delete data or run destructive commands.
- Do not vendor upstream GStack.
- Do not add dependencies for workflow-only tasks.
- Review-only commands must not modify code unless the user explicitly asks for fixes.

## Available Project Commands

- `/architecture-review`: architecture, data flow, blast radius, tests.
- `/design-review`: visual quality, premium UI, spacing, accessibility, responsive behavior.
- `/finance-review`: Finance Space data safety, imports, reports, privacy, workflows.
- `/learning-review`: Learning and electrician modules, grade-6 target, schema trainer, exam/flashcard flow.
- `/performance-review`: bundle size, cache, service worker, render cost, localStorage/IndexedDB costs.
- `/security-review`: local data, vault crypto, secrets, dependencies, sync, AI trust boundaries.
- `/release-review`: readiness before push/deploy, tests, docs, service worker cache.
- `/refactor-review`: identify scoped refactors without behavior drift.
- `/bugfix-review`: reproduce, isolate, fix, regress-test.
- `/docs-review`: update docs after shipped changes.

## Output Contract

Every review should end with:

- Verdict: pass / pass with concerns / block.
- Top findings ordered by risk.
- Files inspected.
- Tests or checks run.
- Recommended next action.
