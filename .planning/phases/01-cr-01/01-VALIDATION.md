---
phase: "1"
slug: "cr-01"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-27"
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js `v24.22.0` built-in `node:test` + `node:assert/strict` |
| **Config file** | none — direct file invocation; no Jest/Vitest/Playwright Test dependency |
| **Quick run command** | `corepack pnpm --filter jsoncrack-react build && node --test apps/www/test/diff-state.test.mjs` |
| **Full suite command** | `corepack pnpm --filter jsoncrack-react build && node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs packages/jsoncrack-react/test/diff-model.test.mjs && node packages/jsoncrack-react/scripts/check-diff.ts` |
| **Estimated runtime** | ~90 seconds for Node tests + check-diff; separate lint/build and browser phases |

---

## Sampling Rate

- **After every task commit:** Run the targeted test file for the changed seam (`diff-state`, `diff-runtime`, or `diff-worker`); include `packages/jsoncrack-react/test/diff-model.test.mjs` when shared diff code changes.
- **After every plan wave:** Run the full Node suite command above, then `pnpm turbo run lint` and `pnpm turbo run build` (using the pnpm-on-PATH shim if needed).
- **Before `$gsd-verify-work`:** Full Node suite, `check-diff.ts`, lint, build, and browser regression must be green.
- **Max feedback latency:** 120 seconds for automated verification; browser regression runs after each wave that changes `/diff` UI behavior.

---

## Per-Task Verification Map

Task IDs below are provisional phase-level verification buckets; the planner/executor must keep every task mapped to at least one runnable automated check or a Wave 0 dependency.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-state-01 | 01 | 1 | REQ-CR01, REQ-002, REQ-015 | T-01-01 / T-01-05 | Input edits preserve side errors/model; Compare start clears errors but keeps the last valid model; node-limit clears visible results | unit | `node --test apps/www/test/diff-state.test.mjs` | ❌ W0 | ⬜ pending |
| 01-worker-01 | 01 | 1 | REQ-CR01, REQ-030 | T-01-03 | Both invalid sides report independent parse errors; only valid-side parsing proceeds in order; no unsafe text rendering | unit | `node --test apps/www/test/diff-worker.test.mjs` | ❌ W0 | ⬜ pending |
| 01-runtime-01 | 01 | 1 | REQ-016, REQ-017, REQ-033, REQ-CR01 | T-01-01 / T-01-04 | Stage callbacks, 10s per-stage timeouts, settle-once, worker startup/postMessage failure, and late-message cancellation | unit | `node --test apps/www/test/diff-runtime.test.mjs` | ❌ W0 | ⬜ pending |
| 01-ui-01 | 01 | 2 | REQ-CR01, REQ-029, REQ-032 | T-01-02 / T-01-06 | Per-side `role="alert"` + `aria-invalid`/`aria-describedby`, exact stale copy only for model + parse/file error, Canvas/Only changes reset at Compare start, no storage | browser | Playwright MCP/browser checklist against `/diff` | ❌ manual | ⬜ pending |
| 01-regression-01 | 01 | 2 | REQ-001, REQ-003~REQ-014, REQ-018~REQ-023, REQ-028, REQ-031, REQ-032 | T-01-05 / T-01-06 | Baseline diff semantics, views, filters, node limit, local-only computation, zero persistence, and `/editor` remain unchanged | unit + static + browser | `node --test packages/jsoncrack-react/test/diff-model.test.mjs`; `node packages/jsoncrack-react/scripts/check-diff.ts`; `pnpm turbo run lint`; `pnpm turbo run build`; browser checklist | ✅ existing | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/www/test/diff-state.test.mjs` — reducer/selectors coverage for side errors, stale/badge predicates, Compare lifecycle, node-limit, and timeout states
- [ ] `apps/www/test/diff-runtime.test.mjs` — injected fake worker and fake timers for stage forwarding, 9,999ms/10,000ms boundaries, dual parse outcomes, startup/postMessage failures, and cancellation
- [ ] `apps/www/test/diff-worker.test.mjs` — pure handler coverage for dual parse errors, stage order, successful comparison, and diff-error fallback
- [ ] `apps/www/test/` placement confirmed not to break `apps/www` lint/build (A1 in RESEARCH.md)
- [ ] No framework install needed — Node 24 `node:test` is already available; do not add third-party test dependencies
- [ ] Browser regression checklist ready for `AC-CR01-1`~`AC-CR01-4`, `AC-010`, `S-01`, privacy/storage, and `/editor`

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Preserve last valid graph/summary and show exact stale notice on invalid input | REQ-CR01 | Browser DOM/graph layout and exact rendered copy are not covered by a DOM test runner in this repo | Start `pnpm dev:www`; open `/diff`; run `AC-CR01-1`~`AC-CR01-3` sequences from `docs/specs/ACCEPTANCE.md` §2.1; verify old graph/summary stays visible, side errors are separate, and notice reads exactly `Last valid result (current input is invalid)` only when a valid model exists plus parse/file error |
| First-compare invalid state | REQ-CR01 | Requires a clean browser session and graph-absence assertion | On a fresh `/diff` session enter Before `{"n":1}` / After `{`; click Compare; verify only After error, badge `Invalid JSON`, result body `No comparison result`, no old graph/notice; then repair both inputs and verify errors/notice disappear, including zero-difference result `Before {"n":2}` vs After `{"n":2}` |
| Narrow viewport and non-color error/status semantics | REQ-CR01, REQ-029, REQ-032 | Visual layout, 360px overflow, focus/ARIA, refresh persistence, and network sentinel require a browser | Set 360px viewport; run `S-01` with `nested-*` and invalid/valid inputs; verify no horizontal overflow, errors wrap, status/diff states use text/symbols as well as color; inspect Network/storage for no JSON upload and no local/session storage; reload and confirm reset to idle/Canvas/Only changes On |
| `/editor` and baseline regression | REQ-001, REQ-003~REQ-014, REQ-018~REQ-023, REQ-028, REQ-031 | Browser graph/tree/filter/editor interactions and network observation | Open `/editor` with `same.json` and node-limit fixtures; verify existing single-JSON chain unchanged; on `/diff` verify Canvas/Tree, Only changes, node-limit UI, and privacy sentinel for `AC-010` and baseline scenarios |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s for automated checks
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
