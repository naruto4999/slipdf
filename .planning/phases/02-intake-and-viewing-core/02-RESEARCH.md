# Phase 02: Intake And Viewing Core - Research

**Date:** 2026-03-30
**Status:** Complete

## Research Question

What does the planner need to know to break Phase 2 into executable work that satisfies the intake, viewing, responsive, and routing requirements without fighting the current codebase?

## Current Codebase Reality

### Frontend baseline
- `slipdf-frontend/app/page.tsx` is still a minimal placeholder, so Phase 2 will define the first real user-facing application surface.
- `slipdf-frontend/lib/api/client.ts` already establishes the preferred frontend API boundary: React UI should call typed helpers in `lib/api`, not inline `fetch`.
- `slipdf-frontend/lib/api/jobs.ts` and `slipdf-frontend/lib/api/pdf.ts` show that backend interaction is expected through dedicated modules rather than mixed into page components.
- `slipdf-frontend` now has `shadcn` initialized with preset `--preset b3Dq1NmRNq` (`radix-mira`), Tailwind v4 wiring, `@/*` aliases, and `lib/utils.ts`, which gives Phase 2 a concrete styling/system baseline.

### Backend baseline
- Phase 1 created the backend shell, storage abstraction, and job contract, but there is no Phase 2-specific file-intake or PDF-view contract yet.
- Existing backend job APIs suggest server-assisted routing should remain a distinct path rather than being hidden inside viewer logic.

## Locked Product Decisions

From `02-CONTEXT.md` and `02-UI-SPEC.md`:

- The entry point is a universal intake surface, not a tool chooser.
- Intake auto-routes by file count: one file goes to viewer flow, multiple files go to merge-ready staging.
- Multi-file intake uses a lightweight staging list with per-file validation.
- Validation is immediate and inline, before entering the main viewer flow.
- Mixed-validity batches preserve valid files and reject only invalid files inline.
- The visual contract is now anchored to `shadcn`/Radix plus a restrained 60/30/10 color split, 8-point spacing, and mobile-safe 44px control targets.

## Implementation Findings

### 1. Intake needs a dedicated client-side domain layer

The phase requirements combine file selection, local validation, session bootstrap, and explicit fallback rules. That is too much for route components alone.

Recommended planning shape:
- Put file parsing, validation rules, browser-limit checks, and single-vs-multi routing in frontend `lib/` or a dedicated hook/store layer.
- Keep UI components focused on dropzone, staging list, validation display, viewer shell, and controls.

Reasoning:
- This matches the project architecture guidance that components render and dispatch while core logic lives outside the component tree.
- It also reduces risk of Phase 3 needing to unwind ad hoc state once merge/reorder/export work begins.

### 2. Viewing shell should separate document state from rendering adapters

Phase 2 needs stable rendering, page navigation, thumbnails or equivalent page context, zoom, and phone/tablet behavior. Those concerns change at different rates.

Recommended planning shape:
- One document/session state layer for active file(s), page count, current page, zoom state, and routing status.
- One rendering adapter layer around PDF.js for page raster/render lifecycle.
- One shell/component layer for thumbnails, page controls, zoom controls, and responsive layout.

Reasoning:
- This keeps PDF.js integration isolated from UI decisions.
- It also creates a clean seam for later structural editing and annotation phases.

### 3. Browser-vs-server routing must be explicit, rule-based, and testable

The requirements and research both warn against turning “client-first” into “client-only.”

Recommended planning shape:
- Define browser-safe thresholds and unsupported conditions in one decision module.
- Distinguish between:
  - invalid file
  - unsupported client-side file
  - file that is valid but exceeds browser-safe limits
- The UI should surface the distinction clearly, especially for encrypted files and oversize workflows.

Reasoning:
- Users need to understand whether the issue is with their file, the chosen operation, or a privacy/performance threshold.
- A central routing rule set is easier to test than scattered conditional checks in components.

### 4. Responsive viewing should prioritize task preservation, not layout parity

Requirements only demand core open/view actions on phones, while tablets should be fully usable.

Recommended planning shape:
- Desktop/tablet: persistent page context plus direct zoom/navigation controls.
- Phone: preserve open, page navigation, thumbnails-or-equivalent access, and zoom, but allow secondary controls to collapse.
- Maintain visible primary action order: intake/viewer focal area first, staged files/page context second, controls tertiary.

Reasoning:
- This aligns with the approved UI-SPEC and the product differentiation around usable mobile PDF handling.
- It avoids overcommitting phone layouts to full desktop parity in the same phase.

## Recommended Technical Approach

### Intake and validation
- Use browser `File` objects as the canonical intake input.
- Validate type, basic PDF signature plausibility, and phase-level limit rules before session bootstrap.
- Preserve per-file validation results so the staging list can show mixed outcomes without discarding valid files.

### Session bootstrap
- Create a normalized client-side “document session” model early in Phase 2 even if it is lighter than the Phase 3 document model.
- Include enough metadata to support:
  - single-document viewing
  - multi-file staging
  - current page
  - page count
  - zoom state
  - browser/server routing state

### Rendering
- Use PDF.js as the rendering path and treat rendering status as explicit UI state: idle, loading, ready, failed.
- Plan for representative fixtures early, especially corrupted, encrypted, rotated, scanned, and large-page-count PDFs.

### Navigation and page context
- Satisfy `VIEW-03` with thumbnails or a page list context abstraction; do not bind the phase to drag-reorder UI yet because that belongs to Phase 3.
- Keep navigation primitive and reliable: next/previous, direct page jump, current/total page display.

### Zoom
- Keep zoom state centralized rather than per-page.
- Favor a constrained control set during Phase 2: explicit zoom in/out plus a small set of preset modes or percentages.

## Risks That Should Shape the Plan

### PDF.js integration risk
- Rendering is the deepest integration in this phase and should not be combined with too many other concerns in the same plan.

### State-sprawl risk
- If staging, viewing, zoom, validation, and routing all live in route component state, later phases will pay the refactor cost.

### Fixture gap risk
- The existing project-level pitfalls explicitly call out missing corrupted/encrypted fixtures. Planning should include fixture coverage and tests early, not as cleanup.

### Ambiguous messaging risk
- Product trust depends on distinguishing validation failures from browser-limit routing. Error copy and route-state UI need explicit acceptance criteria.

## Planning Implications

The roadmap’s initial plan split still makes sense and should be preserved:

### 02-01: File intake, validation, and local session bootstrap
- Build intake UI and file-picker/dropzone entry.
- Add validation model and mixed-validity staging behavior.
- Introduce normalized local session/bootstrap state.

### 02-02: Rendering, navigation, thumbnails, and responsive viewing shell
- Integrate PDF.js rendering.
- Add page context, navigation, zoom, and responsive layout rules.
- Make phone/tablet behavior explicit in component structure and tests.

### 02-03: Browser-versus-server routing decisions and user messaging
- Add central routing rules for browser-safe limits and unsupported states.
- Connect routing outcomes to the existing frontend API boundary and job path where needed.
- Add explicit UX copy and tests around fallback messaging.

## Testing Guidance For Planning

- Unit-test limit/routing logic and validation classification in frontend `lib/`.
- Component-test intake flows, mixed-validity staging, and core viewer controls.
- Add E2E coverage for:
  - single-file open and render
  - multi-file intake into staging
  - validation rejection
  - browser-limit routing message
  - phone-width open/view flow

## Standard Stack Alignment

- Next.js App Router remains the route/runtime baseline.
- `shadcn`/Radix/Tailwind v4 should be treated as the UI-system baseline for new components.
- Existing `lib/api/*` modules remain the required boundary for server-assisted interactions.
- PDF.js is the rendering engine implied by the PRD and research docs; Phase 2 planning should assume that integration explicitly.

---
*Phase: 02-intake-and-viewing-core*
*Research completed: 2026-03-30*
