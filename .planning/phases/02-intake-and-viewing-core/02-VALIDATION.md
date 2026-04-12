---
phase: 02
slug: intake-and-viewing-core
status: partial
nyquist_compliant: false
wave_0_complete: true
created: 2026-04-12
---

# Phase 02 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | slipdf-frontend/vitest.config.ts |
| **Quick run command** | `npx vitest run {file}` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run {file}`
- **After every plan wave:** Run `npm test`
- **Before /gsd-verify-work:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | FILE-01, FILE-02, FILE-03 | T-02-01 | N/A | unit | `npx vitest run lib/pdf/__tests__/session.test.ts` | ✅ | ✅ green |
| 02-01-02 | 01 | 1 | FILE-04, FILE-05 | T-02-01 | Validate magic bytes | unit | `npx vitest run lib/pdf/__tests__/validation.test.ts` | ✅ | ✅ green |
| 02-01-03 | 01 | 1 | FILE-01, FILE-02, FILE-03 | T-02-01 | N/A | unit | `npx vitest run lib/pdf/__tests__/session.test.ts` | ✅ | ✅ green |
| 02-02-01 | 02 | 2 | VIEW-01 | T-02-05 | N/A | unit | `npx vitest run lib/pdf/__tests__/rendering.test.ts` | ✅ | ✅ green |
| 02-02-02 | 02 | 2 | VIEW-02, VIEW-03, VIEW-04 | T-02-06 | Clamped navigation | unit | `npx vitest run lib/pdf/__tests__/navigation.test.ts lib/pdf/__tests__/zoom.test.ts tests/audit_smoke.test.ts` | ✅ | ✅ green |
| 02-02-03 | 02 | 2 | VIEW-05 | T-02-07 | ARIA labels | unit (smoke) | `npx vitest run tests/audit_smoke.test.ts` | ✅ | ✅ green |
| 02-03-01 | 03 | 3 | FILE-04, FILE-06 | T-02-08 | No limit leaking | unit | `npx vitest run lib/pdf/__tests__/routing.test.ts` | ✅ | ✅ green |
| 02-03-02 | 03 | 3 | FILE-06, VIEW-05 | T-02-10 | Handoff verification | unit (smoke) | `npx vitest run tests/audit_smoke.test.ts` | ✅ | ✅ green |
| 02-03-03 | 03 | 3 | FILE-06, VIEW-01 | T-02-09 | API boundary usage | unit | `npx vitest run lib/pdf/__tests__/rendering.test.ts` | ✅ | ✅ green |

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Rendering Fidelity | VIEW-01 | Visual rendering | Open complex PDF, verify canvas output matches expectation. |
| Drag & Drop Feel | FILE-01 | Interaction | Drag file over surface, verify highlight and immediate intake. |
| Multi-file Reorder | FILE-03 | UI interaction | Add 3 files, reorder 1 to top, verify merge order updates. |

---

## Validation Audit 2026-04-12
| Metric | Count |
|--------|-------|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 1 |

**Escalation Details:**
- **VIEW-01:** Reported implementation bug: "the pdf is not getting rendered after I selected it on the UI". 
- **Diagnosis:** The `workerSrc` URL in `lib/pdf/rendering.ts` appears to be returning 404 from cdnjs for the `.mjs` extension in some environments or is incorrectly formed.
- **Recommendation:** Verify CDN URL or bundle the worker locally.

---

## Validation Sign-Off

- [x] All tasks have <automated> verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: false` (due to escalated implementation bug)

**Approval:** pending
