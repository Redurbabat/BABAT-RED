# WORKFLOWS — Verfügbare Abläufe

## Review-Commands (GStack-lite, bestehend) — ⭐⭐⭐⭐⭐
`/architecture-review` · `/design-review` · `/finance-review` ·
`/learning-review` · `/performance-review` · `/security-review` ·
`/release-review` · `/refactor-review` · `/bugfix-review` · `/docs-review`

## Neue ECC-Skills (kuratiert) — ⭐⭐⭐⭐
Kontextabhängig genutzt bzw. per `/<skill>` aufrufbar:
`accessibility` · `frontend-a11y` · `frontend-patterns` ·
`frontend-design-direction` · `react-patterns` · `react-performance` ·
`react-testing` · `e2e-testing`

## Sub-Agenten (kuratiert) — siehe AI_AGENTS.md
Für gezielte Prüfungen einzelner Dateien/PRs (z. B. `react-reviewer` für .tsx,
`typescript-reviewer` für Typ-Sicherheit, `security-reviewer` nach Krypto-/
Auth-Änderungen, `a11y-architect` für Barrierefreiheit).

## Typischer Ablauf einer Änderung an BABAT RED
1. Ändern (React `app/` oder Vanilla) — additiv, klein.
2. `tsc -b` + `oxlint` (React) bzw. `node --check` (Vanilla).
3. Passenden Reviewer/Skill drüberlaufen lassen.
4. Im echten Browser (Playwright) verifizieren + Screenshot.
5. Branch → PR → nach OK mergen (Vercel deployt `main`).
6. SW-Cache bumpen bei Vanilla-Dateien; `/react/` cacht der SW nicht mehr.

## Graphify
`graphify query "<frage>"` für Code-Fragen; `graphify update .` nach Umbauten.
