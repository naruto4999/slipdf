# Phase 2: Intake And Viewing Core - Context

**Gathered:** 2026-03-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 delivers the browser-side entry and viewing path for PDFs: local file intake, early validation, rendered document viewing, core navigation, and explicit browser-versus-server routing when limits are hit. It does not add structural editing, annotation authoring, or account-based flows.

</domain>

<decisions>
## Implementation Decisions

### Intake Entry Flow
- **D-01:** The first screen should be a universal intake surface rather than a tool-first chooser.
- **D-02:** Intake should auto-route by file count: a single PDF opens into the viewer path, while multiple PDFs enter a merge-ready intake path automatically.
- **D-03:** Multi-file intake should use a lightweight staging list before editing, showing filenames, ordering, add/remove actions, and validation state per file.
- **D-04:** Validation feedback should appear immediately during intake, inline per file, before the main viewer/editor flow proceeds.
- **D-05:** When a multi-file drop contains both valid and invalid files, Slipdf should keep valid files in the staging list and reject invalid files inline instead of failing the whole batch.

### the agent's Discretion
- Exact component structure for the universal intake surface and staging list.
- Exact copy, iconography, and visual treatment for inline validation states, as long as the feedback is immediate and file-specific.
- Exact mechanics for reordering files inside the staging list, as long as users can understand and adjust merge order before proceeding.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product And Phase Scope
- `slipdf_prd_v1.md` — product source of truth for no-friction intake, privacy promises, browser-first execution, and mobile expectations.
- `.planning/PROJECT.md` — project-level constraints around privacy, no account friction, client-first architecture, and mobile-first UX.
- `.planning/REQUIREMENTS.md` — locked Phase 2 requirements for file intake and viewing (`FILE-01` through `FILE-06`, `VIEW-01` through `VIEW-05`).
- `.planning/ROADMAP.md` — Phase 2 goal, success criteria, canonical refs, and plan breakdown.

### Research Guidance
- `.planning/research/FEATURES.md` — table-stakes expectations for drag-and-drop upload, file picker fallback, validation, multi-file intake, rendering, thumbnails, zoom, and responsive viewing.
- `.planning/research/ARCHITECTURE.md` — recommended client-side intake/render flow, frontend editor-core boundaries, and explicit browser-vs-server routing guidance.
- `.planning/research/PITFALLS.md` — cautions around client-first vs client-only behavior, representative PDF fixture coverage, and limit/failure messaging.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `slipdf-frontend/app/page.tsx` — current home page is a minimal placeholder and is the natural entry point for the universal intake surface.
- `slipdf-frontend/lib/api/client.ts` — existing typed fetch wrapper can remain the boundary for any server-assisted fallback or limit-check calls added later in this phase.
- `slipdf-frontend/lib/api/jobs.ts` — existing job-status client shows that server-assisted flows already have a frontend API boundary to extend.
- `slipdf-frontend/lib/api/pdf.ts` — existing PDF API module can be expanded or complemented for intake/fallback decisions without embedding fetch logic in UI components.

### Established Patterns
- The frontend is a minimal Next.js App Router app with almost no UI system established yet, so Phase 2 can define the first real editor-facing interaction patterns.
- Frontend API access already lives under `slipdf-frontend/lib/api/`, which reinforces the project rule that React components should not own raw fetch logic.
- Project docs lock a client-first approach with explicit fallback behavior rather than silent uploads or hidden routing.

### Integration Points
- The universal intake surface should plug into `slipdf-frontend/app/page.tsx` or its immediate route-level successors as the browser entry path.
- Intake validation and routing logic should live in frontend `lib/` and/or hooks/store layers so later viewing and editing phases can reuse the same session bootstrap path.
- Any server-assisted limit routing should connect through the existing frontend API client boundary and the backend job/file APIs established in Phase 1.

</code_context>

<specifics>
## Specific Ideas

- The intake experience should feel universal and low-friction rather than forcing an upfront tool choice.
- Multiple files should feel merge-aware immediately, but without dropping users straight into a heavy editor state before they can review the set.
- Mixed-validity drops should salvage usable files instead of punishing the user for one bad file.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---
*Phase: 02-intake-and-viewing-core*
*Context gathered: 2026-03-30*
