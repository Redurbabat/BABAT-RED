# BABAT RED AI Agent Workflow

## First Read

For every meaningful BABAT RED task, start with:

1. `SKILL.md`
2. `AGENTS.md`
3. `GRAPHIFY_README.md`
4. Relevant docs in `docs/`
5. Relevant source files

## Working Order

1. Inspect the current state with `git status -sb`.
2. Identify whether the task targets the live Vanilla app, the React app, docs, graph artifacts, or deployment.
3. Keep unrelated user changes untouched.
4. Make the smallest useful implementation.
5. Test the changed surface.
6. Update Graphify artifacts when architecture or code structure changed.
7. Summarize changed files and residual risk.

## Live App Safety

The root Vanilla app is treated as the live app. Avoid broad rewrites there. If root cached files change, check service worker behavior.

The React app in `app/` is the safer place for new architecture experiments such as Motion, shared UI primitives, and future Space routing.

## Space Architecture

Each major area should behave like an app:

- Own dashboard
- Own navigation
- Own settings where needed
- Own accent style
- Shared services only where the logic is truly shared

Finance, Learning, Documents, Wardrobe, AI, Health, Dashboard, and Settings should not bleed into each other unless a global switcher or system-level view is being built.

## Forbidden Without Explicit Approval

- Delete user data.
- Reset databases.
- Add paid AI APIs.
- Deploy production changes.
- Replace the live app with React.
- Commit unrelated untracked files.
- Hide failed tests.

## Quality Bar

BABAT RED should feel premium, technical, calm, and useful. Build real workflow value first, then add animation and polish where it clarifies the experience.
