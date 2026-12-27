---
phase: 01-cr-01
plan: 01
subsystem: ui
tags: [react, typescript, web-worker, node-test, json-diff, accessibility]
requires: []
provides:
  - "CR-01 状态 reducer 与选择器：双侧独立错误、上次有效结果保留、精确旧结果提示、徽标优先级与空状态标题"
  - "Worker 双侧解析与单次 parse-errors 响应"
  - "运行时阶段转发、10 秒看门狗、取消与单次结算"
  - "/diff UI 的单侧 ARIA 错误、受控视图/Only changes、Compare 重置与一次性视口居中"
affects:
  - 01-02
actuals:
  tokens: 15604
  tasks: 3
  commits: 3
tech-stack:
  added: []
  patterns:
    - "按输入侧分别建模 parse/file 错误，并保留独立 runtimeError"
    - "Worker 通过显式 stage 消息驱动运行时重武装看门狗"
    - "Compare 提交时同步重置视图状态，并以 token 触发一次性视口居中"
key-files:
  created:
    - apps/www/test/diff-state.test.mjs
    - apps/www/test/diff-runtime.test.mjs
    - apps/www/test/diff-worker.test.mjs
  modified:
    - apps/www/src/features/diff/types.ts
    - apps/www/src/features/diff/state.ts
    - apps/www/src/features/diff/messages.ts
    - apps/www/src/features/diff/diff.worker.ts
    - apps/www/src/features/diff/runtime.ts
    - apps/www/src/features/diff/useDiffComparison.ts
    - apps/www/src/features/diff/DiffPage.tsx
    - apps/www/src/features/diff/DiffInputPanel.tsx
    - apps/www/src/features/diff/DiffResult.tsx
key-decisions:
  - "每侧独立保留解析/文件错误并增加独立 runtimeError 槽位，使双侧错误可以并存，且失败、超时和节点超限不会误触发旧结果提示。"
  - "Worker 解析 After 前无条件发送 stage: after；任一侧解析失败时只发送一次携带双侧消息的 parse-errors，且不运行比较。"
  - "viewMode 与 onlyChanges 由 DiffPage 持有，Compare 开始时同步重置为 canvas 与 On；首次/新模型通过 onViewportCreate 与 resetViewportToken 控制一次性居中。"
patterns-established:
  - "旧结果提示、徽标优先级与空状态标题集中由状态选择器决定，UI 只消费选择器结果。"
  - "运行时通过 onStage 转发 worker 阶段，每次阶段切换重设计时器并保证只结算一次。"
requirements-completed:
  - REQ-CR01
  - REQ-002
  - REQ-009
  - REQ-010
  - REQ-011
  - REQ-012
  - REQ-015
  - REQ-016
  - REQ-017
  - REQ-023
  - REQ-028
  - REQ-029
  - REQ-030
  - REQ-032
  - REQ-033
coverage:
  - id: D1
    description: "CR-01 状态 reducer 与选择器保留上次有效模型，按侧保留解析/文件错误，并输出精确旧结果提示、徽标优先级与空状态标题"
    requirement: REQ-CR01
    verification:
      - kind: unit
        ref: "apps/www/test/diff-state.test.mjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "Worker 分别解析 Before/After，解析 After 前无条件发送 stage: after，任一侧失败时一次返回双侧 parse-errors 且不运行比较"
    requirement: REQ-030
    verification:
      - kind: unit
        ref: "apps/www/test/diff-worker.test.mjs"
        status: pass
    human_judgment: false
  - id: D3
    description: "运行时转发 after/diff 阶段，在每次阶段切换后重设 10,000ms 看门狗，取消时终止 Worker 并只结算一次"
    requirement: REQ-016
    verification:
      - kind: unit
        ref: "apps/www/test/diff-runtime.test.mjs"
        status: pass
    human_judgment: false
  - id: D4
    description: "`/diff` UI 接入单侧 ARIA 错误、精确旧结果提示、受控视图/Only changes、Compare 重置与一次性视口居中"
    requirement: REQ-CR01
    verification:
      - kind: other
        ref: "corepack pnpm --filter www lint"
        status: pass
    human_judgment: true
    rationale: "TypeScript、ESLint 和 Prettier 只能证明静态结构与编译通过；ARIA 关联、360px 换行、Compare 交互和视口居中等浏览器可观察行为需要在 01-02 的浏览器验收中人工确认。"
  - id: D5
    description: "共享 diff 模型、严格 JSON 解析、差异映射与现有基线在本次改动后保持无回归"
    requirement: REQ-023
    verification:
      - kind: unit
        ref: "node --test --test-isolation=none packages/jsoncrack-react/test/diff-model.test.mjs"
        status: pass
      - kind: integration
        ref: "node packages/jsoncrack-react/scripts/check-diff.ts"
        status: pass
    human_judgment: false
  - id: D6
    description: "Diff 源码未引入网络请求、浏览器存储、XSS 注入入口或新依赖"
    requirement: REQ-032
    verification:
      - kind: other
        ref: "grep -R -E 'fetch\\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|dangerouslySetInnerHTML' apps/www/src/features/diff"
        status: pass
    human_judgment: false
duration: 10 min
completed: 2026-12-27
status: complete
---

# Phase 01 Plan 01: CR-01 Core Contracts and UI Wiring Summary

**CR-01 retains the last valid diff, reports independent side errors, and wires the state/worker/runtime contracts into the `/diff` UI.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-27T04:24:55Z
- **Completed:** 2026-12-27T04:35:19Z
- **Tasks:** 3
- **Files modified:** 12

## Accomplishments

- Added three Node 24 test suites (21 tests) covering CR-01 state/selector behavior, Worker dual-side parsing, and runtime stage/timeout/cancellation contracts.
- Replaced the single error slot with independent Before/After errors plus a separate runtime error, and added selectors for the exact stale-result notice, badge priority, and empty-state titles.
- Updated the Worker to parse both sides, always emit `stage: after` before parsing After, and return one `parse-errors` response containing only the failing sides; comparison runs only when both sides parse.
- Wired `/diff` UI behavior for per-side ARIA errors, exact `Last valid result (current input is invalid)` notice, controlled view/Only changes state, Compare-time resets, and one-shot viewport centering.
- Re-verified the shared diff model, `check-diff.ts`, `/diff` static privacy guard, and www lint without modifying `/editor` or `JSONCrackComponent`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write CR-01 state, runtime, and Worker Node 24 tests (expected red)** - `1b0a8ae0` (test)
2. **Task 2: Implement core contracts, Worker, runtime, reducer, and selectors until green** - `ab5740c1` (feat)
3. **Task 3: Wire dual-side errors, exact stale/badge/empty states, view reset, viewport centering, and ARIA into `/diff` UI** - `36848774` (feat)

**Plan metadata:** not committed (`commit_docs=false`; `.planning/` metadata remains local)

## Files Created/Modified

- `apps/www/test/diff-state.test.mjs` - End-to-end state pipeline, side-error, stale-notice, badge, and empty-state selector tests.
- `apps/www/test/diff-runtime.test.mjs` - Fake Worker/timer tests for stage order, exact 10,000ms boundaries, parse-errors, cancellation, and single settlement.
- `apps/www/test/diff-worker.test.mjs` - Worker handler tests for dual/single-side parse errors, stage ordering, comparator errors, and ignored requests.
- `apps/www/src/features/diff/types.ts` - `DiffSideError`, `DiffRuntimeError`, `parse-errors` worker response, and `sideErrors`/`runtimeError` state shape.
- `apps/www/src/features/diff/state.ts` - New reducer actions, dual-side error retention, stale notice, badge, and empty-state selectors.
- `apps/www/src/features/diff/messages.ts` - Stage/status message updates for the new runtime state.
- `apps/www/src/features/diff/diff.worker.ts` - Exported `handleDiffWorkerRequest` with dual-side parsing and one `parse-errors` response.
- `apps/www/src/features/diff/runtime.ts` - `onStage`, `parse-errors` outcome handling, and exact 10-second timeout messages.
- `apps/www/src/features/diff/useDiffComparison.ts` - Stage dispatch, side-error mapping, stale/empty handling, and node-limit fencing.
- `apps/www/src/features/diff/DiffPage.tsx` - Controlled `viewMode`/`onlyChanges`, Compare-time resets, and `resetViewportToken`.
- `apps/www/src/features/diff/DiffInputPanel.tsx` - Per-side error prop, `aria-invalid`, `aria-describedby`, and `role="alert"`.
- `apps/www/src/features/diff/DiffResult.tsx` - Selector-driven stale notice/badge/empty state, controlled view/filter props, and one-shot viewport centering.

## Decisions Made

- Modeled parse/file errors per side and kept `runtimeError` separate so both sides can report errors simultaneously while failures, timeouts, and node-limit errors never produce the stale-result notice.
- Made the Worker emit `stage: after` unconditionally before parsing After and emit one combined `parse-errors` response, keeping partial results from ever reaching the UI.
- Kept view/filter state in `DiffPage`, reset it synchronously on Compare, and used `onViewportCreate` plus `resetViewportToken` so only the initial/new model centers without overriding subsequent user viewport choices.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Test Fixture] `limit-exceeded` fixture did not actually exceed a limit of 1**

- **Found during:** Task 2 (core contracts)
- **Issue:** The original `{"n":1}` / `{"n":2}` fixture maps to a single graph node, so `maxRenderableNodes: 1` did not trigger the node-limit path.
- **Fix:** Changed the fixture to `{"n":{"m":1}}` / `{"n":{"m":2}}`, which produces two nodes and still verifies that the limit clears the model/errors and suppresses the stale notice.
- **Files modified:** `apps/www/test/diff-state.test.mjs`
- **Verification:** `corepack pnpm --filter jsoncrack-react build && node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs` (21 pass, 0 fail)
- **Committed in:** `ab5740c1` (part of Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 test-fixture correction)
**Impact on plan:** No production scope change; the fixture now exercises the intended `limit-exceeded` contract.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 01-02 can proceed with static contract tests, 360px responsive wrapping in `styles.ts`, full automated regression, and browser acceptance for AC-001~AC-024, AC-CR01-1~AC-CR01-4, S-01, and S-02.
- Plan 01-02 must re-evaluate the shared requirement IDs after it produces its own SUMMARY because 01-01 and 01-02 both declare them.
- Watch `parse-timeout` without a prior model during browser acceptance: the current UI maps it to the no-model `No comparison result` empty state and shows the timeout message on the affected input panel.

---
*Phase: 01-cr-01*
*Completed: 2026-12-27*
