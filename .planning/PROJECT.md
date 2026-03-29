# Slipdf

## What This Is

Slipdf is a fast, browser-first PDF editor focused on letting people open a PDF, make the change they need, and download the result with as little friction as possible. The product is built around privacy-first, mostly client-side PDF editing with a clean, mobile-first interface and no account requirement. Initial project scope covers Phase 0 foundations and Phase 1 PDF editor capabilities from the PRD, while production deployment is intentionally deferred until the product is built and validated.

## Core Value

Users can edit PDFs quickly in the browser without sign-up friction, upload delays for client-side operations, or privacy compromises.

## Requirements

### Validated

- ✓ Build the Phase 0 platform foundation: monorepo structure, Next.js frontend, Django Ninja backend, Celery/Redis, storage abstraction, CI/CD, and local-first development environment. — Validated in Phase 1: Foundation Workspace

### Active

- [ ] Build the Phase 1 browser-based PDF editor covering core client-side operations, server-side heavy operations, and a responsive editing experience aligned to the PRD.
- [ ] Preserve the product promise of zero required sign-up, privacy-first processing, tasteful monetization constraints, and senior-level engineering quality with strong automated test coverage.

### Out of Scope

- User accounts or authentication — explicitly excluded in the PRD for Phase 1.
- Temporary file sharing and real-time collaboration — not part of the initial value proposition and would add significant complexity.
- Native mobile apps — web experience comes first; mobile apps are deferred.
- OCR, AI document understanding, and file conversion — reserved for later phases beyond the initial editor.
- Production deployment execution — architecture must support it, but actual deployment is intentionally deferred until build completion.

## Context

Slipdf is positioned directly against Sejda by removing free-tier friction: no task limits for client-side operations, no aggressive upsells, better privacy, and a cleaner UI. The intended initial domain is `slipdf.pay-per.me`, with `slipdf.com` as a later option if traction justifies it. The product architecture is client-first: PDF.js, pdf-lib, and Fabric.js handle rendering and editing in the browser whenever reliable under the stated file-size and performance limits, while Django, Celery, and server-side PDF tooling are reserved for heavier operations such as compression and password workflows.

The PRD is the source of truth for product scope, technology choices, non-functional targets, project structure, testing expectations, and long-term extensibility. Phase 0 and Phase 1 should both be reflected in planning so the roadmap covers platform setup plus the first real editor release. Deployment strategy remains deployment-agnostic by design, but actual rollout is not part of the current execution scope.

## Constraints

- **Tech stack**: Next.js 15, Django 5.x, Django Ninja, Celery, Redis, PostgreSQL, PDF.js, pdf-lib, Fabric.js, PyMuPDF, and pikepdf — mandated by the PRD as the starting stack.
- **Architecture**: Client-first processing with server fallback only for operations the browser cannot reliably handle — this is a core product differentiator.
- **Privacy**: Files must remain in the browser for client-side flows and must not be logged or unnecessarily uploaded — privacy is a core user promise.
- **Scope**: Planning must cover Phase 0 and Phase 1 only — later platform expansion remains future work.
- **Deployment**: Build first, do not execute deployment yet — deployment readiness matters, deployment action does not.
- **Monetization**: Ads must remain minimal and must never interrupt or degrade the editing workflow — monetization cannot compromise UX.
- **Quality**: Code must follow SOLID, strict typing, conventional commits, and the coverage targets defined in the PRD — engineering standards are non-negotiable.
- **Compatibility**: Mobile-first responsive design with full tablet support and core phone usability — the competitor gap on mobile is part of the product strategy.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use `slipdf_prd_v1.md` as project source of truth | The PRD is already specific about product, stack, quality bar, and roadmap intent | — Pending |
| Initialize planning around Phase 0 + Phase 1 | The product needs both foundation work and the first editor release in the initial roadmap | — Pending |
| Defer deployment execution | The immediate goal is to build the product correctly before spending effort on rollout | — Pending |
| Keep deployment-agnostic architecture from day one | The PRD requires seamless movement from laptop to VPS/cloud without code changes | — Pending |
| Keep frontend and backend as separate top-level apps with a lean repo root | Phase 1 discussion locked the PRD-exact split and avoided premature shared-package structure | ✓ Good |
| Use native app processes with Docker-managed PostgreSQL and Redis for local development | This preserves fast iteration while keeping a consistent dependency baseline and documented worker startup path | ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `$gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `$gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-03-29 after Phase 1 completion*
