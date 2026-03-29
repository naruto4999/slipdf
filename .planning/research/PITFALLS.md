# Pitfalls Research: Slipdf

**Scope:** Phase 0 + Phase 1  
**Date:** 2026-03-29

## Critical Pitfalls

### 1. Treating "client-first" as "client-only"

- **Why it happens:** The product story is strong, so teams overcommit to doing every operation in-browser.
- **Warning signs:** Large PDFs freeze tabs, memory spikes, mobile Safari crashes, slow exports.
- **Prevention:** Build an explicit browser-vs-server routing layer early with measurable thresholds and fallback UX.
- **Phase to address:** Phase 0 foundation and Phase 1 heavy operations.

### 2. Underestimating annotation geometry

- **Why it happens:** Drawing on a canvas looks easy in demos.
- **Warning signs:** Highlights drift after zoom, rotation, resize, or export; touch interactions feel imprecise.
- **Prevention:** Define a canonical page coordinate model before building toolbar features. Test on zoomed, rotated, and mobile cases from the start.
- **Phase to address:** Annotation phase.

### 3. Building page operations before a stable document model

- **Why it happens:** Teams rush to visible features like reorder and split.
- **Warning signs:** Operations work individually but break when chained together; export bugs multiply.
- **Prevention:** Create a normalized document/page state model with deterministic transforms and export tests before stacking operations.
- **Phase to address:** First editor functionality phase.

### 4. Hiding performance cliffs until late

- **Why it happens:** Early testing uses small clean PDFs only.
- **Warning signs:** Production-like files behave very differently from fixtures; compression and merge latency feel random.
- **Prevention:** Add sample PDFs with different sizes, scans, rotations, page counts, and malformed metadata to test fixtures early.
- **Phase to address:** Phase 0 testing setup onward.

### 5. Letting UI convenience leak into core logic

- **Why it happens:** React components start owning file parsing, operation routing, and export flow.
- **Warning signs:** Hard-to-test components, duplicated fetch logic, impossible-to-reuse editor actions.
- **Prevention:** Keep pure logic in `lib/`, editor orchestration in hooks/store, and components mostly presentational.
- **Phase to address:** Foundation.

### 6. Weak failure handling around server jobs

- **Why it happens:** Happy-path demos stop at "job completed".
- **Warning signs:** Stuck spinners, expired download links, no retry path, no distinction between validation and processing failures.
- **Prevention:** Model job lifecycle states explicitly and design user-visible recovery flows.
- **Phase to address:** Jobs/API phase.

### 7. Ad integration contaminating the editor

- **Why it happens:** Monetization gets bolted on after layout decisions are already made.
- **Warning signs:** Layout shifts, cramped mobile UI, ads visible during active editing.
- **Prevention:** Reserve ad zones in the shell layout from the beginning and treat "no interference" as a tested requirement.
- **Phase to address:** Editor shell / monetization phase.

### 8. Ignoring licensing and operational implications of PDF libraries

- **Why it happens:** Teams optimize for API convenience only.
- **Warning signs:** Unclear commercial usage posture, hard-to-package native dependencies, deployment surprises.
- **Prevention:** Confirm license and packaging constraints for PyMuPDF and pikepdf before locking release architecture.
- **Phase to address:** Phase 0 foundation.

## Secondary Pitfalls

- Mobile support reduced to "responsive CSS" instead of task-based usability.
- Polling interval either too aggressive or too sluggish for perceived progress.
- Missing corrupted/encrypted PDF fixtures in test coverage.
- No distinction between product limits and actual failures in error copy.
- Phase 1 scope creep into OCR, conversion, or collaboration.

## Best Early Defenses

1. Create representative PDF fixture packs immediately.
2. Write browser/server routing rules as code and test them.
3. Make export correctness a core regression suite.
4. Keep annotation scope narrow in the first pass.
5. Reserve explicit phases for infrastructure, editor core, and UX shell.
