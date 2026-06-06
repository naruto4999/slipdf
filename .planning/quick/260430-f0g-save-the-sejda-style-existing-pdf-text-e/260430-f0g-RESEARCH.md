# Quick Task Research: Sejda-Style Existing PDF Text Editing

**Date:** 2026-04-30
**Status:** Complete

## Research Question

What is the most practical way for Slipdf to support Sejda-style editing of existing PDF text while preserving the product's browser-first, privacy-first constraints?

## Scope

- Editing text that already exists in a PDF
- Matching the user's mental model of "click text, edit it, export"
- Staying realistic about what can and cannot be done reliably in the browser

## Core Finding

Sejda-style existing text editing should not be treated as a simple extension of annotation text boxes. It is a distinct workflow that needs document analysis, editable text targeting, visual replacement, export flattening, and explicit fallback rules when the source PDF cannot be modified safely.

## Product Reality

- Users expect direct manipulation: tap or click text, edit in place, and download.
- The perceived feature is simple, but the underlying PDF problem is not.
- Many PDFs do not retain clean semantic text runs, embedded fonts may be subsetted, and the rendered text position often does not map cleanly to a browser-editable model.

## Technical Findings

### 1. Existing-text editing is a hybrid of detection, replacement, and masking

Reliable UX usually comes from:

1. detecting selectable text spans or words
2. letting the user choose a target region
3. hiding or masking the original text visually
4. drawing replacement text in the same approximate position
5. exporting the result as a valid PDF

This is closer to controlled redaction-plus-text-replacement than true source-text mutation in many files.

### 2. True source-text mutation will be inconsistent across PDFs

Hard cases include:

- subsetted or missing fonts
- glyph-positioned text without stable word boundaries
- scanned PDFs with only image content
- text split across many tiny drawing operations
- rotated or transformed text blocks
- mixed writing systems or unsupported glyph coverage

Implication: Slipdf needs a capability model that distinguishes:

- editable in browser with high confidence
- editable only with visual replacement caveats
- not safely editable in browser
- requires server fallback or explicit unsupported messaging

### 3. Browser-first editing is feasible if the first version is overlay-based

The most pragmatic v1 path is:

- use PDF.js text content and text layer geometry to identify editable candidates
- allow box-based or span-based selection of existing text
- hide the original text area with a background patch
- draw replacement text as a positioned overlay
- flatten overlays into the exported PDF with `pdf-lib`

This aligns with Slipdf's existing stack better than attempting deep PDF content-stream rewriting in the browser.

### 4. Exact fidelity is the main risk, not basic interaction

The hard part is not the text input control. The hard parts are:

- matching font family, size, line height, color, and alignment
- preserving multi-line wrapping inside the original bounds
- handling zoom and page rotation without drift
- ensuring exported output matches the preview closely

### 5. A confidence-driven UX is required

The feature should communicate confidence and limitations clearly:

- when font matching is approximate
- when text overflow occurs
- when replacement is visual rather than structural
- when the PDF is image-only or otherwise unsupported

This protects trust better than pretending all PDFs are equally editable.

## Recommended Architecture

### Client-side first pass

- PDF.js provides page rendering and text geometry extraction.
- Slipdf builds an editable text-target model per page.
- The editor creates replacement operations linked to target bounds and styling.
- Export uses `pdf-lib` to apply opaque masks and positioned replacement text.

### Server fallback only for non-browser-safe cases

Use server fallback for cases such as:

- large or complex PDFs that exceed browser-safe analysis limits
- advanced font reconstruction requirements
- PDFs whose text extraction quality is too poor for safe browser editing

Fallback should remain explicit and opt-in because this is a privacy-sensitive flow.

## Recommended Data Model

Introduce a dedicated existing-text edit model separate from annotation text:

- `textTargetId`
- `pageIndex`
- `bounds`
- `originalText`
- `replacementText`
- `detectedStyle`
- `resolvedStyle`
- `confidence`
- `exportStrategy` (`overlay-replacement`, `unsupported`, `server-fallback`)

This should not be merged into generic annotation objects because the lifecycle, validation, and export rules are different.

## Suggested UX Contract

### Editing flow

1. User enters a dedicated text edit mode.
2. Candidate text regions become selectable.
3. User selects text and edits in a bounded inline panel.
4. Preview updates immediately.
5. Export warns if any edits are approximate or unresolved.

### Clear states

- editable with high confidence
- editable with approximation warning
- image-only or unsupported
- server-assisted option available

## Risks

### Highest risk

- Export fidelity mismatch between preview and output
- Font substitution causing layout drift
- Multi-line overflow in tight original bounds

### Medium risk

- Performance on large PDFs with many text items
- Selection accuracy on mobile/touch
- Rotated or transformed text blocks

### Lower risk

- Basic mode switching and UI chrome

## Recommended Delivery Strategy

### Version 1

- Single-block existing text replacement
- Overlay-based export only
- Strong unsupported/fallback messaging
- Desktop and tablet first, phone support limited to simple edits

### Version 2

- Better multiline handling
- improved font matching
- stronger mobile interactions
- optional server-assisted recovery for complex documents

## Planning Implications

This work does not fit cleanly into the current annotation phase alone. It likely needs either:

- a dedicated inserted phase between structural editing and annotation, or
- a tightly scoped sub-plan after Phase 4 with its own research, fixture set, and acceptance criteria

## Recommendation

Treat Sejda-style existing PDF text editing as a dedicated feature track named "Existing Text Editing" and implement it as a confidence-scored overlay replacement system first, not as true arbitrary PDF text mutation.
