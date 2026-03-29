# Research Summary: Slipdf

**Date:** 2026-03-29

## Stack

The PRD stack is mostly sound. Next.js 15, Django 5.2 LTS, Django Ninja, Celery, Redis, PostgreSQL, PDF.js, pdf-lib, and pikepdf are all pragmatic choices for a browser-first PDF editor. The main caution areas are annotation complexity with Fabric.js and long-term licensing/operational review for PyMuPDF.

## Table Stakes

Phase 1 must reliably cover upload, render, navigate, merge, split, reorder, delete, rotate, annotate, export, compress, protect, unlock, and clear progress/error states. Users will judge the product primarily on time-to-first-action, stability of export, and whether the privacy promise actually holds.

## Differentiators

Slipdf’s strongest differentiators are:

- no sign-up for any Phase 1 feature
- client-first processing
- no forced upload for browser-capable tasks
- restrained monetization
- genuinely usable mobile/tablet experience

## Watch Out For

- Annotation coordinate drift
- Large-file browser memory failures
- Weak server-job recovery states
- UI components owning too much editor logic
- Scope creep into OCR, accounts, or conversion before the core editor feels finished

## Roadmap Guidance

1. Separate foundation/platform work from editor feature work.
2. Establish the editor’s document model and export path before stacking many operations.
3. Treat server-job infrastructure as a first-class deliverable.
4. Keep annotations in a dedicated phase or a tightly controlled feature slice.
5. Make privacy, no-signup, and ad-restraint explicit requirements, not just product copy.
