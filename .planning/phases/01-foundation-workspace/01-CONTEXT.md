# Phase 1: Foundation Workspace - Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 establishes the Slipdf foundation workspace: repo structure, local development workflow, service boundaries, storage abstraction boundaries, and CI contract. This phase sets the canonical scaffold for the project without adding end-user PDF editing capabilities or deployment execution.

</domain>

<decisions>
## Implementation Decisions

### Workspace Structure
- **D-01:** Use the PRD-exact top-level split with `slipdf-frontend/` and `slipdf-backend/` as the canonical app directories.
- **D-02:** Keep the repo root lean. Root contents should focus on shared docs, `.planning/`, CI, env examples, and orchestration files such as `Makefile` and `docker-compose.yml`.
- **D-03:** Match the PRD's proposed internal folder structure closely from the start so later phases build on the same named directories and file layout.

### Local Orchestration
- **D-04:** Use a hybrid local setup: frontend and backend run natively, while PostgreSQL and Redis run via Docker Compose.
- **D-05:** Developers should start frontend and backend manually in separate terminals rather than through a root process runner.
- **D-06:** Keep Docker Compose limited to infrastructure dependencies in Phase 1: PostgreSQL and Redis only.
- **D-07:** Use per-app environment files plus root-level documentation. Each app should have its own `.env.example`, and the repo root should document prerequisites, startup order, and exact commands.

### Shared Boundaries
- **D-08:** Maintain strict frontend/backend separation in Phase 1. The two apps should remain independent with explicit API contracts and no shared runtime code.
- **D-09:** Treat backend-owned schemas and contracts as the initial source of truth for shared concerns like storage, job models, and API contracts. The frontend should consume them through explicit client code rather than shared runtime packages.
- **D-10:** Defer shared package extraction until the pain is real. Some duplication is acceptable early if it keeps Phase 1 simpler and cleaner.

### Developer Workflow
- **D-11:** Standardize canonical root commands for common workflows such as dev, lint, typecheck, test, and infrastructure start/stop.
- **D-12:** Use a `Makefile` as the primary root task runner for these workflows.
- **D-13:** Enforce strict quality gates from day one in both local workflow and CI: lint, typecheck, and tests are normal pre-merge expectations.
- **D-14:** Maintain one canonical root onboarding document that explains prerequisites, infrastructure startup, app startup, environment setup, and core commands.

### the agent's Discretion
- Exact naming of root documentation files as long as there is one canonical onboarding entry point.
- Exact implementation details of the storage abstraction and typed API client boundary, as long as they preserve the strict app separation and backend-owned contract rule.
- Exact `Makefile` target names beyond the required common workflows.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product And Phase Scope
- `slipdf_prd_v1.md` — product source of truth, target stack, project structure, and engineering standards for Phase 0 + Phase 1.
- `.planning/PROJECT.md` — project-level constraints, scope boundaries, and initialization decisions.
- `.planning/REQUIREMENTS.md` — locked requirements for Platform Foundation (`PLAT-01` through `PLAT-06`).
- `.planning/ROADMAP.md` — Phase 1 goal, dependencies, canonical refs, success criteria, and initial plan breakdown.

### Foundation Research
- `.planning/research/STACK.md` — recommended stack choices and cautions for Next.js, Django, Celery, storage, and PDF tooling.
- `.planning/research/ARCHITECTURE.md` — recommended system shape, major boundaries, build order, and infrastructure responsibilities for foundation work.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No application code exists yet. Phase 1 is creating the initial reusable assets and directory structure.

### Established Patterns
- Current repo state is planning-first only: `.planning/`, `slipdf_prd_v1.md`, and `CLAUDE.md` exist, but no frontend or backend scaffold exists yet.
- The PRD is the required structural pattern source for initial repo and app layout.

### Integration Points
- New code should anchor around the two top-level apps: `slipdf-frontend/` and `slipdf-backend/`.
- Root-level orchestration must connect native frontend/backend startup with Docker-managed PostgreSQL and Redis.
- CI and root commands must coordinate both app directories from the repo root without introducing shared runtime packages.

</code_context>

<specifics>
## Specific Ideas

- The repository should follow the PRD literally enough that the documented frontend and backend structures become the actual starting scaffold.
- Local iteration speed matters more than containerizing everything in Phase 1.
- The root should act as the orchestration and onboarding surface, not as a third application layer.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 01-foundation-workspace*
*Context gathered: 2026-03-29*
