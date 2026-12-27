---
phase: "1"
slug: "cr-01"
status: verified
threats_open: 0
asvs_level: 1
created: "2026-12-27"
---

# Phase 1 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| User input / file selection → local Worker | Untrusted JSON text and local file contents enter parsing and diff calculation. | User-provided JSON, file names, parse errors |
| Local Worker → reducer/hook | Stage, parse-errors, result, and diff-error messages cross a typed asynchronous boundary and may arrive late. | Diff models, per-side errors, stage updates |
| Parser/file error text → UI | Raw parser and file-selection error messages are displayed in the UI. | Parser/file error strings |
| Browser `/diff` runtime → network/storage | User JSON, file names, results, view mode, and filter state must remain local and in memory. | Sensitive user document content |
| Test/verification evidence → phase gates | Test summaries, check-diff output, lint/build counts, and browser observations gate phase completion. | Verification evidence and pass/fail claims |
| Package manager → workspace dependencies | New package installs would cross the supply-chain boundary. | Dependency graph / lockfile |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-01-01 | Denial of Service | `apps/www/src/features/diff/runtime.ts`, `apps/www/src/features/diff/useDiffComparison.ts` | high | mitigate | Parsing/diff runs in a local Web Worker; `DIFF_STAGE_TIMEOUT_MS = 10_000` re-arms per stage; full merged graph node count is checked before dispatching visible results and `limit-exceeded` clears the model. Verified by `diff-runtime.test.mjs`, `diff-state.test.mjs`, and AC-018~AC-020. | closed |
| T-01-02 | Tampering | `apps/www/src/features/diff/DiffInputPanel.tsx`, `apps/www/src/features/diff/DiffResult.tsx` | medium | mitigate | Parser/file error messages render as React text nodes; no HTML injection API is used; each side has its own `role="alert"`, `aria-invalid`, and `aria-describedby` wiring. Verified by `diff-contract.test.mjs` and browser AC-010/AC-CR01. | closed |
| T-01-03 | Tampering | `apps/www/src/features/diff/runtime.ts`, `apps/www/src/features/diff/useDiffComparison.ts` | medium | mitigate | Typed discriminated unions, single-settlement guard, Worker termination, active-run cancellation, `runIdRef`, `fileReadIdRef`, and late-message guards prevent stale worker responses from mutating state. Verified by `diff-runtime.test.mjs`, `diff-worker.test.mjs`, and browser D-16. | closed |
| T-01-04 | Repudiation | `apps/www/src/features/diff/state.ts`, `apps/www/src/features/diff/DiffResult.tsx` | medium | mitigate | `getStaleNotice` returns the exact stale notice only when a prior model exists and a parse/file side error is present; runtime errors, timeouts, and node-limit failures never claim a stale valid result. Verified by `diff-state.test.mjs` and AC-CR01-1~4. | closed |
| T-01-05 | Information Disclosure | `apps/www/src/features/diff/DiffPage.tsx`, `apps/www/src/features/diff/DiffResult.tsx` | high | mitigate | Diff inputs, results, file names, view, and filter state remain in component/page memory; no `fetch`, XHR, `sendBeacon`, browser storage, analytics payload, or URL/history writes exist in the Diff feature. Verified by static grep, `diff-contract.test.mjs`, and AC-021/AC-022. | closed |
| T-01-06 | Information Disclosure | `apps/www/src/features/diff/DiffPage.tsx`, `/diff` runtime | high | mitigate | Same local-only memory model as T-01-05; `diff-contract.test.mjs` statically forbids network/storage APIs, and browser acceptance confirmed privacy sentinels never left the page, storage stayed empty, and refresh returned to Idle / Canvas / Only changes On. | closed |
| T-01-07 | Tampering | `apps/www/test/diff-contract.test.mjs`, `apps/www/src/features/diff/styles.ts` verification | medium | mitigate | Contract tests target tracked source modules and assert exact timeout messages, dual-side errors, shared module boundaries, and 360px style rules. Verification gates passed with 37/37 tests, 13/13 check-diff groups, Turborepo lint 4/4, and build 3/3; no fake passing summaries accepted. | closed |
| T-01-SC | Tampering | Package installation | high | mitigate | No package was installed or dependency changed in this phase; `package.json` and lockfiles have no phase diff. D-17/D-18 prohibit new test dependencies; any future install must pass the package-legitimacy gate and blocking human checkpoint. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-27 | 8 | 8 | 0 | Codex (inline GSD execute-phase) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-27
