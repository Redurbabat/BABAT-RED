# /architecture-review

Run a BABAT RED architecture review before large implementation work or after structural changes.

## Scope

Inspect:

- `SKILL.md`
- `docs/architecture/ARCHITECTURE.md`
- `CLAUDE.md`
- `AGENTS.md`
- `docs/GSTACK_WORKFLOW.md`
- `graphify-out/GRAPH_REPORT.md` when present
- impacted Vanilla files under `js/`, `index.html`, `style.css`, `sw.js`
- impacted React files under `app/src/`

## Review Questions

1. Does the change preserve the live Vanilla app?
2. Does it respect the Multi-Space model?
3. Is the React/Vite app still parallel unless explicitly migrated?
4. Are shared concerns placed in services, utilities, or shared components?
5. Is the blast radius small enough?
6. Are data migrations avoided or documented?
7. Are tests/checks identified?
8. Does Graphify need an update?

## Output

Return:

- Verdict: pass / pass-with-concerns / block
- Architecture risks ordered by severity
- Files inspected
- Missing tests or docs
- Recommended next step
