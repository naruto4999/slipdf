<!-- GSD:project-start source:PROJECT.md -->
## Project

**Slipdf**

Slipdf is a fast, browser-first PDF editor focused on letting people open a PDF, make the change they need, and download the result with as little friction as possible. The product is built around privacy-first, mostly client-side PDF editing with a clean, mobile-first interface and no account requirement. Initial project scope covers Phase 0 foundations and Phase 1 PDF editor capabilities from the PRD, while production deployment is intentionally deferred until the product is built and validated.

**Core Value:** Users can edit PDFs quickly in the browser without sign-up friction, upload delays for client-side operations, or privacy compromises.

### Constraints

- **Tech stack**: Next.js 15, Django 5.x, Django Ninja, Celery, Redis, PostgreSQL, PDF.js, pdf-lib, Fabric.js, PyMuPDF, and pikepdf — mandated by the PRD as the starting stack.
- **Architecture**: Client-first processing with server fallback only for operations the browser cannot reliably handle — this is a core product differentiator.
- **Privacy**: Files must remain in the browser for client-side flows and must not be logged or unnecessarily uploaded — privacy is a core user promise.
- **Scope**: Planning must cover Phase 0 and Phase 1 only — later platform expansion remains future work.
- **Deployment**: Build first, do not execute deployment yet — deployment readiness matters, deployment action does not.
- **Monetization**: Ads must remain minimal and must never interrupt or degrade the editing workflow — monetization cannot compromise UX.
- **Quality**: Code must follow SOLID, strict typing, conventional commits, and the coverage targets defined in the PRD — engineering standards are non-negotiable.
- **Compatibility**: Mobile-first responsive design with full tablet support and core phone usability — the competitor gap on mobile is part of the product strategy.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Frontend
| Area | Recommendation | Confidence | Why |
|------|----------------|------------|-----|
| App framework | Next.js 15.x App Router | High | Strong fit for marketing + tool surface, route handlers, SSR landing pages, and a single TypeScript frontend platform. |
| React | React 19.x with strict TypeScript | High | Aligns with Next.js 15 and keeps component/tooling support current. |
| Styling | Tailwind CSS 4.x | Medium | Fast to ship with a constrained design system, though keep tokens/components disciplined to avoid utility sprawl. |
| State | Zustand for editor state only | High | Lightweight, easy to reason about, avoids overbuilding for a single-tool editor. |
| PDF rendering | `pdfjs-dist` 5.x | High | PDF.js remains the standard browser rendering layer and is the safest default for page rendering and text layer support. |
| Client-side PDF mutation | `pdf-lib` 1.x | Medium | Good fit for merge, split, reorder, rotate, delete, metadata, and download flows. Limits appear on very large or edge-case PDFs, so server fallback matters. |
| Annotation interaction | Fabric.js 6.x | Medium | Good object/canvas interaction layer for freehand, text boxes, and overlays. Needs careful integration with PDF page coordinate transforms. |
| Drag and drop | Native browser DnD + small helper lib only if needed | High | Avoid unnecessary dependency weight. |
| Forms / validation | Zod 4.x or native validation for thin inputs | Medium | Most editor flows are file-driven; avoid heavy form infrastructure. |
| Testing | Vitest, React Testing Library, Playwright | High | Matches the PRD and the current standard setup for fast unit/component coverage plus browser E2E. |
### Backend
| Area | Recommendation | Confidence | Why |
|------|----------------|------------|-----|
| Web framework | Django 5.2 LTS | High | Stable LTS base with strong ecosystem, admin/debugging strengths, and long support window. |
| API layer | Django Ninja | High | Strong fit for typed API contracts, OpenAPI docs, router-based modularization, and faster API ergonomics than DRF for this use case. |
| Async jobs | Celery 5.5/5.6 line + Redis broker | High | Mature, proven background-job stack for compression/protect/unlock flows. |
| Database | PostgreSQL 17 | High | Mature, reliable relational store; more than enough for jobs, metadata, and future account/features growth. |
| Cache / rate limit store | Redis 8 | Medium | Good operational fit for job state and coarse rate limiting; features beyond that are unnecessary here. |
| Local object storage | Filesystem-backed storage abstraction | High | Best fit for Phase 0/1 and local-first development. |
| Cloud object storage | Cloudflare R2 behind the same storage interface | High | Cheap enough later, easy migration path, aligns with PRD. |
| Testing | pytest, pytest-django, factory_boy | High | Standard, fast, maintainable testing stack for Django services and APIs. |
### PDF Processing
| Operation area | Recommendation | Confidence | Why |
|----------------|----------------|------------|-----|
| Browser rendering | PDF.js | High | Best-supported open source option for rendering and navigation. |
| Browser editing | pdf-lib for document mutation | Medium | Strong for structural edits and export, weaker for some advanced editing cases; keep scope disciplined. |
| Browser annotation UI | Fabric.js overlay stored as editor state then flattened into PDF | Medium | Practical for rich interaction, but coordinate mapping and zoom consistency need explicit architecture. |
| Server compression / optimization | PyMuPDF 1.26.x first, benchmark against pikepdf/qpdf for file-size outcomes | Medium | Fast, capable PDF processing library, but license/commercial considerations need review before long-term commitment. |
| Password protect / unlock | pikepdf 10.x | High | Strong fit for encryption/decryption and PDF structural operations. |
## PRD Alignment
### Strong choices already in the PRD
- Next.js 15 is still a solid frontend choice.
- Django 5.x + Django Ninja is a good productivity/maintainability tradeoff.
- Celery + Redis remains the pragmatic queue stack.
- PDF.js for rendering is the obvious default.
- pdf-lib is a credible choice for Phase 1 client-side editing operations.
- pikepdf is a good fit for password workflows.
- Local storage abstraction first, R2 later, is the right deployment-agnostic shape.
### Risky or easy-to-misuse choices in the PRD
- **Fabric.js for annotations:** workable, but the hard part is not drawing. The hard part is syncing page zoom, scroll, rotation, and PDF coordinate systems without drift.
- **PyMuPDF for compression:** technically strong, but license/commercial implications need explicit review before treating it as a forever default.
- **Django + Next.js split too early:** acceptable here because the product already expects background jobs and future multi-tool growth, but avoid duplicating auth/session/business logic in both layers.
- **Monorepo with fully separated frontend/backend apps:** good long-term, but Phase 0 should keep tooling minimal and avoid overengineering package/build orchestration.
## What Not To Use
| Avoid | Why |
|-------|-----|
| A full commercial PDF SDK in Phase 0/1 | Fastest path to features, but it undermines the PRD’s control, cost, and privacy positioning. Revisit only if open-source limitations block core workflows. |
| Redux Toolkit for core editor state | Too much ceremony for the initial product shape. |
| Django REST Framework instead of Ninja | Good framework, but heavier than needed for a typed, narrow API surface. |
| WebSockets in Phase 0/1 for job status | Polling is simpler and good enough for the listed server jobs. |
| Kubernetes / microservices early | Operational overhead without product benefit. |
| Storing all uploads on the server by default | Violates the product promise and increases cost/privacy risk. |
## Version Notes
- Next.js 15 is stable and production-ready.
- Django 5.2 is the current LTS line.
- Celery stable docs are now on 5.6, so pin a tested 5.5/5.6 version deliberately rather than using floating latest.
- PDF.js current stable prebuilt line is 5.4.x.
- PyMuPDF docs currently cover 1.26.7.
- pikepdf docs currently show 10.5.x.
## Implementation Guidance For Roadmap
## Sources
- Next.js 15 official release post
- Django 5.2 release notes
- Django Ninja official docs
- Celery stable docs / 5.5 release notes
- PDF.js official docs
- Fabric.js official docs
- PyMuPDF official docs
- pikepdf official docs
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
