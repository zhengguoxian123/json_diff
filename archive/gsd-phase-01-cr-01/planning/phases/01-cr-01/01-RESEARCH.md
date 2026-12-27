# Phase 1: CR-01 行为修复与测试覆盖 - Research

**Researched:** 2026-12-27
**Domain:** React/Next.js JSON Diff state machine, local Web Worker protocol, accessibility, Node 24 test seams
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** 编辑输入只更新文本，不自动解析、校验或比较；现有侧错误与旧结果提示在编辑期间保持，直到 Compare 开始。选择合法 `.json` 文件也只加载文本，不自动触发比较。
- **D-02:** 每次 Compare 开始时立即清除旧侧错误与 `Last valid result (current input is invalid)`；旧差异图与原摘要继续保留，结果徽标切到 `Comparing`，操作区显示当前解析/计算阶段。
- **D-03:** Compare 运行期间禁用两侧输入、文件选择和 Compare 按钮；Canvas/Tree 与 Only changes 控件保持可操作，运行期间用户主动切换后的最新选择沿用到新结果。
- **D-04:** 运行期间不在旧图上方额外标注“这是上次结果”，不对旧图加遮罩或弱化效果；由 `Comparing` 徽标与阶段文案表达运行状态。
- **D-05:** 新比较结束时按最新结果原子替换状态。解析失败时显示当前两侧解析错误，并在存在旧图时继续保留旧图与原摘要及精确提示；节点超限或 Diff 失败清除旧侧错误并进入现有失败界面，不显示精确旧结果提示。
- **D-06:** 每个输入侧独立报告自身解析错误；Before 与 After 同时非法时两个错误并存，不得只报告一侧。
- **D-07:** 无历史有效结果且输入解析/文件失败时，结果区只显示最简空状态 `No comparison result`，不附说明文字；解析错误只显示在对应输入框下。
- **D-08:** 上述无历史结果失败状态下，结果标题旁状态徽标显示 `Invalid JSON`。
- **D-09:** 两侧输入错误各自保留 `role="alert"`，并通过 `aria-invalid` / `aria-describedby` 关联到对应文本框；不合并成单一全局播报。
- **D-10:** 已有有效结果且当前输入非法时，结果显示精确文案 `Last valid result (current input is invalid)`，并保留上次有效差异图与原摘要；该提示只在“已有有效模型且当前输入非法”时出现。
- **D-11:** 文件选择失败（非 `.json` 扩展名或读取失败）视为“当前输入非法”：清空该侧的文本和文件名，保留旧图与原摘要，并显示精确旧结果提示。
- **D-12:** 一侧已有解析错误时，另一侧随后发生文件选择失败，两侧错误并存；各自保留该侧当前错误。
- **D-13:** Diff 计算异常、Worker 启动失败或意外终止时，若已有有效结果，则保留旧图并显示全局错误，不显示精确旧结果提示。
- **D-14:** 解析超时、Diff 超时与节点超限继续沿用规格锁定的现有失败行为与提示，不显示精确旧结果提示；节点超限仍不保留可见 Diff 结果。
- **D-15:** 点击 Compare 时立即将结果视图重置为 Canvas、Only changes 设为 On，并把 Canvas 缩放/平移重新居中适配；即使随后比较失败并继续显示旧图，也按该默认视图展示。
- **D-16:** Compare 开始重置后，运行期间允许用户再次切换 Canvas/Tree、Only changes 或画布视口；新结果到达时不再次强制重置，沿用用户运行期间的最新选择。
- **D-17:** 使用 Node.js 24 内置 `node:test` / `node:assert` 覆盖 CR-01 的保留旧结果、双侧错误及提示显示/隐藏条件，不引入第三方测试依赖。
- **D-18:** 保留并继续运行现有 `packages/jsoncrack-react/test/diff-model.test.mjs`、`packages/jsoncrack-react/scripts/check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build`，不放松或替换原有验证。
- **D-19:** 浏览器回归覆盖 `AC-CR01-1`~`AC-CR01-4`、`AC-010` 与 `S-01`，并保持 `/editor` 单份 JSON 链路、本地计算与零浏览器存储不变。

### the agent's Discretion

用户选择停止继续讨论以下追加灰区，交由规划阶段按最小改动和现有模式决定；若实现中会引入新的产品行为，应明确记录：

- 已有旧图且当前输入非法时的结果徽标文案（当前实现为 `Failed`；是否改为 `Invalid JSON` 或 `Last valid` 尚未决定）。
- 精确旧结果提示的具体位置（当前位于结果工具栏上方的结果区域内）。
- 文件错误后重新选择合法 `.json` 文件时，该侧错误是立即清除还是严格等到 Compare 成功后再清除。
- 每侧解析错误文案的粒度（当前直接显示解析器原文，是否增加固定前缀或简化尚未决定）。

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REQ-001 | 同一次 Diff 运行同时提供 Before/After 并比较 | Keep existing shared `compareJsonValues`/`compareJsonText` path; `diff-model.test.mjs` and browser AC-001 verify it. |
| REQ-002 | 两侧均支持粘贴文本和选择本地 JSON 文件 | Existing `DiffInputPanel`/`useDiffComparison`; add reducer tests for `text-changed`, `file-loaded`, `file-error`; browser AC-002. |
| REQ-003 | 仅接受 JSON，拒绝 YAML/XML/CSV | Existing `isJsonFile` extension check plus strict parser; `check-diff.ts` unsupported-format assertions; browser AC-002. |
| REQ-004 | 语义比较忽略格式空白、保留字符串内容空白 | Existing `diff-model.test.mjs` whitespace fixture; no algorithm change. |
| REQ-005 | 每层对象忽略键序 | Existing key-order fixture and `check-diff.ts`; no algorithm change. |
| REQ-006 | 按 JSON 类型严格比较 | Existing strict-type test; no algorithm change. |
| REQ-007 | 数值按 JavaScript 语义比较（如 `1` 与 `1.0`） | Existing scalar-equality fixture; no algorithm change. |
| REQ-008 | 数组从索引 0 逐项比较、不重新对齐 | Existing array-index and array-object tests; no algorithm change. |
| REQ-009 | 默认合并差异图、树可选、不修改原件、覆盖四类差异 | Existing graph mapping tests; browser AC-011~AC-013. |
| REQ-010 | Before 独有节点保留并显示旧值 | Existing removed-container/node tests; browser AC-006/012/013. |
| REQ-011 | 默认 Canvas、Tree 可选且非默认、双视图只读 | Lift view state to page while preserving Canvas default; browser AC-011. |
| REQ-012 | Only changes 默认开、双视图生效且不能绕过上限 | Existing filter/limit tests; keep filter state in page and reset on Compare start; browser AC-015~AC-018. |
| REQ-013 | Only changes 仅显示差异及必要祖先 | Existing `getVisibleDiffPaths`/`filterDiffGraph` tests; no new filtering logic. |
| REQ-014 | 大规模数据通过开关聚焦且不能绕过节点上限 | Existing large fixtures and `check-diff.ts` limit groups; reducer limit-exceeded test. |
| REQ-015 | Diff 节点上限按完整合并图计数，超限清除可见结果 | Existing hook counts full merged graph before filter; add reducer test for `limit-exceeded`; browser AC-017/018/024. |
| REQ-016 | 单次 JSON 解析 10 秒超时失败 | Add injected-timer runtime tests at 9,999ms and 10,000ms; preserve side parse-timeout display and no stale notice. |
| REQ-017 | Diff 计算 10 秒超时失败、不展示部分结果 | Add runtime diff-timeout test and atomic reducer outcome; preserve global error with no stale notice. |
| REQ-018 | Diff 完全在浏览器本地执行 | Existing local Web Worker; static grep confirms no fetch in diff feature; browser network check. |
| REQ-019 | JSON 内容不写入分析事件、不上传服务器 | No analytics/storage/network calls in diff feature; browser privacy sentinel check per AC-021. |
| REQ-020 | 纯 Diff 算法与模型位于可复用 TypeScript 模块 | Keep logic in `packages/jsoncrack-react/src/diff/`; `check-diff.ts` React-free export check. |
| REQ-023 | 合并图四类视觉编码、边跟随、图例、画布不可点击 | Existing graph/visual tests; preserve Diff mode rendering; browser AC-012/014. |
| REQ-028 | 双输入并排、树形视图沿用颜色与新旧值规则 | Existing layout/tree; browser AC-011/013; only controlled state changes. |
| REQ-029 | 树/Diff 画布无点击悬停复制定位等交互，且不影响 `/editor` | Keep `DiffGraph` diff mode and tree read-only; browser AC-014/024 and `/editor` regression. |
| REQ-030 | 仅标准 JSON；重复键最后值；解析失败不运行 Diff | Existing strict parser and duplicate-key test; worker must collect both parse errors; AC-003/010. |
| REQ-031 | 标量遵循 JavaScript `===`，无归一化或比较开关 | Existing scalar-equality test; no algorithm change. |
| REQ-032 | 不新增浏览器持久化，刷新恢复默认视图 | Keep all Diff state in component/page memory; browser refresh and storage inspection per AC-022. |
| REQ-033 | 无中断/部分结果/重试；错误与超时直接失败 | Existing reducer/runtime atomic outcomes; add tests for timeout, cancel, late messages, no stale on non-input failures. |
| REQ-CR01 | CR-01 保留旧结果、双侧错误、恢复清理、首次错误空状态 | State/runtime/worker tests plus browser AC-CR01-1~AC-CR01-4; exact `Last valid result (current input is invalid)` and `Invalid JSON` contract from UI-SPEC. |
</phase_requirements>

## Summary

Phase 1 is a targeted completion of an already implemented JSON Diff baseline, not a reimplementation. The shared diff model, graph mapping, views, filters, node limits, worker timeout watch, and baseline tests already exist (`[CITED: docs/specs/PLAN.md:85-115]`, `[VERIFIED: packages/jsoncrack-react/src/diff/index.ts:1-9]`). The current baseline passes the existing 11-case Node test suite, the 13-group `check-diff.ts` harness, workspace lint, and workspace build (`[VERIFIED: node probe, 2026-12-27]`: `tests 11`, `pass 11`, `fail 0`; `[VERIFIED: command probe, 2026-12-27]`: `All 13 check-diff groups passed.`; `[VERIFIED: turbo probe, 2026-12-27]`: lint `4 successful`, build `3 successful`).

The CR-01 gap is concentrated in the app-side state and UI boundary. The current model stores one `DiffError | null` (`[VERIFIED: apps/www/src/features/diff/types.ts:18-22,31-41]`: `export type DiffError = | { kind: "file"; side: DiffSide; message: string } | { kind: "parse"; side: DiffSide; message: string } | { kind: "timeout"; stage: DiffStage; message: string } | { kind: "diff"; message: string };` and `error: DiffError | null`), `text-changed` and `file-loaded` clear that error and may change status (`[VERIFIED: apps/www/src/features/diff/state.ts:58-98]`), and the worker returns immediately after a Before parse error (`[VERIFIED: apps/www/src/features/diff/diff.worker.ts:18-32]`). The stale notice is currently generic and appears for any error beside an old model (`[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:99-107]`), while view mode and Only changes are local component state (`[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:75-76]`). Stage messages reach the timeout timer but are not dispatched to the reducer (`[VERIFIED: apps/www/src/features/diff/runtime.ts:110-131]`, `[VERIFIED: apps/www/src/features/diff/useDiffComparison.ts:64-114]`).

The lowest-risk plan is to keep the shared diff algorithm and graph stack untouched, and make the app-side contract explicit: per-side input errors plus a separate runtime failure, a worker protocol that collects both parse results, runtime stage forwarding, page-owned view/filter state with a one-shot viewport reset, pure presentation selectors for testability, and Node 24 `node:test` coverage of the reducer, worker handler, and injected runtime. Browser regression then verifies the exact accessibility, copy, viewport, and 360px behavior that Node cannot render without adding a DOM test dependency.

**Primary recommendation:** Refactor only `apps/www/src/features/diff/*` and add `apps/www/test/*.test.mjs`, using one per-side error map and one runtime error, dual-side worker parse errors, page-controlled view/filter reset, and callback-based viewport centering; leave the pure diff package, graph rendering, and `/editor` unchanged.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Text/file input mutation | Browser / Client (React input) | — | Editing and file selection only update local text/name state; no parse or compare runs on edit (D-01). |
| Strict JSON parsing and diff calculation | Browser / Client (local Web Worker) | Shared `jsoncrack-react/diff` pure module | Computation is local and cancellable; the worker owns parsing/diff stages and 10s watchdog boundaries (`[CITED: docs/specs/PLAN.md:90]`). |
| Comparison lifecycle and state ownership | Browser / Client (reducer + hook) | Web Worker | Reducer atomically commits outcomes, preserves or clears model, and holds independent side errors; hook owns worker lifecycle and cancellation. |
| Error presentation and accessibility | Browser / Client (React components) | — | `DiffInputPanel` and `DiffResult` render side errors, global errors, stale notice, and ARIA linkage; no server participation. |
| View/filter/viewport reset | Browser / Client (page + result view) | Canvas adapter (`react-zoomable-ui` / `reaflow` via `DiffGraph`) | Page owns reset timing; canvas exposes viewport creation/fit capabilities through the graph component. |
| Privacy and zero persistence | Browser / Client + local Web Worker | — | No server boundary, no analytics, no storage; all Diff state stays in memory (REQ-018, REQ-019, REQ-032). |
| Automated and browser verification | Node 24 process + Browser / Client | — | Node tests cover pure state, worker handler, and injected timers; browser checks cover DOM/ARIA, viewport, 360px, and network/storage invariants. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js `node:test` + `node:assert/strict` | Node `v24.22.0` (repo requires `>=24`) | Test runner and assertions | Built in; D-17/D-18 forbid adding a test framework. `[VERIFIED: package.json:31-33]`: `"node": ">=24"`, `"pnpm": ">=10"`; `[VERIFIED: packages/jsoncrack-react/test/diff-model.test.mjs:1-3]`: imports `node:assert/strict` and `node:test`. |
| TypeScript | `5.9.3` | App/package types and erasable TS for Node 24 direct execution | Existing app compiler; Node 24 can import the tested `.ts` modules directly when syntax is erasable. `[VERIFIED: apps/www/package.json:69]`: `"typescript": "5.9.3"`. |
| React | `19.2.4` | `useReducer`, controlled view/filter state, input/result components | Existing UI runtime; no state library or component migration needed. `[VERIFIED: apps/www/package.json:38-39]`: `"react": "19.2.4"`, `"react-dom": "19.2.4"`. |
| Next.js | `16.1.6` | `/diff` page and static export | Existing route/build pipeline; graph is client-only via `next/dynamic({ ssr: false })`. `[VERIFIED: apps/www/package.json:34]`: `"next": "16.1.6"`; `[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:35-38]`: `const DiffGraph = dynamic(() => import("./DiffGraphClient"), { ssr: false, ... });`. |
| `jsoncrack-react` (workspace) | Workspace `1.0.0` | `parseStrictJson`, `compareJsonValues`, `mapDiffToGraph`, `DiffGraph`, `JSONCrackRef` | Existing shared diff and graph API; preserves REQ-020 and avoids cross-boundary rewrites. `[VERIFIED: apps/www/package.json:16]`: `"jsoncrack-react": "workspace:*"`; `[VERIFIED: packages/jsoncrack-react/package.json:24-33]`: `./diff` exports `./dist/diff.js`. |
| Web Worker / DOM APIs | Browser built-in | Local parse/compare execution, `File.text()`, viewport interaction | Required local-only execution; no third-party worker wrapper needed. `[CITED: docs/specs/PLAN.md:90]`. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@mantine/core` | `^8.3.14` | Existing Button, Loader, Textarea, Switch, Badge primitives | Keep existing Diff UI components; do not initialize shadcn or migrate layout. `[VERIFIED: apps/www/package.json:18]`; `[CITED: .planning/phases/01-cr-01/01-UI-SPEC.md:23-29]`. |
| `styled-components` | `^6.3.8` | Existing Diff local styled components | Reuse `FieldError`, `StaleNotice`, `CanvasFrame`, `StatusBadge`, and related styles. `[VERIFIED: apps/www/package.json:47]`. |
| `react-zoomable-ui` | `^0.11.0` | `ViewPort` type and canvas camera fit | Use existing `ViewPort` callback/`centerFitElementIntoView` path for D-15. `[VERIFIED: apps/www/package.json:44]`; `[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136]`. |
| `reaflow` | `5.4.1` | Existing graph layout/render stack | Keep through `DiffGraph`/`JSONCrack`; do not replace layout for this phase. `[VERIFIED: apps/www/package.json:45]`; `[VERIFIED: packages/jsoncrack-react/package.json:54]`. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Node 24 `node:test` | Vitest / Jest / Mocha | Adds a dependency and configuration, contradicting D-17 and the repository's existing test pattern. |
| Pure Node reducer/worker/runtime tests | React Testing Library + JSDOM | Adds dependencies and still does not test the real browser worker or graph viewport; browser regression already covers DOM behavior. |
| Playwright Test package | Existing Playwright MCP/manual browser checks | No Playwright Test dependency is declared; PLAN §6.3 already defines browser verification via `/diff`. |
| `next/dynamic` component ref | Callback prop (`onViewportCreate`) + local reset token | Next 16 `dynamic` does not forward refs to the loaded component (`[VERIFIED: apps/www/node_modules/next/dist/shared/lib/loadable.shared-runtime.js:109-136]`: it installs `useImperativeHandle(ref, () => ({ retry: subscription.retry }))` and renders `createElement(resolve(state.loaded), props)` without the ref). |
| Remounting `DiffGraph` via `key` on every Compare | Explicit one-shot viewport center | Remounting discards the user's in-run pan/zoom and conflicts with D-16. |

**Installation:**

```bash
# No package installs. Use Node >=24 and the existing workspace dependencies.
corepack pnpm --filter jsoncrack-react build
```

**Version verification:** The repository pins the stack in manifests and the current workspace is installed. `[VERIFIED: node probe, 2026-12-27]` reported `v24.22.0`; `[VERIFIED: corepack probe, 2026-12-27]` reported `10.20.0`. Existing baseline probes on 2026-12-27 reported `node --test --test-isolation=none packages/jsoncrack-react/test/diff-model.test.mjs` with `tests 11`, `pass 11`, `fail 0`, and `node packages/jsoncrack-react/scripts/check-diff.ts` with `All 13 check-diff groups passed.`

## Package Legitimacy Audit

> No external package is installed or added in Phase 1. D-17 and D-18 explicitly prohibit adding a test dependency and require preserving the existing validation entrypoints.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| None — no installs | — | — | — | — | N/A | Not applicable |

**Packages removed due to [SLOP] verdict:** none.
**Packages flagged as suspicious [SUS]:** none.

Existing dependencies are already locked in `pnpm-lock.yaml` and verified through the passing baseline lint/build. No `npm view`/registry lookup is needed for this phase because no package name is being introduced.

## Architecture Patterns

### System Architecture Diagram

```mermaid
flowchart LR
  U[User in browser] -->|edit text / choose .json| I[DiffInputPanel + DiffPage]
  I -->|text-changed / file-loaded / file-error| R[Pure reducer + selectors]
  U -->|select Compare| C[DiffPage Compare handler]
  C -->|reset Canvas + Only changes On + viewport token| V[DiffResult / DiffGraph viewport]
  C -->|dispatch started| R
  C -->|runDiffComparison| RT[Runtime lifecycle]
  RT -->|new Worker / postMessage compare| W[Local diff.worker.ts]
  W -->|stage after / diff| RT
  W -->|parse-errors before/after| RT
  W -->|result model or diff-error| RT
  RT -->|onStage + settle once + timeout| R
  R -->|derived badge, per-side errors, stale predicate, model| V
  V -->|Canvas / Tree / empty / limit / stale notice| U
```

The worker boundary is local to the browser; no network or storage boundary exists. `[VERIFIED: apps/www/src/features/diff/runtime.ts:41-42]` constructs the worker with `new Worker(new URL("./diff.worker.ts", import.meta.url))`; `[VERIFIED: apps/www/src/features/diff/runtime.ts:4]` defines `export const DIFF_STAGE_TIMEOUT_MS = 10_000;`. `[VERIFIED: apps/www/src/features/diff/useDiffComparison.ts:8]` limits files by `file.name.toLowerCase().endsWith(".json")`, and file reading uses local `file.text()` at `apps/www/src/features/diff/useDiffComparison.ts:45-46`.

### Recommended Project Structure

```text
apps/www/
├── src/features/diff/
│   ├── types.ts              # per-side errors, runtime error, worker protocol
│   ├── state.ts              # pure reducer + side/global selectors
│   ├── messages.ts           # exact copy, stage labels, badge/stale selectors
│   ├── diff.worker.ts        # dual parse collection + worker registration
│   ├── runtime.ts            # worker lifecycle, stage callback, timeout/cancel
│   ├── useDiffComparison.ts  # dispatch lifecycle and node-limit integration
│   ├── DiffPage.tsx          # controlled view/filter + Compare reset
│   ├── DiffInputPanel.tsx    # per-side ARIA linkage
│   ├── DiffResult.tsx        # presentation from pure selectors
│   └── DiffGraphClient.tsx   # existing dynamic wrapper; no ref assumption
└── test/
    ├── diff-state.test.mjs   # reducer + selectors + stale/badge conditions
    ├── diff-runtime.test.mjs # fake worker/timers, timeout, cancel, stages
    └── diff-worker.test.mjs  # dual parse errors and message ordering
```

`apps/www/test/` is outside `apps/www/tsconfig.json`'s include list (`[VERIFIED: apps/www/tsconfig.json:26-29]`: `"include": ["src", "next-env.d.ts"]`) and outside the `www` lint target (`[VERIFIED: apps/www/package.json:11-12]`: `"lint": "tsc --project tsconfig.json && eslint src && prettier --check src"`). If placing tests under `apps/www/test/` is confirmed during execution, it keeps the test harness isolated from Next build inputs.

### Pattern 1: Pure reducer with independent side errors and a separate runtime failure

**What:** Model `before` and `after` input errors as two independent slots; model diff/worker/timeout failures separately. Derive stale notice and badge from the complete state rather than mutating presentation flags.

**When to use:** On every input event, Compare start, worker outcome, and node-limit outcome.

**Why:** The current single `DiffError` cannot represent both parse errors or a parse error plus a file error (`[VERIFIED: apps/www/src/features/diff/types.ts:18-22,39]`). The reducer is already pure and directly testable in Node (`[VERIFIED: apps/www/src/features/diff/state.ts:53-167]`).

**Contract points:**

- `text-changed` and `file-loaded` update only text/name (and may clear that side's filename on manual text edit, as today); they must not touch `sideErrors`, `runtimeError`, `status`, `stage`, `model`, or `limit` (D-01; `[VERIFIED: apps/www/src/features/diff/state.ts:58-98]` currently violates this by calling `clearSideError` and `getStatusAfterInputChange`).
- `file-error` clears that side's text/name, sets that side's file error, preserves the other side's error and the old model, and leaves the stale notice derivable (D-11/D-12).
- `started` clears all prior side/runtime errors and node-limit state, sets `running` and stage `before`, and preserves `model` (D-02; current `started` already preserves `model` at `[VERIFIED: apps/www/src/features/diff/state.ts:107-114]`).
- `parse-errors` atomically sets both sides from the worker outcome, preserves `model`, and clears runtime failure/limit; `succeeded` atomically replaces `model` and clears all errors; `limit-exceeded` clears `model` and all side errors (D-05/D-14).
- `diff-error` and `diff-timeout` clear both side errors, set the runtime failure, and preserve any old model for display without a stale notice; `parse-timeout` sets that side's `parse-timeout` error, preserves the model, and also suppresses the stale notice (D-13/D-14). A no-model global failure keeps `Comparison error` plus the existing empty/recovery guidance.
- Stale notice is derived only when `model !== null` and at least one side has a `parse` or `file` error (not `parse-timeout`, `diff`, `diff-timeout`, or `limit`) (D-10/D-13/D-14).
- `DiffResult` renders one `role="status"` stale notice directly below the result title and above the toolbar; when no model exists and a side has a parse/file error, it renders only the `No comparison result` title with no body (D-07/D-10; `[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:124-126,180-182]`: exact stale copy `Last valid result (current input is invalid)`).

### Pattern 2: Worker reports both parse errors and stage progression

**What:** Parse Before, emit stage `after`, parse After regardless of the Before result, collect both errors, and only run `compareJsonValues` when both parses succeed.

**When to use:** Every Compare run in `diff.worker.ts`.

**Why:** The current worker returns after a Before failure, so After is never checked (`[VERIFIED: apps/www/src/features/diff/diff.worker.ts:18-32]`). The runtime arms a fresh timeout for each stage and settles once (`[VERIFIED: apps/www/src/features/diff/runtime.ts:79-150]`).

**Contract points:**

- Worker request remains `{ type: "compare"; beforeText: string; afterText: string }` (`[VERIFIED: apps/www/src/features/diff/types.ts:6-10]`).
- Response union needs a multi-side parse failure (recommended name `parse-errors`) instead of the current single `{ type: "parse-error"; side: DiffSide; message: string }` (`[VERIFIED: apps/www/src/features/diff/types.ts:12-16]`).
- The stage sequence after Compare start is `before` (set by `started`), then worker `after`, then worker `diff` for successful parses. The exact labels already live in `messages.ts` (`[VERIFIED: apps/www/src/features/diff/messages.ts:3-17]`: `Parsing Before JSON...`, `Parsing After JSON...`, `Calculating differences...`).
- Worker must still catch diff exceptions and emit `{ type: "diff-error", message }` (`[VERIFIED: apps/www/src/features/diff/diff.worker.ts:36-44]`).

### Pattern 3: Runtime forwards stages and owns cancellation

**What:** Add an injected `onStage` callback to `runDiffComparison`; the hook dispatches `stage-changed` only when its run id is still current. Keep timeout/cancel/settle-once behavior in `runtime.ts`.

**When to use:** Production worker runs and deterministic Node tests.

**Why:** The current runtime sees `stage` messages only to re-arm the watchdog (`[VERIFIED: apps/www/src/features/diff/runtime.ts:110-118]`), and the hook dispatches only final outcomes (`[VERIFIED: apps/www/src/features/diff/useDiffComparison.ts:64-114]`). Existing injection seams already exist through `DiffRuntimeOptions` (`[VERIFIED: apps/www/src/features/diff/runtime.ts:18-22]`: `createWorker`, `timers`, `timeoutMs`) and `DiffRuntimeRun` (`[VERIFIED: apps/www/src/features/diff/runtime.ts:31-34]`).

### Pattern 4: Page-owned view/filter reset and callback-based viewport centering

**What:** Lift `viewMode` and `onlyChanges` out of `DiffResult` into `DiffPage` (or the comparison hook), reset them synchronously in the Compare handler, and pass a `resetViewportToken` to `DiffResult`. Center the existing canvas through the `ViewPort` obtained from `onViewportCreate`.

**When to use:** Compare start and any in-run user view/filter/viewport interaction.

**Why:** `DiffResult` currently owns both states locally (`[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:75-76]`), so `DiffPage` cannot reset them at Compare start. `JSONCrack` exposes `centerView` internally (`[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136]`) and exposes `onViewportCreate` through `DiffGraph` and `JSONCrack` (`[VERIFIED: packages/jsoncrack-react/src/components/DiffGraph.tsx:25]`, `[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:396-400]`), but `next/dynamic` does not pass a ref to the loaded component. Callback-based centering avoids that trap and preserves the user's in-run pan/zoom instead of remounting.

### Anti-Patterns to Avoid

- **Clearing errors on input:** Editing must not clear existing side errors or the stale notice; only Compare start clears them (D-01/D-02).
- **One error slot for both sides:** A single `DiffError` overwrites the other side and makes D-06/D-12 impossible.
- **Treating every model-plus-error combination as stale:** Diff/worker/timeout/node-limit failures must not show the stale notice (D-10/D-14).
- **Putting all badge/stale logic inside `DiffResult.tsx`:** JSX modules are not directly importable by Node 24 type-stripped tests; put pure derivations in `messages.ts` or `state.ts`.
- **Worker early return on Before failure:** It silently loses After's independent error.
- **`ref` on `next/dynamic(DiffGraph)`:** The loaded component never receives the ref; use `onViewportCreate` or a prop when managing the viewport.
- **Forcing a remount on Compare:** It destroys the user's current Canvas pan/zoom and conflicts with D-16.
- **Hiding/overlaying the old graph during Compare:** D-04 explicitly forbids a stale overlay; the `Comparing` badge and stage text carry the state.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Strict JSON parsing | A custom tokenizer or JSONC parser for Diff | `parseStrictJson` from `jsoncrack-react/diff` | It already uses `JSON.parse` and returns raw parser errors (`[VERIFIED: packages/jsoncrack-react/src/diff/parser.ts:29-42]`). |
| Diff comparison, paths, graph mapping, visibility | A second diff/filter implementation in `apps/www` | `compareJsonValues`, `compareJsonText`, `getVisibleDiffPaths`, `mapDiffToGraph`, `filterDiffGraph` | Shared pure module satisfies REQ-020 and has existing fixture coverage. |
| Worker timeout/cancellation | Ad-hoc `setTimeout`/terminate logic in the hook | `runDiffComparison` with injected `DiffTimerApi`/`createWorker` | Existing runtime already settles once, terminates, and ignores late messages; tests can inject deterministic timers. |
| Viewport centering math | Custom zoom/pan calculations | `ViewPort.updateContainerSize()` + `camera.centerFitElementIntoView(canvas)` | This is the same fit path as `JSONCrack`'s `centerView` (`[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136]`). |
| Test runner/assertions | Jest, Vitest, Mocha, custom harness | Node 24 `node:test` + `node:assert/strict` | D-17/D-18 and existing test style require built-in Node testing. |
| File picker/input semantics | Custom drag/drop or ARIA widget | Existing `DiffInputPanel` native file input + textarea | Preserves keyboard focus, visible labels, and `Choose <Label> JSON file` / `<Label> JSON input` semantics. |
| Error copy | Inline string concatenation in components | `messages.ts` plus pure selectors | The exact stale notice and badge/state copy are product contract; centralization prevents drift. |
| JSON privacy boundary | A network or storage guard wrapper | Existing local Worker; keep no fetch/no analytics/no storage | Diff feature already has no network/storage calls; adding a wrapper is unnecessary complexity. |

**Key insight:** Every hard part in this phase already has a tested implementation in the repo; the work is state/contract correction and deterministic test seams, not new parsing, diffing, or graph libraries.

## Common Pitfalls

### Pitfall 1: Input edits clear existing errors or change status

**What goes wrong:** After a parse error, typing or choosing a valid `.json` file makes the side error/stale notice disappear before Compare, or flips status to `success`/`idle`.
**Why it happens:** `text-changed` and `file-loaded` call `clearSideError` and `getStatusAfterInputChange` (`[VERIFIED: apps/www/src/features/diff/state.ts:58-98]`).
**How to avoid:** Make input actions update only text/name (plus current filename-clearing behavior on manual edit); preserve all error/status/model fields until `started`.
**Warning signs:** Tests that assert error persistence after `text-changed`/`file-loaded` fail; browser shows notice disappearing while typing.

### Pitfall 2: Worker early return drops the second side's parse error

**What goes wrong:** Both inputs are `{`, but only Before gets an error.
**Why it happens:** The worker returns immediately on `!beforeResult.ok` (`[VERIFIED: apps/www/src/features/diff/diff.worker.ts:18-23]`).
**How to avoid:** Parse both sides, collect `Partial<Record<DiffSide, string>>`, and emit a single multi-side parse-error response after both parses.
**Warning signs:** A worker test with `{` and `{` receives only a `before` error.

### Pitfall 3: Single `DiffError` overwrites the other side

**What goes wrong:** Before parse error and After file error cannot coexist; the later action erases the earlier one.
**Why it happens:** State has one `error: DiffError | null` slot (`[VERIFIED: apps/www/src/features/diff/types.ts:31-41]`).
**How to avoid:** Store `before` and `after` side errors independently, and keep runtime/global errors in a separate slot/predicate.
**Warning signs:** D-12 reducer test cannot represent both errors at once.

### Pitfall 4: Generic stale notice appears for diff/timeout/node-limit failures

**What goes wrong:** Old graph remains with "showing previous valid comparison" even when the spec requires no stale notice or requires clearing the graph.
**Why it happens:** The current notice renders whenever `model && error` (`[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:99-107]`), and the copy is generic.
**How to avoid:** Derive stale notice solely from `model !== null && (parse|file side error)` and use the exact string `Last valid result (current input is invalid)`; keep `limit-exceeded` model-null and diff/timeout/global failures notice-free.
**Warning signs:** A `diff-error` or `diff-timeout` state with old model produces a stale notice; exact copy test fails.

### Pitfall 5: Compare start resets view/filter too late or not at all

**What goes wrong:** User clicks Compare while in Tree/Only changes Off, but the old graph remains in Tree/Off until a new result arrives.
**Why it happens:** `viewMode` and `onlyChanges` are local `useState` values in `DiffResult` (`[VERIFIED: apps/www/src/features/diff/DiffResult.tsx:75-76]`) and Compare only dispatches to the comparison reducer.
**How to avoid:** Lift them to the page/hook and reset synchronously in the Compare handler; pass controlled values down for in-run changes.
**Warning signs:** Browser AC sequence shows Tree still selected immediately after Compare; Only changes stays Off.

### Pitfall 6: Reset/remount destroys D-16 in-run user interaction

**What goes wrong:** User switches to Tree or pans/zooms during Compare, then gets forced back to default Canvas/view when the result arrives.
**Why it happens:** Using a changing `key` on `DiffGraph` or resetting view state on every model outcome instead of only Compare start.
**How to avoid:** Reset only on the Compare action; never reset on `succeeded`/`parse-errors`/`diff-error`; center the existing viewport once without remounting.
**Warning signs:** Browser test where user switches Tree during a slow run ends up in Canvas; pan/zoom is lost.

### Pitfall 7: `next/dynamic` ref does not reach `DiffGraph`

**What goes wrong:** Calling `graphRef.current.centerView()` compiles but `graphRef.current` only exposes the dynamic loader's `retry` handle or is null.
**Why it happens:** Next 16's `LoadableComponent` attaches `useImperativeHandle(ref, () => ({ retry: ... }))` and creates the loaded component with only `props` (`[VERIFIED: apps/www/node_modules/next/dist/shared/lib/loadable.shared-runtime.js:109-136]`).
**How to avoid:** Use `onViewportCreate` callback to store the `ViewPort`, or pass an explicit reset prop into `DiffGraph`; do not rely on a dynamic ref.
**Warning signs:** TypeScript accepts a ref but browser centering never fires; ref object shape is `{ retry }`.

### Pitfall 8: `centerOnLayout` can auto-fit again after a large result change

**What goes wrong:** User pans/zooms during Compare, then a much larger/smaller result causes the canvas to re-center anyway.
**Why it happens:** `JSONCrack` auto-fits on first layout and when layout area changes by more than 70% (`[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:315-325]`: `const shouldAutoFit = centerOnLayout && (isFirstAutoFit || hasLargeLayoutChange);`).
**How to avoid:** Implement the Compare-start reset explicitly; if browser regression with very different graphs shows auto-fit overriding D-16, add a narrow one-shot suppression/disable after the initial layout rather than remounting.
**Warning signs:** D-16 browser check fails only when old and new graph layouts differ dramatically.

### Pitfall 9: Stage messages never reach the reducer

**What goes wrong:** Compare text stays `Parsing Before JSON...` during all stages, or stage text is wrong when timeout occurs.
**Why it happens:** Runtime handles `stage` only by calling `armTimeout` (`[VERIFIED: apps/www/src/features/diff/runtime.ts:115-118]`); the hook never dispatches `stage-changed` (`[VERIFIED: apps/www/src/features/diff/useDiffComparison.ts:64-114]`).
**How to avoid:** Add `onStage` to `DiffRuntimeOptions`, guard with `runIdRef`, and dispatch `stage-changed` only for the active run.
**Warning signs:** `data-stage` remains `before` until final outcome; stage label tests fail.

### Pitfall 10: File failure leaves stale text/name or wipes the other side

**What goes wrong:** Selecting a `.txt` file after a parse error leaves the old JSON visible or removes the other side's error.
**Why it happens:** Current `file-error` sets one `error` and does not clear side text/name (`[VERIFIED: apps/www/src/features/diff/state.ts:100-106]`).
**How to avoid:** Clear only that side's text/name, set only that side's file error, preserve the other side error, and keep old model/summary; use exact file error messages from `useDiffComparison.ts:37,57`.
**Warning signs:** D-11/D-12 browser or reducer checks fail.

### Pitfall 11: ARIA linkage missing despite visible error

**What goes wrong:** Screen reader users hear no association between the textarea and its error, or both errors are merged into one alert.
**Why it happens:** `DiffInputPanel` currently renders the error with `role="alert"` but does not set `aria-invalid` or `aria-describedby` (`[VERIFIED: apps/www/src/features/diff/DiffInputPanel.tsx:76-92]`).
**How to avoid:** Give each error a stable `${side}-error` id, set `aria-invalid="true"` and `aria-describedby` on the matching textarea, and keep the two error regions separate (D-09; UI-SPEC lines 180-181).
**Warning signs:** DOM snapshot shows no `aria-describedby` on the invalid textarea or only one merged alert.

### Pitfall 12: Node test seams are blocked by module/worker assumptions

**What goes wrong:** Test imports fail with `self is not defined`, module-type warnings are treated as failures, or tests import an unbuilt package.
**Why it happens:** `diff.worker.ts` references `self` at module top (`[VERIFIED: apps/www/src/features/diff/diff.worker.ts:4-9]`); `jsoncrack-react/diff` resolves to `dist/diff.js` (`[VERIFIED: packages/jsoncrack-react/package.json:24-33]`); app `.ts` files produce Node's `MODULE_TYPELESS_PACKAGE_JSON` warning but still execute in Node 24.
**How to avoid:** Guard `self` registration or extract a pure worker handler; build `jsoncrack-react` before worker tests; keep TypeScript erasable (interfaces/types/`import type`, no enums/namespaces); treat the module-type warning as non-failing.
**Warning signs:** `ReferenceError: self is not defined`; `Cannot find module .../dist/diff.js`; tests fail only on a fresh checkout.

## Code Examples

> **Provenance note:** Existing symbols, file messages, badge labels, and copy strings are quoted from the referenced files/spec. Proposed refactor names in these skeletons (`sideErrors`, `runtimeError`, `parse-errors`, `onStage`) are recommendations, not existing repository values; the planner may rename them provided the locked behavior and exact UI copy remain unchanged.

### Worker handler with independent dual parse errors

```ts
// Source: current diff.worker.ts contract + CR-01 D-06/D-12; proposed refactor shape.
import { compareJsonValues, parseStrictJson } from "jsoncrack-react/diff";
import type { DiffSide, DiffWorkerRequest, DiffWorkerResponse } from "./types";

export const handleDiffWorkerRequest = (
  request: DiffWorkerRequest,
  post: (message: DiffWorkerResponse) => void
): void => {
  if (request.type !== "compare") return;

  const before = parseStrictJson(request.beforeText);
  post({ type: "stage", stage: "after" });
  const after = parseStrictJson(request.afterText);

  const errors: Partial<Record<DiffSide, string>> = {};
  if (!before.ok) errors.before = before.error;
  if (!after.ok) errors.after = after.error;

  if (!before.ok || !after.ok) {
    post({ type: "parse-errors", errors });
    return;
  }

  post({ type: "stage", stage: "diff" });
  try {
    post({ type: "result", model: compareJsonValues(before.value, after.value) });
  } catch (error) {
    post({
      type: "diff-error",
      message: error instanceof Error ? error.message : "Unable to calculate differences.",
    });
  }
};
```

Posting `stage: "after"` before parsing After is important: the runtime re-arms the 10,000ms watchdog per stage (`[VERIFIED: apps/www/src/features/diff/runtime.ts:103-108,115-118]`). Guard `self` registration if the handler remains in `diff.worker.ts`, so Node tests can import it without stubbing a worker global:

```ts
// Source: current diff.worker.ts self registration; proposed guard for Node seam.
if (typeof self !== "undefined") {
  const scope = self as unknown as DiffWorkerScope;
  scope.onmessage = event =>
    handleDiffWorkerRequest(event.data, message => scope.postMessage(message));
}
```

### State shape and atomic reducer transitions

```ts
// Source: current types.ts/state.ts; proposed per-side + runtime separation.
export type DiffWorkerResponse =
  | { type: "stage"; stage: "after" | "diff" }
  | { type: "result"; model: DiffModel }
  | { type: "parse-errors"; errors: Partial<Record<DiffSide, string>> }
  | { type: "diff-error"; message: string };

export type DiffSideError =
  | { kind: "file"; message: string }
  | { kind: "parse"; message: string }
  | { kind: "parse-timeout"; message: string };

export type DiffRuntimeError =
  | { kind: "diff"; message: string }
  | { kind: "diff-timeout"; message: string };

export interface DiffComparisonState {
  // Existing text/file/status/stage/model/limit fields remain.
  sideErrors: Record<DiffSide, DiffSideError | null>;
  runtimeError: DiffRuntimeError | null;
}

// Representative transitions inside diffComparisonReducer:
case "started":
  return {
    ...state,
    status: "running",
    stage: "before",
    sideErrors: { before: null, after: null },
    runtimeError: null,
    limit: null,
  };

case "text-changed":
  return action.side === "before"
    ? { ...state, beforeText: action.text, beforeFileName: null }
    : { ...state, afterText: action.text, afterFileName: null };

case "parse-errors":
  return {
    ...state,
    status: "error",
    stage: null,
    sideErrors: {
      before: action.errors.before ? { kind: "parse", message: action.errors.before } : null,
      after: action.errors.after ? { kind: "parse", message: action.errors.after } : null,
    },
    runtimeError: null,
    limit: null,
  };

case "file-error":
  return {
    ...state,
    status: "error",
    stage: null,
    sideErrors: {
      ...state.sideErrors,
      [action.side]: { kind: "file", message: action.message },
    },
    beforeText: action.side === "before" ? "" : state.beforeText,
    beforeFileName: action.side === "before" ? null : state.beforeFileName,
    afterText: action.side === "after" ? "" : state.afterText,
    afterFileName: action.side === "after" ? null : state.afterFileName,
  };
```

The existing `started` transition already preserves `model` while clearing its old error (`[VERIFIED: apps/www/src/features/diff/state.ts:107-114]`); the refactor must keep that property and add explicit clearing of both side errors and runtime error.

### Runtime stage forwarding and multi-side outcome

```ts
// Source: current runtime.ts injection seam; proposed stage/outcome extension.
export type DiffRuntimeOutcome =
  | { kind: "result"; model: DiffModel }
  | { kind: "parse-errors"; errors: Partial<Record<DiffSide, string>> }
  | { kind: "timeout"; stage: DiffStage; message: string }
  | { kind: "diff-error"; message: string }
  | { kind: "cancelled" };

export interface DiffRuntimeOptions {
  createWorker?: () => DiffWorkerLike;
  timers?: DiffTimerApi;
  timeoutMs?: number;
  onStage?: (stage: "after" | "diff") => void;
}

worker.onmessage = event => {
  if (settled) return;
  const response = event.data;

  if (response.type === "stage") {
    armTimeout(response.stage);
    options.onStage?.(response.stage);
    return;
  }

  if (response.type === "parse-errors") {
    finish({ kind: "parse-errors", errors: response.errors });
    return;
  }
  // result / diff-error handling remains as today.
};
```

The hook must guard stage callbacks with `runIdRef.current === runId` and dispatch only `{ type: "stage-changed", stage }`; `started` sets `before` locally, while the worker advances to `after` and `diff` (`[VERIFIED: apps/www/src/features/diff/state.ts:115-119]` already has `stage-changed`).

### Pure stale/badge selectors (Node-testable, no JSX)

```ts
// Source: UI-SPEC copy contract and CR-01 D-08/D-10; proposed pure selectors.
export const STALE_RESULT_NOTICE = "Last valid result (current input is invalid)";

const isInvalidInputError = (error: DiffSideError | null): boolean =>
  error?.kind === "parse" || error?.kind === "file";

export const getStaleNotice = (state: DiffComparisonState): string | null =>
  state.model &&
  (isInvalidInputError(state.sideErrors.before) ||
    isInvalidInputError(state.sideErrors.after))
    ? STALE_RESULT_NOTICE
    : null;

export const getBadge = (state: DiffComparisonState) => {
  if (state.limit) return { label: "Node limit exceeded", tone: "error" as const };
  if (state.status === "running") return { label: "Comparing", tone: "running" as const };
  if (
    isInvalidInputError(state.sideErrors.before) ||
    isInvalidInputError(state.sideErrors.after)
  ) {
    return { label: "Invalid JSON", tone: "error" as const };
  }
  if (
    state.runtimeError ||
    state.sideErrors.before?.kind === "parse-timeout" ||
    state.sideErrors.after?.kind === "parse-timeout"
  ) {
    return { label: "Failed", tone: "error" as const };
  }
  if (state.model) {
    return {
      label: state.model.summary.total === 0 ? "No differences" : "Ready",
      tone: "success" as const,
    };
  }
  return { label: "Idle", tone: "idle" as const };
};
```

These labels and copy are locked by the approved UI contract (`[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:118-133]`: badge values `Idle`, `Comparing`, `Ready`, `No differences`, `Invalid JSON`, `Failed`, `Node limit exceeded`; stale copy exactly `Last valid result (current input is invalid)`; empty-state title `No comparison result`).

### Per-side ARIA linkage in `DiffInputPanel`

```tsx
// Source: current DiffInputPanel.tsx + UI-SPEC ARIA contract.
const errorId = `${side}-error`;

<JsonTextarea
  id={`${side}-json`}
  aria-label={`${label} JSON input`}
  aria-invalid={errorMessage ? true : undefined}
  aria-describedby={errorMessage ? errorId : undefined}
  data-testid={`${side}-input`}
  value={value}
  disabled={disabled}
  onChange={event => onChange(event.currentTarget.value)}
/>

{errorMessage ? (
  <FieldError id={errorId} role="alert" data-testid={`${side}-error`}>
    <ErrorTitle>{label} input error</ErrorTitle>
    <span>{errorMessage}</span>
    {errorKind === "parse" ? <span>Fix this input and select Compare again.</span> : null}
  </FieldError>
) : null}
```

The error text must be the raw parser message with no added prefix, or the exact file message (`[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:125-132]`: parse-error recovery prompt `Fix this input and select Compare again.`; file messages `Only .json files are supported. Choose a local JSON file.` and `The selected file could not be read. Please choose the file again.`). For file errors, the actionable file sentence can stand alone and the recovery prompt need not be repeated. Because `DiffInputPanel` currently accepts only `errorMessage: string | null` (`[VERIFIED: apps/www/src/features/diff/DiffInputPanel.tsx:19-28]`: `errorMessage: string | null;`), pass `errorKind` or the per-side error object so a parse error can render the prompt without duplicating it after a file error. The UI-SPEC also requires `role="status"` for the stale notice and `role="alert"` per side (`[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:180-182]`).

### One-shot viewport reset through `onViewportCreate`

```tsx
// Source: JSONCrackComponent centerView/onViewportCreate + DiffResult dynamic wrapper.
import type { ViewPort } from "react-zoomable-ui";

const canvasRef = React.useRef<HTMLDivElement>(null);
const viewportRef = React.useRef<ViewPort | null>(null);
const resetPendingRef = React.useRef(false);

const centerView = React.useCallback(() => {
  const viewport = viewportRef.current;
  const canvas = canvasRef.current?.querySelector(".jsoncrack-canvas") as HTMLElement | null;
  if (!viewport || !canvas) return;
  viewport.updateContainerSize();
  viewport.camera?.centerFitElementIntoView(canvas);
  resetPendingRef.current = false;
}, []);

React.useEffect(() => {
  resetPendingRef.current = true;
  centerView();
}, [resetViewportToken, centerView]);

<CanvasFrame ref={canvasRef}>
  <DiffGraph
    model={model}
    onlyChanges={onlyChanges}
    maxRenderableNodes={maxRenderableNodes}
    theme="light"
    layoutDirection="RIGHT"
    showGrid
    centerOnLayout
    onViewportCreate={viewport => {
      viewportRef.current = viewport;
      if (resetPendingRef.current) centerView();
    }}
    style={{ height: "100%" }}
  />
</CanvasFrame>
```

The selector `.jsoncrack-canvas` and the `updateContainerSize`/`centerFitElementIntoView` calls match the existing internal `centerView` implementation (`[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136]`), while `DiffGraph` already forwards `onViewportCreate` (`[VERIFIED: packages/jsoncrack-react/src/components/DiffGraph.tsx:25,74]`).

### Node 24 test skeleton with injected worker and timers

```js
// Source: existing node:test style + runtime injection seam; Node 24 type stripping verified.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  diffComparisonReducer,
  initialDiffComparisonState,
} from "../src/features/diff/state.ts";
import { runDiffComparison } from "../src/features/diff/runtime.ts";

test("parse errors on both sides keep the previous model and exact stale notice", () => {
  let state = {
    ...initialDiffComparisonState,
    status: "success",
    model: fixtureModel,
  };
  state = diffComparisonReducer(state, {
    type: "parse-errors",
    errors: { before: "bad before", after: "bad after" },
  });
  assert.deepEqual(state.sideErrors.before, { kind: "parse", message: "bad before" });
  assert.deepEqual(state.sideErrors.after, { kind: "parse", message: "bad after" });
  assert.equal(state.model, fixtureModel);
  assert.equal(getStaleNotice(state), "Last valid result (current input is invalid)");
});
```

For runtime tests, use a fake worker plus a fake timer map; advance to `9_999` to assert no timeout and to `10_000` to assert the exact stage timeout message before invoking the handler. The existing timeout messages are `Before JSON parsing timed out after 10 seconds.`, `After JSON parsing timed out after 10 seconds.`, and `Diff calculation timed out after 10 seconds.` (`[VERIFIED: apps/www/src/features/diff/runtime.ts:44-54]`).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single `DiffError` slot for all errors | Per-side input error map + separate runtime error | CR-01 phase | Makes dual parse errors and parse + file error coexistence possible. |
| Worker early-returns on first parse failure | Parse both texts and return both errors | CR-01 phase | Satisfies D-06 and AC-CR01-2 without extra passes. |
| Any model + error renders generic stale notice | Predicate on `model` + `parse`/`file` error and exact copy | CR-01 phase | Prevents stale notice on diff/timeout/limit failures and matches AC-CR01. |
| `viewMode`/`onlyChanges` local to `DiffResult` | Controlled by page/hook and reset on Compare start | CR-01 phase | Enables D-15/D-16 reset timing and in-run persistence. |
| Ref-based graph control through `next/dynamic` | `onViewportCreate` callback + explicit local reset | Phase 1 investigation | Avoids silent no-op refs in Next 16; preserves viewport interaction. |
| Jest/Vitest/Testing Library expectation | Node 24 `node:test` + `node:assert/strict` pure seams; browser regression for DOM | Repository baseline | No new dependencies; deterministic worker/timer tests. |

**Deprecated/outdated:**
- Do not add shadcn/Tailwind or migrate the Mantine/styled-components UI (`[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:23-29]`).
- Do not add Jest/Vitest/Testing Library or a Playwright Test dependency for this phase (D-17/D-18; package manifests contain no such test runner).
- Do not use `next/dynamic` refs for graph viewport control; the Next 16 loader only exposes its own retry handle.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | **[ASSUMED]** Placing new `.mjs` tests under `apps/www/test/` will not affect `next build`/`www` lint because the current config includes only `src`/`next-env.d.ts` and lint targets `src`; this is inferred from config, not yet exercised with committed tests. | Architecture Patterns / Validation Architecture | Low — tests may need relocation or a separate tsconfig/lint exclusion. |

**If this table is empty:** Not applicable; A1 is the only unexercised placement assumption. All other claims were verified from repository files/probes or cited from the approved specs.

## Open Questions (RESOLVED)

1. **Does `centerOnLayout` auto-fit override D-16 on very different graphs?** (RESOLVED)
   - What we know: `JSONCrack` auto-fits on first layout and when layout area changes by more than 70% (`[VERIFIED: packages/jsoncrack-react/src/JSONCrackComponent.tsx:299-331]`).
   - What's unclear: Whether the Phase 1 browser test will exercise a sufficiently large layout change while the user pans/zooms during Compare.
   - Resolution: Suppress the large-layout auto-fit inside the diff feature without modifying the shared renderer. `DiffPage` records the model present when Compare starts; `DiffResult` passes `centerOnLayout={!(compareStartModel !== null && state.model !== compareStartModel)}` to `DiffGraph`. The first result still auto-fits its initial layout, a Compare-start Canvas remount still centers once, and any result arriving after a comparison that started with an existing model disables the >70% auto-fit so in-run pan/zoom survives (D-16). Browser regression uses two materially different graphs and pans/zooms during Compare, asserting the viewport transform survives. Encoded in `01-01-PLAN.md` Task 2 and `01-02-PLAN.md` Task 2.

2. **How should a prior runtime error interact with a later file selection error before Compare?** (RESOLVED)
   - What we know: UI-SPEC says existing side errors, global errors, and stale notice remain visible during editing until Compare; it specifies combined side error + file error but not runtime error + file error (`[VERIFIED: .planning/phases/01-cr-01/01-UI-SPEC.md:138-145]`).
   - What's unclear: Whether the badge should prioritize `Invalid JSON` over `Failed` when both slots are non-null.
   - Resolution: Preserve both slots until Compare, use deterministic priority `Node limit exceeded` > `Comparing` > `Invalid JSON` > `Failed` > `Ready/No differences` > `Idle`, and derive the stale notice only from `model` + invalid side error. This keeps state lossless under D-01/D-02. Encoded in `01-01-PLAN.md` selectors/truths.

3. **Should Phase 1 add CI/test scripts for the new Node tests?** (RESOLVED)
   - What we know: No root/package `test` script or Turbo `test` task exists; CI runs only lint and build (`[VERIFIED: .planning/codebase/TESTING.md:40-42]` documents no `test`/`test:*` script and no `test` task; `[VERIFIED: turbo.json:1-35]`; `[VERIFIED: .github/workflows/pull-request.yml:52-56]`).
   - What's unclear: Whether the user wants CI scope expanded in this phase.
   - Resolution: Do not expand CI scope in Phase 1. Keep the new tests as direct `node --test` commands in the plan gates and add no root/package test script or third-party runner; CI wiring, if wanted later, is a separate change. Encoded in `01-01-PLAN.md` and `01-02-PLAN.md` verification commands.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Tests, Next build, runtime probes | ✓ | `v24.22.0` | — |
| `corepack` | Accessing the pinned pnpm package manager | ✓ | `10.20.0` | — |
| `pnpm` on `PATH` | `pnpm turbo run lint/build` and Turbo subprocess lookup | ✗ | — | `corepack pnpm` works for direct scripts; Turbo requires a `pnpm` binary on PATH. Use a `/tmp` shim or `corepack enable` before invoking Turbo. |
| `jsoncrack-react` built output | Worker imports `jsoncrack-react/diff` -> `dist/diff.js` | ✓ after build | workspace `1.0.0` | `corepack pnpm --filter jsoncrack-react build` |
| `apps/www` dev server | Browser AC checks | ✓ (ready to run) | Next `16.1.6` | `corepack pnpm dev:www` or Turbo dev with pnpm on PATH |
| Playwright MCP browser tools | Browser AC-CR01/AC-010/S-01 checks | ✓ in harness | — | Manual browser check if MCP unavailable |
| `rg` | Optional code search | ✗ | — | `grep`/`find` (not required for product) |
| Context7 / external doc providers | Optional external research | ✗ (not installed/configured) | — | Local specs and source files are authoritative for this phase |

**Missing dependencies with no fallback:** none blocking execution.

**Missing dependencies with fallback:**
- `pnpm` is not on `PATH` in the current shell; direct package scripts work through `corepack pnpm`, while Turbo needs a `pnpm` executable. Verified working fallback for this environment:

```bash
mkdir -p /tmp/cr01-bin
printf '#!/bin/sh\nexec corepack pnpm "$@"\n' > /tmp/cr01-bin/pnpm
chmod +x /tmp/cr01-bin/pnpm
PATH="/tmp/cr01-bin:$PATH" pnpm turbo run lint
PATH="/tmp/cr01-bin:$PATH" pnpm turbo run build
```

- `rg` is absent; use `grep`/`find` during implementation if searching. Context7 is not configured; no external documentation fetch is needed because the approved specs and source are present and authoritative.

**Project instruction/probe note:** Neither `AGENTS.md` nor `.codex/AGENTS.md` exists (`[VERIFIED: filesystem probe, 2026-12-27]`). `command -v pnpm`, `command -v rg`, and `command -v ctx7` returned no path; `node --version` returned `v24.22.0`; `corepack pnpm --version` returned `10.20.0`. Init JSON reported `brave_search: false`, `firecrawl: false`, and `exa_search: false`.

## Validation Architecture

`workflow.nyquist_validation` is enabled (`[VERIFIED: gsd-tools config-get workflow.nyquist_validation --raw]` returned `true`; `.planning/config.json` is absent, so the default is active).

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Node.js `v24.22.0` built-in `node:test` + `node:assert/strict` |
| Config file | none — direct file invocation; no Jest/Vitest/Playwright Test dependency |
| Quick run command | `node --test apps/www/test/diff-state.test.mjs` (after `corepack pnpm --filter jsoncrack-react build`) |
| Full suite command | Build `jsoncrack-react`, then `node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs packages/jsoncrack-react/test/diff-model.test.mjs`; then `node packages/jsoncrack-react/scripts/check-diff.ts`, `pnpm turbo run lint`, `pnpm turbo run build` |

**Command aliases for the requirement map below:**

- `STATE`: `node --test apps/www/test/diff-state.test.mjs`
- `RUNTIME`: `node --test apps/www/test/diff-runtime.test.mjs`
- `WORKER`: `node --test apps/www/test/diff-worker.test.mjs`
- `MODEL`: `node --test packages/jsoncrack-react/test/diff-model.test.mjs`
- `CHECK`: `node packages/jsoncrack-react/scripts/check-diff.ts`
- `BROWSER`: Playwright MCP/manual check of `docs/specs/ACCEPTANCE.md` on `/diff`

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| REQ-001 | Compare two JSON documents | Unit + browser | `MODEL`; `BROWSER` AC-001 | ✅ `diff-model.test.mjs` |
| REQ-002 | Text and local file inputs on both sides | Unit + browser | `STATE`; `BROWSER` AC-002 | ❌ `diff-state.test.mjs` Wave 0 |
| REQ-003 | Reject non-JSON formats | Unit + browser | `CHECK`; `BROWSER` AC-002 | ✅ `check-diff.ts` |
| REQ-004 | Ignore formatting whitespace, preserve string content | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-005 | Ignore object key order at every level | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-006 | Strict JSON type comparison | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-007 | JavaScript numeric equality semantics | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-008 | Array comparison by index, no movement alignment | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-009 | Default merged graph, four diff states, no mutation | Unit + browser | `CHECK`; `BROWSER` AC-011~AC-013 | ✅ `check-diff.ts` |
| REQ-010 | Removed nodes retain old values | Unit + browser | `MODEL`; `CHECK`; `BROWSER` AC-006/012/013 | ✅ existing tests |
| REQ-011 | Canvas default, Tree optional and read-only | Browser | `BROWSER` AC-011 | ✅ manual checklist |
| REQ-012 | Only changes default On, both views, node limit unaffected | Unit + browser | `CHECK`; `BROWSER` AC-015~AC-018 | ✅ existing tests |
| REQ-013 | Only changes keeps diff paths and necessary ancestors | Unit | `MODEL`; `CHECK` | ✅ existing tests |
| REQ-014 | Focus large data without bypassing limit | Unit + browser | `CHECK`; `BROWSER` AC-016~AC-018 | ✅ existing tests |
| REQ-015 | Limit counts full merged graph and hides results | Unit + browser | `STATE`; `CHECK`; `BROWSER` AC-017/018/024 | ❌ `diff-state.test.mjs` Wave 0 |
| REQ-016 | 10s parse timeout fails directly | Unit | `RUNTIME` (injected fake timers; 9,999/10,000) | ❌ `diff-runtime.test.mjs` Wave 0 |
| REQ-017 | 10s diff timeout fails without partial result | Unit | `RUNTIME` | ❌ `diff-runtime.test.mjs` Wave 0 |
| REQ-018 | Local browser computation, no server delegation | Static + browser | `CHECK`/static grep; `BROWSER` network observation | ✅ manual checklist |
| REQ-019 | JSON content not sent to analytics/server | Static + browser | static grep; `BROWSER` privacy sentinel AC-021 | ✅ manual checklist |
| REQ-020 | Reusable pure TypeScript diff module | Unit | `CHECK` React-free export check | ✅ `check-diff.ts` |
| REQ-023 | Visual semantics, edge status, legend, non-clickable Diff canvas | Unit + browser | `CHECK`; `BROWSER` AC-012/014 | ✅ existing tests |
| REQ-028 | Side-by-side inputs, tree mirrors color/value semantics | Browser | `BROWSER` AC-011/013 | ✅ manual checklist |
| REQ-029 | Diff views read-only; `/editor` unaffected | Browser | `BROWSER` AC-014/024 + `/editor` regression | ✅ manual checklist |
| REQ-030 | Strict JSON, duplicate-key last value, no diff on parse failure | Unit + browser | `MODEL`; `WORKER`; `BROWSER` AC-003/010 | ❌ `diff-worker.test.mjs` Wave 0 |
| REQ-031 | Scalar `===` semantics, no comparison toggle | Unit | `MODEL` | ✅ `diff-model.test.mjs` |
| REQ-032 | No storage; refresh returns to defaults | Browser + static | static grep; `BROWSER` AC-022 refresh/storage check | ✅ manual checklist |
| REQ-033 | No abort/partial/retry; errors/timeouts fail directly | Unit + browser | `RUNTIME`; `STATE`; `BROWSER` AC-010/019/020 | ❌ new Wave 0 tests for timeout/cancel |
| REQ-CR01 | Preserve old result, dual errors, clean recovery, first-error empty state | Unit + browser | `STATE`; `RUNTIME`; `WORKER`; `BROWSER` AC-CR01-1~AC-CR01-4 | ❌ new Wave 0 tests; browser checklist |

### Sampling Rate

- **Per task commit:** Run the targeted new test file (`STATE`, `RUNTIME`, or `WORKER`) plus `MODEL` if shared package code changed.
- **Per wave merge:** Run `STATE`, `RUNTIME`, `WORKER`, `MODEL`, `CHECK`, and `pnpm turbo run lint` (using the pnpm-on-PATH fallback if needed).
- **Phase gate:** Run full Node suite, `check-diff.ts`, `pnpm turbo run lint`, `pnpm turbo run build`, and browser regression for `AC-CR01-1`~`AC-CR01-4`, `AC-010`, `S-01`, privacy/storage, and `/editor`.

### Wave 0 Gaps

- [ ] `apps/www/test/diff-state.test.mjs` — reducer transitions: input edits preserve errors/model, `started` clears errors but keeps model, dual parse errors, file errors clear only one side, double-side recovery, stale/badge conditions, node-limit clearing, parse-timeout/diff-error no stale.
- [ ] `apps/www/test/diff-runtime.test.mjs` — fake worker + fake timers: stage callback, 9,999ms vs 10,000ms timeouts, dual parse outcome, worker startup/postMessage failures, cancel and late-message ignore.
- [ ] `apps/www/test/diff-worker.test.mjs` — pure worker handler: both invalid sides produce both errors; one invalid side reports only that side; stage order; successful result; diff error fallback.
- [ ] Browser checklist — `pnpm dev:www`, `/diff`, exact AC-CR01 sequence, AC-010, S-01 360px, privacy sentinel, storage refresh check, `/editor` regression.
- [ ] No framework install needed: Node 24 `node:test` is already available; no `test` script/Turbo task exists, so direct commands are the minimal change. If a single command is desired, add a root script without adding a dependency, but do not replace existing lint/build entrypoints.

### Browser Regression Sequence (must stay in scope)

- `AC-CR01-1`: inline Before `{"n":1}` / After `{"n":2}` -> Compare -> After `{` -> Compare: After error only, old graph/summary (`/n` `1 → 2`, total `1`), exact stale notice (D-10; `[CITED: docs/specs/ACCEPTANCE.md:138-147]`).
- `AC-CR01-2`: Before `{` -> Compare, then After `{"n":2}` -> Compare: both errors first, then After error disappears while Before error and stale notice remain (same page; `[CITED: docs/specs/ACCEPTANCE.md:149-159]`).
- `AC-CR01-3`: Before `{"n":2}` -> Compare: total `0`, both errors and stale notice disappear, new result shown (`[CITED: docs/specs/ACCEPTANCE.md:161-169]`).
- `AC-CR01-4`: fresh page Before `{"n":1}` / After `{` -> Compare: After error only, empty state `No comparison result`, no stale notice or old graph (`[CITED: docs/specs/ACCEPTANCE.md:171-179]`).
- `AC-010`: first-error and recovery scenarios with `valid-*`/`invalid-*` fixtures (`[CITED: docs/specs/ACCEPTANCE.md:121-132]`).
- `S-01`: 360px viewport with `nested-*` and invalid/valid inputs; no horizontal clipping, all states readable without color alone (`[CITED: docs/specs/ACCEPTANCE.md:389-399]`).
- Also verify `/editor` with `same.json` and node-limit fixtures per PLAN §6.3, local network sentinel, and refresh clearing Diff state.

## Security Domain

`security_enforcement` is not explicitly disabled, so this section is included. The Diff feature is a local browser tool with no server API or authentication surface; its primary risks are resource exhaustion, accidental content exfiltration, and unsafe rendering of parser/file text.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No accounts or server authentication in `/diff`. |
| V3 Session Management | No | No session tokens; all Diff state is memory-only (REQ-032). |
| V4 Access Control | No | No protected server resources; local file selection is user-initiated. |
| V5 Input Validation | Yes | Strict `parseStrictJson` in worker; `.json` extension check; file read error handling; raw parser errors rendered as text. |
| V6 Cryptography | No | No cryptographic feature added or changed. |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Maliciously large/deep JSON causing CPU/memory exhaustion | Denial of Service | Parse/diff in local Web Worker; 10,000ms per-stage watchdog terminates worker; node limit checked on full merged graph before filtering. |
| JSON/filename content sent to server or analytics | Information Disclosure | No fetch/analytics/storage calls in diff feature; browser network/sentinel regression; local Worker only. |
| Parser/file error text interpreted as HTML | Tampering / XSS | Render messages as React text nodes; never use `dangerouslySetInnerHTML` in diff UI; preserve raw parser text only as text. |
| Malformed or stale worker responses committing after cancel | Tampering / Repudiation | Typed request/response protocol; settle-once guard; terminate worker; cancel/run-id checks and ignore late messages. |
| Node-limit bypass through Only changes | Tampering / Resource Exhaustion | Count nodes on full merged graph before `filterDiffGraph`; keep limit check in hook; browser AC-017/018. |
| Sensitive Diff state persisted across refresh | Information Disclosure | Keep inputs/results/view/Only changes in component memory; no local/session storage; refresh check. |

## Sources

### Primary (HIGH confidence)

- `.planning/phases/01-cr-01/01-CONTEXT.md` — locked decisions D-01~D-19 and discretion/deferred scope.
- `.planning/phases/01-cr-01/01-UI-SPEC.md` — exact copy, state matrix, ARIA, responsive and interaction contract.
- `docs/specs/SPEC.md` §2.4–2.5 (`lines 54-71`) — approved layout, view, parsing, and CR-01 rules.
- `docs/specs/ACCEPTANCE.md` §2.1/§2.1.1/§5 (`lines 121-179`, `389-399`) — AC-010, AC-CR01-1~4, S-01.
- `docs/specs/PLAN.md` §4.4–4.6, §5, §6.2–6.3, §8 (`lines 85-115`, `138-176`, `195-230`) — implementation boundaries, regression commands, known gaps.
- `apps/www/src/features/diff/types.ts`, `state.ts`, `messages.ts`, `diff.worker.ts`, `runtime.ts`, `useDiffComparison.ts`, `DiffPage.tsx`, `DiffInputPanel.tsx`, `DiffResult.tsx`.
- `packages/jsoncrack-react/src/diff/parser.ts`, `diff/index.ts`, `components/DiffGraph.tsx`, `JSONCrackComponent.tsx`.
- `packages/jsoncrack-react/test/diff-model.test.mjs`, `packages/jsoncrack-react/scripts/check-diff.ts`.
- `package.json`, `apps/www/package.json`, `packages/jsoncrack-react/package.json`, `apps/www/tsconfig.json`, `apps/www/next.config.js`, `turbo.json`.
- Node 24 probes on 2026-12-27: `node --test --test-isolation=none packages/jsoncrack-react/test/diff-model.test.mjs` (`11 pass`), `node packages/jsoncrack-react/scripts/check-diff.ts` (`All 13 check-diff groups passed.`), direct imports of `state.ts`/`runtime.ts`/`diff.worker.ts`, Turbo lint/build via pnpm shim.
- `apps/www/node_modules/next/dist/shared/lib/loadable.shared-runtime.js:109-136` — verified Next 16 dynamic ref behavior.

### Secondary (MEDIUM confidence)

- `.planning/codebase/TESTING.md`, `.planning/codebase/CONVENTIONS.md`, `.planning/codebase/CONCERNS.md` — repository test/code conventions and known baseline gaps.
- `apps/www/src/features/editor/views/GraphView/stores/useGraph.ts:51-58` — existing viewport centering pattern (context only; not a Diff dependency).

### Tertiary (LOW confidence)

- None. External web documentation providers were unavailable/disabled in this session; no training-only or web-search-only package claims are used.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions and scripts read from manifests; Node 24 tests and workspace lint/build executed.
- Architecture: HIGH — current state, worker, runtime, graph, and UI contracts read directly; exact gaps identified with line ranges.
- Pitfalls: HIGH — gaps are confirmed in existing source and acceptance/spec documents; main residual risk is viewport auto-fit timing in browser.

**Research date:** 2026-12-27
**Valid until:** 2027-01-26 (30 days; stable repository/spec-driven phase)
