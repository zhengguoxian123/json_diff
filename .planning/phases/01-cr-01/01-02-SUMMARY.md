---
phase: 01-cr-01
plan: 02
subsystem: ui
tags: [react, typescript, responsive-css, node-test, json-diff, browser-acceptance]
requires:
  - phase: 01-cr-01
    provides: "CR-01 状态、运行时、Worker 契约与 /diff UI 接线"
provides:
  - "Diff 静态契约测试：隐私/存储、共享模块边界、ARIA/旧结果接线与 360px 换行规则"
  - "360px 响应式换行加固：ResultHeader、ResultTitle、StatusBadge、StatusText、FieldError、StaleNotice"
  - "完整自动化回归与 AC-001~AC-024、AC-CR01-1~4、S-01、S-02、D-16 浏览器验收记录"
affects: []
actuals:
  tokens: 2879
  tasks: 2
  commits: 2
tech-stack:
  added: []
  patterns:
    - "先以静态契约测试锁定 360px、隐私与模块边界约束，再仅用布局属性加固 styles.ts"
    - "使用可控延迟 Worker 装置验证运行期输入锁定、视图选择持久化与视口变换保留"
key-files:
  created:
    - apps/www/test/diff-contract.test.mjs
  modified:
    - apps/www/src/features/diff/styles.ts
key-decisions:
  - "先编写静态契约测试并确认样式断言红灯，再修改 styles.ts 使其转绿，保持测试先行的执行轨迹。"
  - "360px 加固仅增加换行与最小宽度约束，保留现有断点、调色板、文本框最小高度和移动端画布高度，不触碰核心 diff/Worker 或 /editor 链路。"
patterns-established:
  - "Diff 隐私、存储、模块边界与响应式规则通过静态契约测试持续防回归。"
  - "窄屏布局修复局限于样式令牌与换行属性，不改变数据或交互状态机。"
requirements-completed:
  - REQ-001
  - REQ-002
  - REQ-003
  - REQ-004
  - REQ-005
  - REQ-006
  - REQ-007
  - REQ-008
  - REQ-009
  - REQ-010
  - REQ-011
  - REQ-012
  - REQ-013
  - REQ-014
  - REQ-015
  - REQ-016
  - REQ-017
  - REQ-018
  - REQ-019
  - REQ-020
  - REQ-023
  - REQ-028
  - REQ-029
  - REQ-030
  - REQ-031
  - REQ-032
  - REQ-033
  - REQ-CR01
coverage:
  - id: D1
    description: "静态契约测试覆盖隐私/存储、`.json` 扩展名校验、单侧 ARIA 与旧结果接线、共享 diff 模块边界及 360px 换行规则"
    requirement: REQ-023
    verification:
      - kind: unit
        ref: "apps/www/test/diff-contract.test.mjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "`styles.ts` 的 ResultHeader、ResultTitle、StatusBadge、StatusText、FieldError 和 StaleNotice 具备 360px 换行约束，并保留现有断点、调色板、160px 文本框最小高度与 440px 移动画布高度"
    verification:
      - kind: unit
        ref: "apps/www/test/diff-contract.test.mjs"
        status: pass
    human_judgment: false
  - id: D3
    description: "Node 24 五套测试、13 组 check-diff、Turbo lint 与 Turbo build 全部通过"
    requirement: REQ-023
    verification:
      - kind: unit
        ref: "node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs apps/www/test/diff-contract.test.mjs packages/jsoncrack-react/test/diff-model.test.mjs (37 tests, 37 pass, 0 fail)"
        status: pass
      - kind: integration
        ref: "node packages/jsoncrack-react/scripts/check-diff.ts (All 13 check-diff groups passed.)"
        status: pass
      - kind: other
        ref: "corepack pnpm --filter www lint; PATH=/tmp/cr01-bin:$PATH pnpm turbo run lint (4 successful)"
        status: pass
      - kind: other
        ref: "PATH=/tmp/cr01-bin:$PATH pnpm turbo run build (3 successful)"
        status: pass
    human_judgment: false
  - id: D4
    description: "浏览器逐条验收 AC-001~AC-024 与 AC-CR01-1~AC-CR01-4，覆盖基线、格式拒绝、恢复与旧结果、视觉编码、Only changes、节点上限、10 秒超时、隐私/存储、刷新和 `/editor` 回归"
    requirement: REQ-CR01
    verification:
      - kind: manual_procedural
        ref: "Playwright MCP `/diff` 1280x800 逐条验收（使用 docs/specs/fixtures 固定素材）"
        status: pass
    human_judgment: true
    rationale: "画布布局、图例/树形视觉编码、交互限制、网络与存储检查、真实 10 秒看门狗超时及 /editor 路由回归无法由 Node 单元或静态测试完整证明，需要浏览器可观察验收。"
  - id: D5
    description: "360px S-01 验收通过，且 S-02 按现状确认 `/diff` 不新增外部升级链接、`/editor` 保留既有 ToDiagram 链接"
    verification:
      - kind: manual_procedural
        ref: "Playwright MCP `/diff` 360x800 与 `/editor` S-01/S-02 验收"
        status: pass
    human_judgment: true
    rationale: "真实视口下的换行、省略号、滚动、440px 画布以及外部链接现状需要浏览器布局检查。"
  - id: D6
    description: "D-16 运行期验证通过：Compare 重置 Canvas/Only changes On，运行期间输入与 Compare 禁用而视图/过滤可交互，结果到达保留用户选择，缩放与平移不被重新居中"
    requirement: REQ-016
    verification:
      - kind: manual_procedural
        ref: "Playwright MCP 可控延迟 Worker 装置（1280x800，WheelEvent 缩放 + browser_drag 平移）"
        status: pass
    human_judgment: true
    rationale: "运行期 DOM 禁用状态、React 视图选择持久化以及 react-zoomable-ui 的实际变换矩阵需要浏览器端真实交互验证。"
duration: 45 min
completed: 2026-12-27
status: complete
---

# Phase 01 Plan 02: CR-01 Acceptance Hardening Summary

**Diff 静态契约测试与 360px 响应式换行加固落地，全部自动化回归及 28 条 AC、S-01、S-02、D-16 浏览器验收通过**

## Performance

- **Duration:** 45 min
- **Started:** 2026-12-27T04:35:19Z
- **Completed:** 2026-12-27T05:20:20Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Added `apps/www/test/diff-contract.test.mjs` with static privacy/storage, `.json` file guard, per-side ARIA/stale-result wiring, shared diff module boundary, and 360px wrapping assertions.
- Hardened `ResultHeader`, `ResultTitle`, `StatusBadge`, `StatusText`, `FieldError`, and `StaleNotice` in `styles.ts` while preserving existing breakpoints, palette tokens, 160px textarea minimum height, and 440px mobile canvas height.
- Re-ran the full Node 24 suite (37 pass, 0 fail), `check-diff.ts` (13/13 groups), Turbo lint (4/4), and Turbo build (3/3) without new dependencies or unrelated production changes.
- Completed browser acceptance for AC-001~AC-024, AC-CR01-1~AC-CR01-4, 360px S-01, S-02 current behavior, and D-16 runtime control/viewport preservation.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write CR-01 static contract tests for 360px wrapping, privacy/storage, shared module boundary, and UI wiring (expected red)** - `d1214dbc` (test)
2. **Task 2: Implement 360px responsive wrapping and run full regression plus browser acceptance** - `c82974ef` (feat)

**Plan metadata:** not committed (`commit_docs=false`; `.planning/` metadata remains local)

## Files Created/Modified

- `apps/www/test/diff-contract.test.mjs` - Static contract tests for privacy/storage, file extension validation, ARIA/stale wiring, shared diff module boundaries, and 360px style rules.
- `apps/www/src/features/diff/styles.ts` - Local wrapping and min-width hardening for result headers, badges, status text, errors, and stale notices.

## Decisions Made

- Wrote the static contract tests first and confirmed the expected red state for missing style rules before modifying `styles.ts`.
- Confined the 360px fix to layout and wrapping properties in existing styled components, preserving palette, spacing, breakpoints, textarea minimum height, and mobile canvas height.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All Phase 01 implementation and acceptance checks are complete.
- The next step is phase-level verification, code review, and completion bookkeeping for Phase 01.

---
*Phase: 01-cr-01*
*Completed: 2026-12-27*
