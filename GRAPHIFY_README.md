# Graphify for BABAT RED

Graphify builds a project knowledge graph so future AI agents can understand BABAT RED faster without reading every file first.

## Installation

Official package:

```powershell
irm https://astral.sh/uv/install.ps1 | iex
uv tool install graphifyy
```

The package name is `graphifyy`; the CLI command is `graphify`.

## Generate Or Update The Graph

From the repository root:

```powershell
npm run graph
npm run graph:update
npm run graph:check
```

The default BABAT RED setup is code-only so it does not require API keys or paid model calls. Markdown, HTML, PDFs, and images are ignored in `.graphifyignore` by default. Enable them later only when you intentionally configure an LLM or local Ollama backend.

Generated files live in `graphify-out/`:

- `graphify-out/graph.json`
- `graphify-out/GRAPH_REPORT.md`
- `graphify-out/graph.html`
- `graphify-out/GRAPH_TREE.html`
- `graphify-out/BABAT-RED-callflow.html`

Extra useful commands:

```powershell
npm run graph:tree
npm run graph:callflow
uvx --from graphifyy graphify query "How does Finance connect to workspace navigation?"
uvx --from graphifyy graphify explain "renderLernenDashboard"
uvx --from graphifyy graphify path "WORKSPACES" "renderFinanzenDashboard"
```

## BABAT RED Domains

When querying the graph, use these domain names:

- Finance
- Learning
- Documents
- Wardrobe
- AI
- Health
- Dashboard
- Settings
- Shared Components
- Services
- Utilities

The repo also includes `graphify.domains.json` with patterns and query hints for these areas.

## How Codex And Claude Should Use It

1. Start with `graphify-out/GRAPH_REPORT.md` for orientation.
2. Use targeted graph queries before broad file searches.
3. Use `graphify explain "<symbol or file>"` for local context.
4. Use `graphify path "<A>" "<B>"` when tracing relationships between areas.
5. Read source files only after narrowing scope with the graph.

## Best Practices

- Re-run `npm run graph:update` after meaningful code changes.
- Re-run `npm run graph` after large refactors.
- Keep `.graphifyignore` focused so generated bundles and caches do not dominate the graph.
- Treat graph output as navigation support, not as truth replacing source code.
- Do not put secrets, local backups, or private exports into graph input folders.

## Limits

- Graphify is excellent for structural code understanding, but generated graphs can become noisy.
- HTML visualization can become heavy on very large graphs.
- Docs, HTML, PDFs, and images may require an LLM backend for semantic extraction; code AST extraction is local.
- The graph can be stale if it is not regenerated after code changes.

## Alternatives

For BABAT RED, Graphify is a good fit because it gives agents a code graph plus browser-readable artifacts. Alternatives worth watching:

- `repomix`: good for compacting a repo into a single AI-readable file, but less useful for relationship queries.
- Sourcegraph/Cody-style code search: strong search, but not a committed local graph artifact.
- Custom architecture docs: precise and human-written, but slower to keep updated.

Recommendation: use Graphify as the persistent map, and keep `ARCHITECTURE.md`, `CLAUDE.md`, `SKILL.md`, and this README as the human design layer.
