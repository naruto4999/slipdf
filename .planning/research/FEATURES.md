# Features Research: Slipdf

**Scope:** Browser-first PDF editor, Phase 0 + Phase 1  
**Date:** 2026-03-29

## Product Pattern Summary

Browser PDF tools compete on three things before anything else:

1. How fast the first useful action happens
2. How many common tasks work without friction
3. Whether users trust the tool with sensitive files

For Slipdf, that means table stakes are mostly around open/edit/export flows, while differentiators are privacy, no sign-up, speed, and cleaner monetization.

## Table Stakes

These are the capabilities users expect from a credible PDF editor. Missing any of these weakens Phase 1 immediately.

### File Intake

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Drag-and-drop upload | Low | None | Must be instant and forgiving. |
| File picker upload | Low | None | Required fallback for mobile and accessibility. |
| PDF validation with clear errors | Medium | Intake pipeline | Must catch corrupt, encrypted, unsupported, and oversize files early. |
| Multi-file intake for merge | Medium | Upload flow, editor state | Core to merge workflow. |

### Viewing And Navigation

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Render pages reliably | High | PDF.js integration | Foundational capability. |
| Page thumbnails / page list | Medium | Rendering + state | Necessary for reorder/delete mental model. |
| Zoom controls | Medium | Rendering + interaction layer | Must stay in sync with annotations. |
| Page navigation | Low | Rendering | Keyboard and touch-friendly. |

### Structural Editing

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Merge PDFs | Medium | Multi-file intake, export | Phase 1 must-have. |
| Split by page / range | Medium | Page selection model | Must support simple range entry. |
| Reorder pages | Medium | DnD + page state | High-value operation. |
| Delete pages | Low | Page state | Low complexity, high utility. |
| Rotate pages | Low | Page state | Cheap win for usability. |
| Export/download edited PDF | High | All editing flows | Final trust moment; cannot be flaky. |

### Annotation Basics

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Highlight text/regions | High | Overlay model | Important but coordinate-heavy. |
| Underline / simple markup | Medium | Overlay model | Same system as highlight. |
| Freehand drawing | Medium | Canvas overlay | Strong mobile/tablet utility. |
| Text boxes | Medium | Canvas overlay + font handling | Common requirement. |

### Heavy Operations

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Compress PDF | Medium | Backend job path | Must include progress and failure handling. |
| Password protect | Medium | Backend API + secure temp handling | Valuable add-on tool. |
| Unlock with password | Medium | Backend API + validation | Good parity with competitor expectations. |

### UX Table Stakes

| Feature | Complexity | Dependencies | Notes |
|---------|------------|--------------|-------|
| Progress feedback for slow operations | Medium | Job / async state | Users need confidence. |
| Human-readable errors | Medium | Error model | Core trust builder. |
| Responsive tablet support | Medium | Layout system | Required by PRD. |
| Core mobile usability | High | Layout + gesture choices | Full parity is hard; prioritize essential actions. |
| Keyboard shortcuts for primary actions | Medium | Editor shell | Good power-user win. |

## Differentiators

These make Slipdf meaningfully better than established online PDF tools.

| Feature / Trait | Why it matters | Complexity |
|-----------------|----------------|------------|
| No sign-up required for all Phase 1 features | Directly opposes common competitor friction | Low product complexity, high discipline requirement |
| Client-first processing | Strong privacy and speed story | High technical complexity |
| No forced upload for browser-capable operations | Most visible product promise | High |
| Unlimited client-side operations | Clear marketing contrast | Medium |
| Clean editor UI with restrained ads | Direct UX differentiator | Medium |
| Mobile-first editing that is actually usable | Competitor gap according to PRD | High |
| Large-file fallback strategy instead of hard failure | Better resilience than pure-browser tools | Medium |

## Anti-Features

These are attractive but wrong for Phase 0/1.

| Feature | Why not now |
|---------|-------------|
| User accounts | Adds friction and backend complexity without helping the core promise. |
| Collaboration / shared links | Pulls product toward workspace/document management instead of fast editing. |
| OCR / AI document understanding | Large scope expansion with unclear payoff for initial positioning. |
| Generic file conversion suite | Better as a later multi-tool expansion. |
| Real-time co-editing | Expensive and off-strategy for solo utility flows. |
| Rich text/image-in-PDF editing like Acrobat desktop | Very hard to do well with current open-source stack in-browser. |

## Recommended Phase 1 Boundary

### Must be in v1

- Upload and validate one or more PDFs
- View pages and navigate them
- Merge, split, reorder, delete, rotate
- Add text, freehand draw, and basic highlight/underline annotation
- Download the resulting PDF
- Compress via server job
- Protect / unlock via server endpoints
- Mobile/tablet-respectful editor shell
- Clear errors, limits, and progress states

### Can be deferred without hurting the core story

- Crop pages
- Text/image editing inside existing PDF content streams
- OCR
- Comments/review workflows
- Share links
- Paid ad removal
- Conversion tools

## Dependencies And Sequencing

1. Rendering and page model unlock nearly everything else.
2. Export pipeline must exist before structural editing is truly testable.
3. Annotation system should come after basic page operations are stable.
4. Server job infrastructure can be parallelized with client editing work once file/state contracts exist.

## Requirements Implications

- Treat page operations as one category.
- Treat annotations as a separate category.
- Treat jobs/infrastructure as their own category rather than burying them under UI.
- Make privacy and no-signup behavior explicit requirements, not just positioning text.
