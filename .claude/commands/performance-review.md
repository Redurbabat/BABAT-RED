# /performance-review

Run a BABAT RED performance review.

## Scope

Inspect:

- root `index.html`, `style.css`, `sw.js`
- `js/` render paths
- `app/package.json`
- `app/src/`
- `react/` build output
- large assets and generated bundles

## Review Questions

1. Are root app load paths still lightweight?
2. Does the service worker cache the correct files?
3. Are large generated files committed intentionally?
4. Is React bundle growth acceptable?
5. Are animations GPU-friendly and respectful of reduced motion?
6. Are localStorage/IndexedDB operations bounded?
7. Are render loops or intervals cleaned up?
8. Are imports split where useful?

## Checks

Prefer:

- `npm run build` in `app/`
- bundle size inspection from Vite output
- root dev-server HTTP check

## Output

Return performance risks, quick wins, and any bundle/cache concerns.
