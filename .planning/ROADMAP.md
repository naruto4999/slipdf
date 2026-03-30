# Roadmap: Slipdf

## Overview

Slipdf v1.0 moves from platform foundation to a production-ready Phase 1 PDF editor without executing deployment. The roadmap deliberately separates infrastructure, editor core, structural editing, annotations, server-side heavy operations, experience polish, and quality hardening so each phase delivers a coherent slice while keeping the core product promise intact: fast, privacy-respecting PDF editing with no sign-up friction.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions if needed later

- [x] **Phase 1: Foundation Workspace** - Establish the monorepo, service boundaries, storage abstraction, and engineering pipeline.
- [ ] **Phase 2: Intake And Viewing Core** - Make local PDF intake, validation, rendering, and navigation work reliably in the browser.
- [ ] **Phase 3: Structural Editing** - Deliver merge, split, reorder, delete, rotate, and export for browser-safe workloads.
- [ ] **Phase 4: Annotation Layer** - Add stable highlight, underline, freehand, and text annotation workflows.
- [ ] **Phase 5: Server Processing** - Add job-backed compression, protect, and unlock flows with explicit server-side safeguards.
- [ ] **Phase 6: Editor Experience Shell** - Finish no-signup, progress/error UX, responsive editor shell, ad rules, dark mode, and unsaved-change protections.
- [ ] **Phase 7: Quality And Hardening** - Lock in coverage, failure handling, privacy protection, and release guardrails for v1 readiness.

## Phase Details

### Phase 1: Foundation Workspace
**Goal**: Establish the codebase structure, local development workflow, service abstractions, and CI contract needed to build Slipdf cleanly.
**Depends on**: Nothing (first phase)
**Requirements**: [PLAT-01, PLAT-02, PLAT-03, PLAT-04, PLAT-05, PLAT-06]
**UI hint**: no
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/PROJECT.md
- .planning/REQUIREMENTS.md
- .planning/research/STACK.md
- .planning/research/ARCHITECTURE.md
**Success Criteria** (what must be TRUE):
  1. Developers can boot the frontend, backend, database, cache, and worker locally from one documented workflow.
  2. Storage, API, and shared-core boundaries exist so new tools can be added later without refactoring the PDF core.
  3. CI enforces linting, type-checking, and test execution before merge.
**Plans**: TBD

Plans:
- [x] 01-01: Set up repository structure, app shells, and local orchestration
- [x] 01-02: Implement shared storage, API, and service abstractions
- [x] 01-03: Establish CI, linting, typing, and test runner workflow

### Phase 2: Intake And Viewing Core
**Goal**: Let users open PDFs locally, validate them clearly, and navigate rendered documents in the browser without account friction.
**Depends on**: Phase 1
**Requirements**: [FILE-01, FILE-02, FILE-03, FILE-04, FILE-05, FILE-06, VIEW-01, VIEW-02, VIEW-03, VIEW-04, VIEW-05]
**UI hint**: yes
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/FEATURES.md
- .planning/research/ARCHITECTURE.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. A user can open one or more PDFs locally and get immediate validation feedback before editing begins.
  2. Rendered pages, zoom, and navigation remain stable across desktop, tablet, and core phone layouts.
  3. Browser-safe vs server-assisted routing is explicit to the user when size or capability limits are hit.
**Plans**: 3 plans

Plans:
- [ ] 02-01-PLAN.md — Build file intake, validation, and local session bootstrap
- [ ] 02-02-PLAN.md — Implement rendering, navigation, thumbnails, and responsive viewing shell
- [ ] 02-03-PLAN.md — Add browser-versus-server routing decisions and user messaging

### Phase 3: Structural Editing
**Goal**: Deliver the core in-browser page manipulation workflows and export path that define Slipdf's primary utility.
**Depends on**: Phase 2
**Requirements**: [PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05, PAGE-06]
**UI hint**: yes
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/FEATURES.md
- .planning/research/ARCHITECTURE.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. Users can merge, split, reorder, delete, and rotate pages in the browser on supported files.
  2. Chained page operations export to a valid downloaded PDF without corrupting the document.
  3. The editor's document model remains deterministic enough to support later annotation work cleanly.
**Plans**: TBD

Plans:
- [ ] 03-01: Build normalized document and page operation state
- [ ] 03-02: Implement merge, split, reorder, delete, and rotate workflows
- [ ] 03-03: Harden export correctness for edited PDFs

### Phase 4: Annotation Layer
**Goal**: Add a stable annotation system that stays aligned through rendering, zoom, and export.
**Depends on**: Phase 3
**Requirements**: [ANNO-01, ANNO-02, ANNO-03, ANNO-04]
**UI hint**: yes
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/FEATURES.md
- .planning/research/ARCHITECTURE.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. Users can create highlight, underline, freehand, and text annotations through a dedicated annotation workflow.
  2. Annotation placement stays aligned during zoom and after export.
  3. Annotation behavior is usable on desktop and tablet input models without breaking the document view.
**Plans**: TBD

Plans:
- [ ] 04-01: Define canonical page coordinates and overlay model
- [ ] 04-02: Implement annotation tools and editor interactions
- [ ] 04-03: Flatten annotations into exported PDFs and verify alignment

### Phase 5: Server Processing
**Goal**: Add background-job-backed heavy operations with bounded storage, clear lifecycle states, and safe server-side handling.
**Depends on**: Phase 3
**Requirements**: [SERV-01, SERV-02, SERV-03, SERV-04, SERV-05, SERV-06]
**UI hint**: yes
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/STACK.md
- .planning/research/ARCHITECTURE.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. Users can submit compression, protect, and unlock operations and see accurate job states.
  2. Completed server-side outputs can be downloaded reliably, and failures give clear recovery paths.
  3. Server-side processing is rate-limited, storage-bounded, and cleanly separated from client-side editing logic.
**Plans**: TBD

Plans:
- [ ] 05-01: Build job model, polling contract, and server upload lifecycle
- [ ] 05-02: Implement compression, protect, and unlock operations
- [ ] 05-03: Add cleanup, limits, and failure recovery behavior

### Phase 6: Editor Experience Shell
**Goal**: Make the editor feel cohesive and trustworthy across responsive layouts while preserving Slipdf's no-friction product promises.
**Depends on**: Phase 4, Phase 5
**Requirements**: [EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-05, EDIT-06, EDIT-07, EDIT-08]
**UI hint**: yes
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/SUMMARY.md
- .planning/research/FEATURES.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. Users can complete all core editor flows without encountering account prompts, disruptive ads, or ambiguous processing states.
  2. Tablet layouts are fully usable and phone layouts preserve essential open, view, and export flows.
  3. Dark mode, unsaved-change protection, and human-readable UX states reinforce trust instead of feeling bolted on.
**Plans**: TBD

Plans:
- [ ] 06-01: Build the responsive editor shell and monetization-safe layout
- [ ] 06-02: Add progress, errors, dark mode, and unsaved-change protections
- [ ] 06-03: Validate no-signup and privacy messaging across client and server paths

### Phase 7: Quality And Hardening
**Goal**: Prove v1 quality, privacy, and operational safety before any deployment work begins.
**Depends on**: Phase 6
**Requirements**: [QUAL-01, QUAL-02, QUAL-03, QUAL-04, QUAL-05, QUAL-06]
**UI hint**: no
**Canonical refs**:
- slipdf_prd_v1.md
- .planning/REQUIREMENTS.md
- .planning/research/SUMMARY.md
- .planning/research/PITFALLS.md
**Success Criteria** (what must be TRUE):
  1. Coverage targets and critical end-to-end flows are automated and passing.
  2. File contents are not logged, and bounded failure handling exists for server-side processing.
  3. The project is ready for later deployment work without needing major architectural rework.
**Plans**: TBD

Plans:
- [ ] 07-01: Expand automated coverage against Phase 1 critical paths
- [ ] 07-02: Harden privacy, logging, and failure-handling guarantees
- [ ] 07-03: Run final v1 readiness validation against requirements

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation Workspace | 3/3 | Complete | 2026-03-29 |
| 2. Intake And Viewing Core | 0/3 | Not started | - |
| 3. Structural Editing | 0/3 | Not started | - |
| 4. Annotation Layer | 0/3 | Not started | - |
| 5. Server Processing | 0/3 | Not started | - |
| 6. Editor Experience Shell | 0/3 | Not started | - |
| 7. Quality And Hardening | 0/3 | Not started | - |
