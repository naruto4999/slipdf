# Phase 1: Foundation Workspace - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-29
**Phase:** 1-Foundation Workspace
**Areas discussed:** Workspace structure, Local orchestration, Shared boundaries, Developer workflow

---

## Workspace structure

| Option | Description | Selected |
|--------|-------------|----------|
| PRD-exact split | top-level `slipdf-frontend/` and `slipdf-backend/`, matching the PRD directly | ✓ |
| Monorepo apps layout | top-level `apps/frontend/` and `apps/backend/` with shared root configs/scripts | |
| Hybrid recommended | distinct apps with a root workspace for shared tooling/docs/orchestration | |

**User's choice:** PRD-exact split, with the repo structure following the PRD literally enough that `slipdf-frontend/` and `slipdf-backend/` are the canonical app directories.
**Notes:** User also chose a lean repo root and wants the PRD's proposed internal folder structure matched closely from the start rather than using a looser or minimal scaffold.

---

## Local orchestration

| Option | Description | Selected |
|--------|-------------|----------|
| Native-first | run frontend/backend with local package managers and install Postgres/Redis directly on the machine | |
| Docker-first | run the whole stack through Docker Compose from day one | |
| Hybrid recommended | frontend/backend run natively, Postgres and Redis run via Docker Compose | ✓ |

**User's choice:** Hybrid setup with native frontend/backend, Docker-managed Postgres/Redis, manual app startup in separate terminals, and infra-only Compose usage.
**Notes:** User wants per-app `.env.example` files with root-level startup documentation rather than a shared root env source.

---

## Shared boundaries

| Option | Description | Selected |
|--------|-------------|----------|
| Strict separation | frontend and backend stay independent apps with explicit API contracts and no shared runtime code | ✓ |
| Light shared code | allow a small shared package for types/constants from day one | |
| You decide | keep the planner free to choose the least painful option | |

**User's choice:** Strict separation with backend-first contracts and no shared runtime packages in Phase 1.
**Notes:** User prefers to defer shared package extraction until duplication becomes painful instead of scaffolding shared packages early.

---

## Developer workflow

| Option | Description | Selected |
|--------|-------------|----------|
| Standardized root commands | canonical root commands for dev, lint, typecheck, test, and infra start/stop | ✓ |
| Per-app commands only | developers run commands inside each app and root just documents them | |
| Mixed | root commands for common flows, app-local commands still allowed underneath | |

**User's choice:** Standardized root commands with a `Makefile` as the primary task runner, strict local and CI quality gates, and one canonical root onboarding document.
**Notes:** User wants Phase 1 to enforce the quality bar from day one rather than treating lint/type/test as advisory.

## the agent's Discretion

- Exact onboarding filename and document structure.
- Exact Makefile target names beyond the common workflow coverage already selected.
- Exact implementation details for typed API consumption as long as backend remains the contract source of truth.

## Deferred Ideas

None.
