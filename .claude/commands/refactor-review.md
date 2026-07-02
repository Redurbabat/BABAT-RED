# /refactor-review

Run a BABAT RED refactoring review.

## Scope

Use for structural cleanup before editing. Do not refactor by default.

## Refactor Rules

- Refactor only when it reduces real complexity or duplication.
- Do not mix broad refactors with behavior changes.
- Keep live Vanilla changes minimal.
- Prefer service extraction in React only when multiple features benefit.
- Preserve data shape.

## Review Questions

1. What duplication is real?
2. What behavior must remain unchanged?
3. What files are in scope?
4. Can the refactor be split into smaller commits?
5. What tests/checks prove no behavior drift?
6. Does Graphify reveal hidden coupling?

## Output

Return a scoped refactor plan with a stop line: what not to touch.
