# Phase 1: CR-01 行为修复与测试覆盖 - Context

**Gathered:** 2026-12-26
**Status:** Ready for planning

<domain>
## Phase Boundary

在已实现的 JSON Diff 基线上交付 CR-01 非法输入行为：输入编辑只更新文本；点击 Compare 后才解析、校验与比较；已有有效结果时保留旧差异图与原摘要，分别呈现每个输入侧的解析错误，并支持恢复后干净更新。补充 Node 24 自动化测试，并完成现有 Diff 基线与 `/editor` 链路的回归验证。

</domain>

<decisions>
## Implementation Decisions

### 输入、解析与错误归属

- **D-01:** 编辑输入只更新文本，不自动解析、校验或比较；现有侧错误与旧结果提示在编辑期间保持，直到 Compare 开始。选择合法 `.json` 文件也只加载文本，不自动触发比较。
- **D-02:** 每次 Compare 开始时立即清除旧侧错误与 `Last valid result (current input is invalid)`；旧差异图与原摘要继续保留，结果徽标切到 `Comparing`，操作区显示当前解析/计算阶段。
- **D-03:** Compare 运行期间禁用两侧输入、文件选择和 Compare 按钮；Canvas/Tree 与 Only changes 控件保持可操作，运行期间用户主动切换后的最新选择沿用到新结果。
- **D-04:** 运行期间不在旧图上方额外标注“这是上次结果”，不对旧图加遮罩或弱化效果；由 `Comparing` 徽标与阶段文案表达运行状态。
- **D-05:** 新比较结束时按最新结果原子替换状态。解析失败时显示当前两侧解析错误，并在存在旧图时继续保留旧图与原摘要及精确提示；节点超限或 Diff 失败清除旧侧错误并进入现有失败界面，不显示精确旧结果提示。
- **D-06:** 每个输入侧独立报告自身解析错误；Before 与 After 同时非法时两个错误并存，不得只报告一侧。
- **D-07:** 无历史有效结果且输入解析/文件失败时，结果区只显示最简空状态 `No comparison result`，不附说明文字；解析错误只显示在对应输入框下。
- **D-08:** 上述无历史结果失败状态下，结果标题旁状态徽标显示 `Invalid JSON`。
- **D-09:** 两侧输入错误各自保留 `role="alert"`，并通过 `aria-invalid` / `aria-describedby` 关联到对应文本框；不合并成单一全局播报。

### 保留旧结果与非解析失败

- **D-10:** 已有有效结果且当前输入非法时，结果显示精确文案 `Last valid result (current input is invalid)`，并保留上次有效差异图与原摘要；该提示只在“已有有效模型且当前输入非法”时出现。
- **D-11:** 文件选择失败（非 `.json` 扩展名或读取失败）视为“当前输入非法”：清空该侧的文本和文件名，保留旧图与原摘要，并显示精确旧结果提示。
- **D-12:** 一侧已有解析错误时，另一侧随后发生文件选择失败，两侧错误并存；各自保留该侧当前错误。
- **D-13:** Diff 计算异常、Worker 启动失败或意外终止时，若已有有效结果，则保留旧图并显示全局错误，不显示精确旧结果提示。
- **D-14:** 解析超时、Diff 超时与节点超限继续沿用规格锁定的现有失败行为与提示，不显示精确旧结果提示；节点超限仍不保留可见 Diff 结果。

### 视图、过滤与重新比较

- **D-15:** 点击 Compare 时立即将结果视图重置为 Canvas、Only changes 设为 On，并把 Canvas 缩放/平移重新居中适配；即使随后比较失败并继续显示旧图，也按该默认视图展示。
- **D-16:** Compare 开始重置后，运行期间允许用户再次切换 Canvas/Tree、Only changes 或画布视口；新结果到达时不再次强制重置，沿用用户运行期间的最新选择。

### 自动化测试与回归边界

- **D-17:** 使用 Node.js 24 内置 `node:test` / `node:assert` 覆盖 CR-01 的保留旧结果、双侧错误及提示显示/隐藏条件，不引入第三方测试依赖。
- **D-18:** 保留并继续运行现有 `packages/jsoncrack-react/test/diff-model.test.mjs`、`packages/jsoncrack-react/scripts/check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build`，不放松或替换原有验证。
- **D-19:** 浏览器回归覆盖 `AC-CR01-1`~`AC-CR01-4`、`AC-010` 与 `S-01`，并保持 `/editor` 单份 JSON 链路、本地计算与零浏览器存储不变。

### the agent's Discretion

用户选择停止继续讨论以下追加灰区，交由规划阶段按最小改动和现有模式决定；若实现中会引入新的产品行为，应明确记录：

- 已有旧图且当前输入非法时的结果徽标文案（当前实现为 `Failed`；是否改为 `Invalid JSON` 或 `Last valid` 尚未决定）。
- 精确旧结果提示的具体位置（当前位于结果工具栏上方的结果区域内）。
- 文件错误后重新选择合法 `.json` 文件时，该侧错误是立即清除还是严格等到 Compare 成功后再清除。
- 每侧解析错误文案的粒度（当前直接显示解析器原文，是否增加固定前缀或简化尚未决定）。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Product contract

- `docs/specs/SPEC.md` §2.4–2.5 — Approved 布局/解析边界与 CR-01 行为规则。
- `docs/specs/ACCEPTANCE.md` §2.1, §2.1.1, §5 — `AC-010`、`AC-CR01-1`~`AC-CR01-4` 与 `S-01` 验收标准。
- `docs/specs/PLAN.md` §4.4–4.6, §5, §6.2–6.3, §8 — `/diff` 实现边界、验证入口及 CR-01 已知差距与落点。
- `docs/specs/fixtures/INDEX.md` — 固定验收素材及 AC 映射。

### Project planning

- `.planning/PROJECT.md` — 项目目标、约束与已知 CR-01 实现差距。
- `.planning/REQUIREMENTS.md` — `REQ-CR01`、基线与回归要求。
- `.planning/ROADMAP.md` — Phase 1 目标、需求范围与成功标准。

### Codebase maps

- `.planning/codebase/STRUCTURE.md` — 目录职责、Diff 模块位置与测试组织。
- `.planning/codebase/CONVENTIONS.md` — 命名、状态/组件组织、共享包边界约定。
- `.planning/codebase/TESTING.md` — Node 24 `node:test` 模式、现有测试入口与覆盖缺口。

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets

- `apps/www/src/features/diff/state.ts`: 现有 reducer 与侧错误/全局错误选择器；当前只保存单个 `DiffError`，`text-changed` 会清除侧错误，需要改为支持双侧错误及 Compare 时机的状态迁移。
- `apps/www/src/features/diff/runtime.ts`: 本地 Worker 运行包装，已提供 `createWorker`、`timers`、`timeoutMs` 注入缝及阶段超时结局，可直接支撑 Node 测试。
- `apps/www/src/features/diff/diff.worker.ts`: Before/After 解析入口；当前 Before 失败会提前返回，需要同时收集两侧错误。
- `apps/www/src/features/diff/DiffInputPanel.tsx`: 每侧已有独立错误区域与 `role="alert"`，适合补充 `aria-invalid` / `aria-describedby`。
- `apps/www/src/features/diff/DiffResult.tsx`: 集中处理空状态、旧结果提示、运行状态、摘要、图例、Canvas/Tree 与 Only changes；当前视图状态为组件局部状态。
- `apps/www/src/features/diff/useDiffComparison.ts`: Compare 生命周期、Worker 运行与节点上限判断的集成点。
- `packages/jsoncrack-react/src/diff/`: 无 React/DOM 依赖的共享解析、比较与图映射模块。
- `packages/jsoncrack-react/test/diff-model.test.mjs` 与 `packages/jsoncrack-react/scripts/check-diff.ts`: 现有 Node 内置断言与差异模型/产物验证。

### Established Patterns

- `/diff` 使用独立页面与局部内存状态，不挂载 `/editor` 的 `useFile` / `useJson` / storage 持久化链路。
- Diff 输入只在本地 Web Worker 中解析和计算，10 秒阶段看门狗沿用 `runtime.ts` 的可注入时钟模式。
- 共享纯逻辑位于 `packages/jsoncrack-react/src/diff/`；应用编排、Worker 和 UI 状态位于 `apps/www/src/features/diff/`。
- 现有测试运行前需先执行 `pnpm --filter jsoncrack-react build`；测试使用 ESM `.mjs` 与 `node:assert/strict`。
- `DiffGraph`/`JSONCrack` 当前只在首次布局或布局面积大幅变化时自动居中适配；显式重置缩放/平移需利用现有画布 ref/`centerView` 能力或重新挂载策略。

### Integration Points

- `apps/www/src/features/diff/DiffPage.tsx`: 组合输入区、Compare 操作、状态文本与 `DiffResult`；Compare 开始重置视图/视口需在这里或 `DiffResult` 边界贯通。
- `apps/www/src/features/diff/types.ts`: 需要同时表达双侧错误及全局失败，并保持 Worker 消息与 reducer 动作一致。
- `apps/www/src/features/diff/messages.ts`: 状态文案入口；精确旧结果提示与运行状态文案需要统一来源，避免状态徽标与提示不一致。
- `packages/jsoncrack-react/src/components/DiffGraph.tsx` 与 `JSONCrackComponent.tsx`: 合并图渲染与视口适配边界。

</code_context>

<specifics>
## Specific Ideas

- 精确旧结果提示必须逐字使用 `Last valid result (current input is invalid)`。
- 无历史结果的失败空状态必须极简：仅 `No comparison result`，不在结果区重复解析详情。
- 运行期间不要增加额外的“上次结果”标注；状态表达依赖 `Comparing` 徽标和阶段文案。
- 保持 `S-01` 的 360px 窄屏可用性，错误与状态不能只依赖颜色辨识。

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-CR-01 行为修复与测试覆盖*
*Context gathered: 2026-12-26*
