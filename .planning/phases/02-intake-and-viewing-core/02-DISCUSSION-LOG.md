# Phase 2: Intake And Viewing Core - Discussion Log

**Gathered:** 2026-03-30
**Status:** Complete

## Area: Intake Entry Flow

### Question 1
**Prompt:** What should the first screen be?

**Options presented:**
- Universal intake surface
- Tool-first chooser
- Other

**User selection:** Universal intake surface

### Question 2
**Prompt:** How should Slipdf interpret selected files at intake?

**Options presented:**
- Auto-route by file count
- Always ask what tool to use
- Always open a staging area first
- Other

**User selection:** Auto-route by file count

### Question 3
**Prompt:** If the user selects multiple PDFs, what should the intake experience look like before editing?

**Options presented:**
- Lightweight staging list
- Immediate merge viewer with a side list
- Minimal "files accepted" confirmation only
- Other

**User selection:** Lightweight staging list

### Question 4
**Prompt:** When should validation feedback appear?

**Options presented:**
- Immediate inline validation
- Validation after entering the viewer
- Blocking review step before continuing
- Other

**User selection:** Immediate inline validation

### Follow-up
**Prompt:** If a user drops multiple files and some are valid PDFs while others are invalid/corrupted/encrypted/oversize, what should happen?

**Options presented:**
- Keep valid files in the staging list and reject bad files inline
- Reject the whole batch and ask the user to try again
- Warn about bad files but let the user decide per file
- Other

**User selection:** Keep valid files in the staging list and reject bad files inline

## Captured Decisions

- Use a universal intake surface as the first-screen entry point.
- Auto-route by file count: one file opens the viewer path, multiple files open a merge-ready staging flow.
- Use a lightweight staging list for multi-file intake before editing.
- Show validation immediately and inline per file.
- Preserve valid files when a batch includes invalid ones, and reject only the problematic files inline.

---
*Phase: 02-intake-and-viewing-core*
*Discussion logged: 2026-03-30*
