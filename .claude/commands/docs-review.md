# /docs-review

Run a BABAT RED documentation update review.

## Scope

Inspect:

- `README.md` if present
- `docs/architecture/ARCHITECTURE.md`
- `docs/vision/VISION.md`
- `docs/roadmap/ROADMAP.md`
- `CHANGELOG.md`
- `CLAUDE.md`
- `AGENTS.md`
- `SKILL.md`
- `docs/`

## Review Questions

1. Do docs match shipped behavior?
2. Are Space names and responsibilities consistent?
3. Are test commands current?
4. Are Graphify and GStack-lite workflows documented?
5. Are deployment notes accurate?
6. Are stale claims removed or corrected?

## Output

Return missing or stale docs and safe update recommendations.
