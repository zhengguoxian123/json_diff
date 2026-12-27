---
phase: "1"
slug: "cr-01"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-27"
revised: "2026-12-27"
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> 本次修订按“测试先行”重排验证顺序：先写测试（预期红灯），再实现功能并转绿；同时逐条复核 `docs/specs/ACCEPTANCE.md` 与现有 `packages/jsoncrack-react/test/diff-model.test.mjs`、`packages/jsoncrack-react/scripts/check-diff.ts` 的覆盖，区分已有测试、需补测试和人工验收。逐条 AC 对照表见 `CH06_QUALITY_REPORT.md` §3。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js `v24.22.0` built-in `node:test` + `node:assert/strict` |
| **Config file** | none — direct file invocation; no Jest/Vitest/Playwright Test dependency |
| **Quick run command** | `corepack pnpm --filter jsoncrack-react build && node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs` |
| **Full suite command** | `corepack pnpm --filter jsoncrack-react build && node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs apps/www/test/diff-contract.test.mjs packages/jsoncrack-react/test/diff-model.test.mjs && node packages/jsoncrack-react/scripts/check-diff.ts` |
| **Estimated runtime** | ~120 seconds for Node tests + check-diff; separate lint/build and browser phases |

Existing test assets (keep running, do not replace):

- `packages/jsoncrack-react/test/diff-model.test.mjs` — 11 个 `node:test` 用例，覆盖模型层面的空白/键序/类型/标量/数组/整容器/重复键/严格 JSON/不可变性和大文件可见路径。
- `packages/jsoncrack-react/scripts/check-diff.ts` — 13 组断言，覆盖共享模块构建产物与导出、图映射、视觉状态数据、边状态、节点上限、严格 JSON 和不支持格式。
- `archive/json-diff-ai-sessions/evidence/diff-runtime-check.mjs` — 历史归档证据，不计入当前阶段门；其超时覆盖由新增 `diff-runtime.test.mjs` 正式替代。

New test assets (write before implementation):

- `apps/www/test/diff-state.test.mjs` — reducer/选择器测试，先于核心实现编写。
- `apps/www/test/diff-runtime.test.mjs` — 假 Worker/假计时器运行时测试，先于核心实现编写。
- `apps/www/test/diff-worker.test.mjs` — 纯 Worker 处理器测试，先于核心实现编写。
- `apps/www/test/diff-contract.test.mjs` — 静态契约测试（隐私/存储、共享模块边界、ARIA/旧结果/重置接线、360px 换行），先于样式修改编写。

---

## Test-First Gates

| Gate | Plan task | Expected state | Exit criterion |
|---|---|---|---|
| G1 核心测试红灯 | `01-01-T1` | 测试文件已创建，因目标导出/新契约未实现而失败 | 失败原因指向缺失导出/契约，而非语法或夹具路径错误；生产代码未修改 |
| G2 核心测试转绿 | `01-01-T2` | `diff-state`、`diff-runtime`、`diff-worker` 全部通过 | 三个测试文件均 `fail 0` |
| G3 UI 接线编译 | `01-01-T3` | UI 消费者接入新契约 | 三个 Node 测试 + `www` lint 退出 0 |
| G4 静态契约红灯 | `01-02-T1` | `diff-contract.test.mjs` 已创建，样式断言因 `styles.ts` 缺少 360px 规则而失败 | 失败原因与缺失样式规则一致；生产代码未修改 |
| G5 完整验收转绿 | `01-02-T2` | 样式完成、全部自动化通过、浏览器清单完成 | Node 全套 + `check-diff.ts` + Turbo lint/build 全绿；逐条 AC 有观察记录 |

---

## Sampling Rate

- **After `01-01-T1`:** Run the three new Node test files and record expected red (G1); 已确认不暂停，继续执行 `01-01-T2`。
- **After every implementation task (`01-01-T2`, `01-01-T3`):** Run the targeted new test files; include `packages/jsoncrack-react/test/diff-model.test.mjs` when shared diff code changes.
- **After `01-02-T1`:** Run `node --test --test-isolation=none apps/www/test/diff-contract.test.mjs` and record expected red for the 360px style assertions (G4); 已确认不暂停，继续执行 `01-02-T2`。
- **After `01-02-T2`:** Run the full Node suite and `check-diff.ts`, then `pnpm turbo run lint` and `pnpm turbo run build`, then execute the complete browser checklist.
- **Before `$gsd-verify-work`:** Full Node suite, `check-diff.ts`, lint, build, and browser regression must be green.
- **Max feedback latency:** 120 seconds for automated verification; browser regression runs at `01-02-T2` after UI and style changes, or after any wave that changes `/diff` UI behavior.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-T1 | 01 | 1 | REQ-CR01, REQ-002, REQ-015, REQ-016, REQ-017, REQ-030, REQ-033 | T-01-01 / T-01-03 / T-01-04 | 先写状态、运行时和 Worker 测试（预期红灯）；覆盖双侧解析错误、10s 看门狗、取消、只结算一次、旧结果提示与空状态选择器 | unit (test-first) | `node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs` | ✅ 已创建 | ✅ green |
| 01-01-T2 | 01 | 1 | REQ-CR01, REQ-015, REQ-016, REQ-017, REQ-030, REQ-033 | T-01-01 / T-01-03 / T-01-04 | 实现核心契约使测试转绿；节点上限清空可见结果；精确超时与关闭旧结果提示条件 | unit | `node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs` | ✅ 由 T1 创建 | ✅ green |
| 01-01-T3 | 01 | 1 | REQ-CR01, REQ-009, REQ-010, REQ-011, REQ-023, REQ-028, REQ-029, REQ-032 | T-01-02 / T-01-05 / T-01-06 | UI 接入双侧 ARIA、精确旧结果提示、Compare 重置、受控视图/过滤、D-16 `centerOnLayout` 抑制；无存储/网络 | unit + static + lint | `node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs && corepack pnpm --filter www lint` | ✅ 由 T1/T2 创建 | ✅ green |
| 01-02-T1 | 02 | 2 | REQ-018, REQ-019, REQ-020, REQ-029, REQ-032 | T-01-05 / T-01-06 | 先写静态契约测试：无网络/存储 API、共享模块无 React/DOM 依赖、关键 ARIA/旧结果/重置接线、360px 换行规则（样式断言预期红灯） | static (test-first) | `node --test --test-isolation=none apps/www/test/diff-contract.test.mjs` | ✅ 已创建 | ✅ green |
| 01-02-T2 | 02 | 2 | 全部 Approved REQ（28 条）与 S-01/S-02 | T-01-06 / T-01-07 | 360px 换行、无存储/网络、D-16 视口行为、节点上限、`/editor` 回归；逐条 AC 浏览器验收 | unit + static + build + browser | Full Node suite + `check-diff.ts` + Turbo lint + Turbo build + human-check | ✅ T1 创建 `diff-contract` | ✅ green |
| 01-regression-existing | n/a | n/a | 基线 REQ-001, REQ-003~REQ-014, REQ-018~REQ-023, REQ-028, REQ-031, REQ-032 | T-01-05 / T-01-06 | 原有模型/图/视觉状态/节点上限/React-free 导出保持通过；`/editor` 单 JSON 行为不变 | unit + static + browser | `node --test --test-isolation=none packages/jsoncrack-react/test/diff-model.test.mjs`; `node packages/jsoncrack-react/scripts/check-diff.ts`; browser checklist | ✅ existing | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Acceptance Coverage Classification

> 逐条 AC 的已有测试、待补测试和人工验收映射见 `CH06_QUALITY_REPORT.md` §3；这里给出分类汇总。

### 已有自动化测试（模型/图/构建产物层）

- `AC-001`、`AC-003`、`AC-004`、`AC-005`、`AC-006`、`AC-007`、`AC-008`、`AC-009`：由 `diff-model.test.mjs` 与 `check-diff.ts` 的对应夹具组覆盖。
- `AC-012`、`AC-013` 的数据部分（状态、旧/新值、边跟随子节点、可见路径）：由 `check-diff.ts` 的 visual-states/edge-state 组覆盖；颜色、图例渲染和树 UI 仍需人工验收。
- `AC-015`~`AC-018` 的模型/图部分（Only changes 可见路径、1999/2001 节点上限、removed `/1997`/`/1999`、过滤不能绕过上限）：由 `diff-model.test.mjs` 与 `check-diff.ts` 覆盖；实际 UI 渲染与视图切换仍需人工验收。
- `AC-023` 的构建产物部分（React-free `dist/diff.js`、多入口导出、包 exports）：由 `check-diff.ts` 第 1 组覆盖；源码依赖方向由新增 `diff-contract.test.mjs` 补充，最终仍需人工代码复核。

### 需要补充的自动化测试

- `AC-002`、`AC-010`、`AC-CR01-1`~`AC-CR01-4`、`AC-018`、`AC-019`、`AC-020`、`REQ-033`：由新增 `diff-state.test.mjs`、`diff-runtime.test.mjs`、`diff-worker.test.mjs` 覆盖状态、解析错误、超时、取消、只结算一次和选择器。
- `AC-002` 文件扩展名/文件错误接线、`AC-021`/`AC-022` 无网络/无存储、`AC-023` 共享模块源码边界、`S-01` 360px 换行规则：由新增 `diff-contract.test.mjs` 做静态防线。
- `AC-015` 的 Compare 重置接线（Canvas、Only changes On、`resetViewportToken`）：由 `diff-contract.test.mjs` 静态断言，`diff-state.test.mjs` 覆盖 Compare 状态迁移。

### 需要人工浏览器验收

- `AC-001`~`AC-009` 的界面可观察结果与 `AC-002` 两侧粘贴/文件选择/格式拒绝：以固定夹具在 `/diff` 逐项确认；模型层已有自动化测试。
- `AC-010`、`AC-CR01-1`~`AC-CR01-4`：完整浏览器序列、双侧错误、旧结果保留、恢复与首次空状态。
- `AC-011`~`AC-014`：1280×800 并排布局、默认 Canvas/Tree 可选、颜色/旧值/图例/边状态、双视图不可交互及 `/editor` 单 JSON 交互保持。
- `AC-015`~`AC-018`、`AC-024`：Only changes 双视图、必要父节点、大数组 `/1997` 聚焦、1999/2001 节点上限、单份 JSON/`/editor` 不受影响。
- `AC-019`、`AC-020`：Node 假计时器边界测试之外，使用固定装置在浏览器中强制超时，验证用户可见提示与无部分结果/无重试或中断按钮。
- `AC-021`、`AC-022`：Network/分析事件哨兵、`localStorage`/`sessionStorage` 检查与刷新默认值。
- `AC-023`：代码模块边界与依赖方向人工复核。
- `S-01`：360px 视口无横向溢出、换行、非颜色辨识。
- `S-02`：现有超限界面行为检查；`/diff` 保持当前无外部升级链接，`/editor` 既有 ToDiagram 链接保持不变。

---

## Wave 0 Requirements

- [x] `apps/www/test/diff-state.test.mjs` — **先于实现**创建；覆盖 reducer/selectors 的输入编辑、旧结果保留、双侧错误、恢复、徽标、空状态、节点上限和超时状态。
- [x] `apps/www/test/diff-runtime.test.mjs` — **先于实现**创建；覆盖假 Worker/假计时器、阶段转发、9,999ms/10,000ms 边界、多侧 `parse-errors`、启动/传输失败、取消、只结算一次和迟到消息。
- [x] `apps/www/test/diff-worker.test.mjs` — **先于实现**创建；覆盖双侧/单侧解析错误、阶段顺序、成功比较、diff-error 回退和失败时不发送部分结果。
- [x] `apps/www/test/diff-contract.test.mjs` — **先于样式修改**创建；覆盖隐私/存储静态约束、共享模块源码边界、ARIA/旧结果/Compare 重置接线和 360px 换行规则。
- [x] `apps/www/test/` placement confirmed not to break `apps/www` lint/build (A1 in RESEARCH.md)；在 `01-01-T1` 和 `01-02-T2` 的 lint/build 阶段确认。
- [x] No framework install needed — Node 24 `node:test` is already available; do not add third-party test dependencies.
- [x] Browser regression checklist ready for `AC-001`~`AC-024`、`AC-CR01-1`~`AC-CR01-4`、`S-01`、`S-02` 现状、D-16 运行期平移/缩放和 `/editor`。

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 基线结果与固定夹具界面复核 | AC-001、AC-003~AC-009 | 模型/图已有 Node 测试，但 UI 结果展示与格式拒绝需要真实浏览器 | 启动 `pnpm dev:www`，打开 `/diff`，逐项使用 `nested-*`、`same.json`、`whitespace-*`、`key-order-*`、`type-null-*`、`scalar-equality-*`、`array-*`、`whole-container-*`、`invalid-comment.json`、`invalid-trailing-comma.json` 检查公式、类型变化、null 保留、数组索引、整容器计数和严格 JSON 错误；记录观察结果 |
| 双侧输入与格式拒绝 | AC-002 | 文件选择器、粘贴文本和 UI 提示无法由纯 Node 测试覆盖 | 在 Before/After 两侧分别粘贴 `nested-before/after`、分别选择本地 `.json` 文件并比较；再选择/粘贴 YAML、XML、CSV，确认被拒绝、显示格式/仅 JSON 提示、不执行 Diff、不展示部分结果；`check-diff.ts` 已覆盖解析器拒绝 |
| CR-01 保留旧结果、双侧错误与首次空状态 | REQ-CR01、AC-010 | 浏览器 DOM/图布局和精确渲染文案没有 DOM 测试运行器 | 按 `AC-CR01-1`~`AC-CR01-4` 和 `AC-010` 的场景 A/B 顺序执行：确认旧图/摘要保留、错误分侧显示、精确 `Last valid result (current input is invalid)`、恢复后清零、首次错误显示 `No comparison result` 且无旧提示；确认编辑不清除错误直到 Compare |
| 视图、视觉编码与不可交互 | AC-011~AC-014 | 1280×800 布局、颜色/图例、边高亮、Tree 渲染和点击/复制/定位限制需要真实浏览器 | 用 `visual-states-*` 和 `edge-state-*` 验证并排输入、默认 Canvas、Tree 可选、切换不改原文、四类状态颜色/旧新值/类型变化、边跟随子节点、图例四类、Tree 保留 removed 旧值；在 Canvas/Tree 尝试悬停/单击/双击/右键/复制/定位均无交互；用 `/editor` + `same.json` 确认单 JSON 交互仍可用 |
| Only changes、节点上限与单份 JSON | AC-015~AC-018、AC-024 | 双视图开关、过滤后的图/树渲染、超限界面和 `/editor` 路由需要浏览器 | 用 `nested-*` 验证默认 On、双视图一致、`/user` 必要父节点保留、`/user/name` 隐藏、Off 显示全量、再 On 恢复；用 `node-limit-under-*` 验证 1999 节点正常渲染、`/1997` removed、On/Off 双视图行为；用 `node-limit-over-*` 验证 2001 节点触发 `DiffLimitExceeded`、无图/树/部分结果、Only changes 不能绕过；用 `same.json`、`node-limit-under/over-before.json` 检查 `/editor` 单 JSON 链路和原有超限行为 |
| 10 秒解析与 Diff 超时 | AC-019、AC-020 | 浏览器需要可复现地让 Worker 不返回，且验证用户可见提示、无部分结果、无中断/重试按钮 | 在 Compare 前用 DevTools Console 将 `window.Worker` 替换为假 Worker：收到 `compare` 后仅发送 `{ type: "stage", stage: "after" }`（解析超时）或 `{ type: "stage", stage: "diff" }`（Diff 超时）并保持不响应；点击 Compare，等待真实 10 秒看门狗，验证 `After JSON parsing timed out after 10 seconds.`/`Diff calculation timed out after 10 seconds.`、`Failed` 徽标、无部分图/树/摘要、无中断或重试按钮；刷新恢复原生 Worker。Node 测试已断言 9,999ms/10,000ms 边界 |
| 隐私、存储与刷新 | AC-021、AC-022 | 网络面板、分析事件、浏览器 storage 和刷新默认值必须真实浏览器观察 | 用 `privacy-sentinel-before/after` 比较并切换过滤/视图，检查 Network 和现有分析事件记录不含哨兵值/JSON 内容；检查 `localStorage`/`sessionStorage` 不含 Diff 输入、结果、视图、Only changes；刷新后确认回到 Idle、Canvas、Only changes On |
| 360px 窄屏与现有超限界面 | S-01、S-02 | 视觉换行、横向溢出、非颜色辨识和既有升级链接需要浏览器/人工观察 | 360px 视口使用 `nested-*` 和 `invalid-before/valid-after` 验证无横向溢出、错误/提示/徽标换行、文件名省略+title、文本框可滚动且≥160px、画布 440px、图/树/图例有文字/符号不只靠颜色、Compare/Canvas/Tree/Only changes 可操作；检查超限界面沿用现有标题/节点数提示，确认 `/diff` 保持无外部升级链接、`/editor` 的 `NotSupported` 保留既有 ToDiagram 链接（S-02 已确认沿用现状） |
| 运行期视图重置与 D-16 视口保持 | D-03、D-04、D-15、D-16 | 运行中禁用/可交互状态、一次性居中和大幅布局变化下的平移/缩放需要浏览器观察 | 已有有效 Canvas 结果时先平移/缩放，再把输入改成布局差异大于 70% 的另一组图并 Compare；确认 Compare 开始时只居中一次、输入框/文件选择器/Compare 禁用而 Canvas/Tree、Only changes、平移/缩放仍可操作；运行中切换视图/过滤或平移缩放后，新结果沿用最新选择，不再次自动适配；失败比较仍保留 Compare 开始时的重置 |

*If none: "All phase behaviors have automated verification."*

---

## Confirmed Decisions

1. `S-02` 外部升级链接：`/diff` 的 `DiffLimitExceeded.tsx` 保持现状、不新增外链；`/editor` 的 `NotSupported.tsx` 既有 ToDiagram 链接保持不变。
2. Phase 1 不新增 CI/test 脚本，只使用直接 `node --test` 与 `check-diff.ts` 命令。
3. 浏览器 10 秒超时采用“Compare 前替换 `window.Worker` 为不响应假 Worker”的可复现装置。
4. `01-01-T1`、`01-02-T1` 预期红灯后不暂停，继续执行至实现转绿。
5. `REQ-021`、`REQ-022`、`REQ-024`~`REQ-027` 保持 Deferred，不纳入 Phase 1 验收。

无其他待决事项。

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s for automated checks
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** verified 2026-12-27

## Validation Audit 2026-12-27

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
