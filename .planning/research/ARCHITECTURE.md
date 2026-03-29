# Architecture Research: Slipdf

**Scope:** Phase 0 + Phase 1  
**Date:** 2026-03-29

## Recommended System Shape

Slipdf should be built as one product with two execution paths:

- **Client path** for all operations that can be completed fully in the browser
- **Server job path** for operations that are heavy, long-running, or unreliable in the browser

The key architectural boundary is not frontend vs backend. The key boundary is:

`Can this operation stay in-browser without violating performance, memory, or privacy promises?`

## Major Components

### Frontend App

- Landing/marketing surface
- PDF intake flow
- Editor shell
- Page rendering
- Client-side editing engine
- Job status UI for server-side operations

### Frontend Editor Core

- File intake and validation
- PDF document/session state
- Page list and ordering state
- Annotation state
- Export orchestration
- Operation routing: client vs server fallback

### API Gateway Layer

- Thin route handlers or typed API client boundary
- Normalizes backend responses
- Avoids leaking backend implementation details into React components

### Backend API

- Job submission endpoints
- Job status endpoints
- Download endpoints
- Validation and safety checks for server-side operations

### Worker Layer

- Compression
- Password protection
- Unlocking
- Later: other heavy PDF operations

### Shared Infrastructure

- Storage abstraction
- Job persistence / status tracking
- Environment-based configuration
- Logging / observability

## Data Flow

### Client-Side Flow

1. User drops/selects PDF
2. Frontend validates file and reads bytes locally
3. PDF.js renders pages
4. Editor state tracks page operations and annotations
5. pdf-lib generates the output PDF in-browser
6. Browser download starts directly

### Server-Side Flow

1. User selects heavy operation or browser limits are exceeded
2. Frontend uploads file to backend endpoint
3. Backend stores source file through storage abstraction
4. Celery task performs processing
5. Job record is updated in DB/cache
6. Frontend polls job status
7. Completed output is streamed/downloaded back to user

## Boundaries That Must Stay Clean

| Boundary | Rule |
|----------|------|
| React components vs editor logic | Components render and dispatch; business logic lives in hooks/lib/store. |
| Frontend editor vs API client | UI never builds raw fetch logic inline. |
| Django API vs service layer | API modules validate/serialize only; services own business logic. |
| Services vs infrastructure | Services depend on abstractions for storage, queue, and job tracking. |
| Tool-specific code vs shared core | PDF tool code lives under a tool namespace; storage/jobs/core stay shared for future tools. |

## Build Order

### Phase 0 Foundation

1. Monorepo structure and developer tooling
2. Frontend app shell and backend app shell
3. Storage abstraction
4. Job model and job polling contract
5. Test/lint/typecheck/CI pipeline
6. Baseline upload/view smoke path

### Phase 1 Editor

1. Single-file upload and rendering
2. Page list model
3. Export path
4. Delete / rotate / reorder
5. Split and merge
6. Annotation layer
7. Server compression / protect / unlock
8. UX polish, mobile, ads, performance

## Architectural Risks

### Coordinate Drift

Annotation overlays can drift from PDF pages when zoom, rotation, and page scaling are not normalized through one transform source of truth.

### State Explosion

If every tool action mutates ad hoc React state, undo/redo, export, and testing become brittle. The editor needs a normalized document/session model early.

### Fallback Ambiguity

If the browser/server routing decision is hidden deep in component code, the product promise becomes inconsistent. The routing rule should be explicit in a service-level decision point.

### Future Tool Expansion

The plugin story should be structural, not marketing-only. Shared infrastructure must be outside the PDF tool module from the start.

## Roadmap Implications

- Foundation and editor work should be separate roadmap phases.
- Job infrastructure deserves its own success criteria.
- Annotation work should not be merged into the same phase as first rendering unless scope is kept narrow.
- Mobile/editor-shell quality should be represented explicitly, not assumed as polish.
