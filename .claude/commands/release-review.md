# /release-review

Run a BABAT RED release readiness check before push, PR, merge, or deploy.

## Scope

Inspect the current diff and release surface.

## Required Checks

- `git status -sb`
- `git diff --check`
- root dev-server HTTP check for `index.html`
- `npm run build` in `app/` when React changed
- `npm run lint` in `app/` when React changed
- `npm run graph:update` when code structure changed
- `npm run graph:check` when Graphify artifacts changed
- service worker cache review when root cached files changed

## Review Questions

1. Are unrelated files staged?
2. Are untracked user files left untouched?
3. Is the live Vanilla app protected?
4. Are docs updated?
5. Are generated artifacts intentional?
6. Does the release need a service worker cache bump?
7. Are there known test gaps?

## Output

Return go/no-go, exact checks run, commit readiness, and remaining risks.
