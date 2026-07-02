# BABAT RED Graphify Workflow

## Status

Graphify is integrated as an orientation tool for AI agents. It should help future Codex, Claude, and other agents understand BABAT RED faster before making changes.

Graphify is useful here because BABAT RED already has many Spaces, services, UI files, and generated artifacts. A graph gives a fast map of the codebase without replacing direct file reading.

## Scripts

Run from the repository root:

```bash
npm run graph
npm run graph:update
npm run graph:check
npm run graph:tree
npm run graph:callflow
```

The configured package is `graphifyy`, which exposes the `graphify` CLI through `uvx`.

## Outputs

Main generated artifacts:

- `graphify-out/graph.json`
- `graphify-out/graph.html`
- `graphify-out/GRAPH_REPORT.md`
- `graphify-out/GRAPH_TREE.html`
- `graphify-out/BABAT-RED-callflow.html`

## Ignore Policy

`.graphifyignore` keeps the graph code-focused by ignoring docs, images, PDFs, videos, dependency folders, caches, and local editor files. This avoids unnecessary cost and noise.

Local untracked experiments should not be used as source of truth for the committed graph. Add them to `.graphifyignore` until they are intentionally tracked.

## Agent Workflow

1. Open `SKILL.md`.
2. Read `GRAPH_REPORT.md` for high-level structure.
3. Use `graph.html` or `graph.json` to find likely files.
4. Open real source files before editing.
5. After architecture or code changes, run `npm run graph:update`.
6. Run `npm run graph:check` before finishing.

## Limits

- Graphify does not prove behavior is correct.
- Graph output can lag behind source code if not updated.
- Ignored files will not appear in the graph.
- The graph is an assistant map, not a replacement for tests or direct code review.
