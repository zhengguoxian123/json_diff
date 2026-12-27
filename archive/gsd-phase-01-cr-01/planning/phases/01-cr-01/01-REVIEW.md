---
phase: 01-cr-01
reviewed: 2026-12-27T05:37:00Z
depth: standard
files_reviewed: 14
files_reviewed_list:
  - apps/www/src/features/diff/DiffInputPanel.tsx
  - apps/www/src/features/diff/DiffPage.tsx
  - apps/www/src/features/diff/DiffResult.tsx
  - apps/www/src/features/diff/diff.worker.ts
  - apps/www/src/features/diff/messages.ts
  - apps/www/src/features/diff/runtime.ts
  - apps/www/src/features/diff/state.ts
  - apps/www/src/features/diff/styles.ts
  - apps/www/src/features/diff/types.ts
  - apps/www/src/features/diff/useDiffComparison.ts
  - apps/www/test/diff-contract.test.mjs
  - apps/www/test/diff-runtime.test.mjs
  - apps/www/test/diff-state.test.mjs
  - apps/www/test/diff-worker.test.mjs
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
  necessity: 0
status: issues_found
---

# Phase 01: Code Review Report

**Reviewed:** 2026-12-27T05:37:00Z
**Depth:** standard
**Files Reviewed:** 14
**Status:** issues_found

## Summary

Phase 01 correctly implements the CR-01 state model, per-side Worker errors, staged 10-second watchdogs, and the React/UI wiring for stale results and one-time viewport control. No security, storage, network, or XSS regressions were found, and the reducer/Worker/runtime tests cover their declared contracts well.

Three robustness issues remain in async UI coordination and recovery state: a pending file read can overwrite newer input or land after a Compare starts; toggling Tree → Canvas after a result with a prior model remounts an unfitted viewport; and a file error preserves a stale node-limit result instead of showing the required empty state. Two lower-priority consistency issues affect copy and configurable timeout messaging.

## Warnings

### WR-01: Pending `file.text()` can overwrite newer edits or desynchronize a running comparison

**File:** `apps/www/src/features/diff/useDiffComparison.ts:29-62`
**Issue:** `selectFile` checks `isRunning` only before `await file.text()`. Neither manual `setText` edits nor Compare start invalidate an in-flight file read (`fileReadIdRef` is advanced only by another file selection). If the read resolves after the user types, `file-loaded` overwrites the user's newer text; if it resolves after Compare starts, the Worker compares the pre-file text while the UI later shows the file contents, or a late `file-error` changes status while the run is active.
**Fix:** Track an input revision (or bump both `fileReadIdRef` entries in `setText` and `compare`) and ignore the file result if the revision changed after the await. For example:
```ts
const inputVersionRef = React.useRef(0);

const setText = React.useCallback((side: DiffSide, text: string) => {
  inputVersionRef.current += 1;
  dispatch({ type: "text-changed", side, text });
}, []);

const selectFile = React.useCallback(async (side: DiffSide, file: File) => {
  const version = ++inputVersionRef.current;
  // ...validate and await file.text()
  if (inputVersionRef.current !== version) return;
  dispatch({ type: "file-loaded", side, name: file.name, text });
}, []);
```
Also increment `inputVersionRef.current` at Compare start and add a regression test for "select file → edit or Compare before read resolves".

### WR-02: Remounted Canvas after a previous-model result is not fitted or centered

**File:** `apps/www/src/features/diff/DiffResult.tsx:96-116`
**Issue:** After a comparison that began with a previous model, `DiffPage` passes `centerOnLayout={false}` (`apps/www/src/features/diff/DiffPage.tsx:131`). If the result is viewed in Tree and the user then switches to Canvas, the new `DiffGraph` viewport is created while `resetPendingRef.current` is already false, so neither `handleViewportCreate` nor `JSONCrack` auto-fits the new canvas. Browser reproduction after a second comparison showed the transform reverting to `scale(1) translate(0px)` with the canvas top-aligned instead of the fitted `scale(1.27134) translate(0px, 82.28px)`.
**Fix:** Treat a newly created viewport as requiring one fit, independent of Compare's existing-viewport reset. For example, call `centerView()` in `handleViewportCreate` when the viewport is first attached (or pass a mount token), while keeping `resetPendingRef` for the Compare-start reset of an already-mounted canvas. This preserves D-16 for an existing viewport because pan/zoom only matters when the viewport is not remounted.

### WR-03: `file-error` preserves a stale node-limit state and hides the new error in the result area

**File:** `apps/www/src/features/diff/state.ts:68-81`
**Issue:** The `file-error` reducer preserves `state.limit`. A node-limit result clears `model`, so selecting an unsupported file after a node-limit failure leaves `limit` set; `DiffResult` (`apps/www/src/features/diff/DiffResult.tsx:128-130`) and `getBadge` (`apps/www/src/features/diff/state.ts:182-185`) both prioritize `limit`, so the result area and badge continue to show `Node limit exceeded` rather than the required empty invalid-input state. The current reducer test (`apps/www/test/diff-state.test.mjs:246-280`) encodes this behavior using an artificial state that simultaneously has a model and a limit.
**Fix:** Set `limit: null` in the `file-error` transition. A limit and a valid model cannot coexist (limit-exceeded clears the model), so clearing `limit` preserves valid old results while making unsupported-file errors show `Invalid JSON` and `No comparison result` when there is no model. Update the reducer test to assert `limit === null` and an `Invalid JSON` badge.

## Info

### IN-01: No-model global-error recovery copy differs from UI-SPEC

**File:** `apps/www/src/features/diff/DiffResult.tsx:230`
**Issue:** The no-model `Comparison error` empty state renders `No partial result was produced. Fix the input and compare again.` The approved UI-SPEC requires `Check the inputs and select Compare again.` This is a copy-contract deviation rather than a runtime defect.
**Fix:** Replace the `EmptyText` sentence with the exact UI-SPEC string, or update UI-SPEC if the existing sentence is intentionally retained.

### IN-02: Configurable timeout messages are hardcoded to 10 seconds

**File:** `apps/www/src/features/diff/runtime.ts:45-55`
**Issue:** `getTimeoutMessage` always says `after 10 seconds`, while `runDiffComparison` accepts a configurable `timeoutMs` (`runtime.ts:64`). Any non-default value produces an inaccurate timeout message in state/UI.
**Fix:** Pass `timeoutMs` into `getTimeoutMessage` and format the seconds from it, or make the timeout a non-overridable constant if only tests should vary it.

---

_Reviewed: 2026-12-27T05:37:00Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
