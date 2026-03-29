# Requirements: Slipdf

**Defined:** 2026-03-29
**Core Value:** Users can edit PDFs quickly in the browser without sign-up friction, upload delays for client-side operations, or privacy compromises.

## v1 Requirements

### Platform Foundation

- [ ] **PLAT-01**: Maintainer can run the Next.js frontend and Django backend locally from one documented workspace setup.
- [ ] **PLAT-02**: Maintainer can run PostgreSQL, Redis, and Celery locally as part of the documented development workflow.
- [ ] **PLAT-03**: Backend stores files through an injected storage abstraction that supports local disk now and a remote backend later without business-logic changes.
- [ ] **PLAT-04**: Frontend and backend code are organized so additional tool families can be added later without changing the existing PDF tool core.
- [ ] **PLAT-05**: CI blocks merges when linting, type checks, unit tests, integration tests, or E2E tests fail.
- [ ] **PLAT-06**: The app exposes a typed API boundary for server-side PDF operations and job polling.

### File Intake

- [ ] **FILE-01**: User can drag and drop a PDF into the application without creating an account.
- [ ] **FILE-02**: User can select a PDF with a file picker as an accessible fallback to drag and drop.
- [ ] **FILE-03**: User can select multiple PDF files when starting a merge workflow.
- [ ] **FILE-04**: User sees a clear validation error when a file is not a PDF, is corrupted, is encrypted for an unsupported client-side flow, or exceeds supported limits.
- [ ] **FILE-05**: User's PDF remains in the browser for client-side eligible operations.
- [ ] **FILE-06**: User is routed to an appropriate server-assisted flow when a supported operation exceeds browser-safe limits.

### Viewing And Navigation

- [ ] **VIEW-01**: User can open a PDF in the browser and see rendered pages accurately.
- [ ] **VIEW-02**: User can navigate between pages using page controls.
- [ ] **VIEW-03**: User can view page thumbnails or equivalent page-list context for multi-page documents.
- [ ] **VIEW-04**: User can zoom in and out while keeping the document usable on desktop and tablet layouts.
- [ ] **VIEW-05**: User can use core open and view actions on phone layouts.

### Page Operations

- [ ] **PAGE-01**: User can merge multiple PDF files in the browser and download the merged result for browser-safe workloads.
- [ ] **PAGE-02**: User can split a PDF by selected pages or page ranges and download the result.
- [ ] **PAGE-03**: User can reorder pages and download the reordered result.
- [ ] **PAGE-04**: User can delete selected pages and download the updated PDF.
- [ ] **PAGE-05**: User can rotate selected pages and download the updated PDF.
- [ ] **PAGE-06**: User can export and download a valid edited PDF after one or more page operations.

### Annotation

- [ ] **ANNO-01**: User can add highlight annotations and preserve them in the exported PDF.
- [ ] **ANNO-02**: User can add underline annotations and preserve them in the exported PDF.
- [ ] **ANNO-03**: User can draw freehand annotations and preserve them in the exported PDF.
- [ ] **ANNO-04**: User can add text boxes and preserve them in the exported PDF.

### Server Processing

- [ ] **SERV-01**: User can submit a PDF compression request and receive a job identifier for progress tracking.
- [ ] **SERV-02**: User can view job status as pending, running, done, or failed for long-running server operations.
- [ ] **SERV-03**: User can download the completed output of a compression job.
- [ ] **SERV-04**: User can password-protect a PDF through a server-side flow and download the protected result.
- [ ] **SERV-05**: User can unlock a password-protected PDF by supplying the correct password and download the unlocked result.
- [ ] **SERV-06**: Server-side PDF operations are rate-limited and cleaned up automatically so anonymous use does not create unbounded abuse or storage growth.

### Editor Experience

- [ ] **EDIT-01**: User can complete all Phase 0 + Phase 1 features without creating an account or signing in.
- [ ] **EDIT-02**: User sees progress or busy feedback for operations that take longer than 500 ms.
- [ ] **EDIT-03**: User sees human-readable error messages instead of raw exceptions when an operation fails.
- [ ] **EDIT-04**: User can use the core editor flow on tablet layouts.
- [ ] **EDIT-05**: User can use essential open, view, and export actions on phone layouts.
- [ ] **EDIT-06**: User never sees more than one ad unit at a time, and ads never appear inside the active editor canvas or during active processing states.
- [ ] **EDIT-07**: User sees system dark mode preference respected from first load.
- [ ] **EDIT-08**: User gets clear warning before losing unsaved in-browser editing changes through navigation or refresh.

### Quality And Security

- [ ] **QUAL-01**: Maintainer can run automated backend service tests reaching at least 90% coverage for business-logic modules.
- [ ] **QUAL-02**: Maintainer can run automated backend API tests reaching at least 85% coverage for API endpoints.
- [ ] **QUAL-03**: Maintainer can run automated frontend unit and component tests reaching at least 80% coverage for shipped Phase 1 UI.
- [ ] **QUAL-04**: Maintainer can run Playwright coverage for the critical flows: upload and view, merge, split or delete, annotate, and compression download.
- [ ] **QUAL-05**: Application avoids logging PDF file contents during client-side or server-side processing.
- [ ] **QUAL-06**: Server-side file processing runs through isolated, bounded workflows with explicit failure handling.

## v2 Requirements

### Power Features

- **POWR-01**: User can use keyboard shortcuts for common editing operations.
- **POWR-02**: User can crop PDF pages.
- **POWR-03**: User can perform more advanced dark-mode-specific editor customization.

### Platform Expansion

- **PLAT-07**: User can convert files between PDF and other formats.
- **PLAT-08**: User can use OCR or AI-assisted document understanding features.
- **PLAT-09**: User can remove ads through a paid option.
- **PLAT-10**: User can access account-based or collaborative document workflows.

## Out of Scope

| Feature | Reason |
|---------|--------|
| User accounts and authentication | Explicitly excluded from Phase 1 in the PRD and conflicts with the no-friction positioning. |
| Temporary file sharing | Not part of the initial PDF editing value proposition. |
| Real-time collaboration | Large scope increase that shifts the product away from fast solo editing. |
| Native mobile apps | Web-first strategy for initial release. |
| OCR and AI document understanding | Deferred by the PRD to later phases. |
| Generic file conversion suite | Planned for later platform expansion, not initial editor delivery. |
| Rich Acrobat-style content editing inside existing PDFs | High complexity and not necessary for the initial competitive position. |
| Production deployment execution | Architecture readiness matters now, but rollout work is intentionally deferred until the product is built. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PLAT-01 | Phase TBD | Pending |
| PLAT-02 | Phase TBD | Pending |
| PLAT-03 | Phase TBD | Pending |
| PLAT-04 | Phase TBD | Pending |
| PLAT-05 | Phase TBD | Pending |
| PLAT-06 | Phase TBD | Pending |
| FILE-01 | Phase TBD | Pending |
| FILE-02 | Phase TBD | Pending |
| FILE-03 | Phase TBD | Pending |
| FILE-04 | Phase TBD | Pending |
| FILE-05 | Phase TBD | Pending |
| FILE-06 | Phase TBD | Pending |
| VIEW-01 | Phase TBD | Pending |
| VIEW-02 | Phase TBD | Pending |
| VIEW-03 | Phase TBD | Pending |
| VIEW-04 | Phase TBD | Pending |
| VIEW-05 | Phase TBD | Pending |
| PAGE-01 | Phase TBD | Pending |
| PAGE-02 | Phase TBD | Pending |
| PAGE-03 | Phase TBD | Pending |
| PAGE-04 | Phase TBD | Pending |
| PAGE-05 | Phase TBD | Pending |
| PAGE-06 | Phase TBD | Pending |
| ANNO-01 | Phase TBD | Pending |
| ANNO-02 | Phase TBD | Pending |
| ANNO-03 | Phase TBD | Pending |
| ANNO-04 | Phase TBD | Pending |
| SERV-01 | Phase TBD | Pending |
| SERV-02 | Phase TBD | Pending |
| SERV-03 | Phase TBD | Pending |
| SERV-04 | Phase TBD | Pending |
| SERV-05 | Phase TBD | Pending |
| SERV-06 | Phase TBD | Pending |
| EDIT-01 | Phase TBD | Pending |
| EDIT-02 | Phase TBD | Pending |
| EDIT-03 | Phase TBD | Pending |
| EDIT-04 | Phase TBD | Pending |
| EDIT-05 | Phase TBD | Pending |
| EDIT-06 | Phase TBD | Pending |
| EDIT-07 | Phase TBD | Pending |
| EDIT-08 | Phase TBD | Pending |
| QUAL-01 | Phase TBD | Pending |
| QUAL-02 | Phase TBD | Pending |
| QUAL-03 | Phase TBD | Pending |
| QUAL-04 | Phase TBD | Pending |
| QUAL-05 | Phase TBD | Pending |
| QUAL-06 | Phase TBD | Pending |

**Coverage:**
- v1 requirements: 46 total
- Mapped to phases: 0
- Unmapped: 46 ⚠️

---
*Requirements defined: 2026-03-29*
*Last updated: 2026-03-29 after initialization*
