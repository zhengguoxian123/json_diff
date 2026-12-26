# JSON Crack JSON Diff

## What This Is

JSON Crack JSON Diff 是 JSON Crack Web 应用（`apps/www`）中的浏览器本地 JSON 比较能力。用户通过粘贴或选择本地文件提供 Before 与 After 两份 JSON 文档，然后查看准确的合并差异图（可选树形视图），其中会高亮显示新增、删除、修改和类型变更的值。本轮在已实现的 JSON Diff 基线上交付 CR-01 非法输入行为，并补充自动化测试与回归验证。

## Core Value

用户能够完全在浏览器中比较两份 JSON 文档，并始终看到可信的合并差异——即使在进行有效比较后将输入编辑为非法 JSON 也是如此。

## Requirements

### Validated

- ✓ 仓库中已实现的现有 JSON Diff 基线：输入与比较规则、合并差异图、树形视图、仅看变化过滤、节点上限、10 秒超时、本地计算、隐私保护以及共享 TypeScript 模块（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033）——在 Phase 1 中进行回归验证。

### Active

- [ ] **REQ-CR01**: 编辑输入只更新文本；点击“Compare”后才触发解析、校验与比较；已有有效结果后输入非法时，保留上次有效的差异图与摘要，并显示 `Last valid result (current input is invalid)`；每个输入侧分别报告自身的解析错误（两侧同时非法时同时显示两侧错误）；两侧恢复为合法 JSON 并重新比较后，移除旧结果提示与两侧错误并更新结果；首次比较即出错时显示空状态且不显示旧结果提示；超时或节点上限沿用现有失败行为与提示，且不显示旧结果提示。
- [ ] **CR-01 自动化测试**: 使用 Node 24 的 `node:test`/`node:assert` 覆盖保留旧结果、双侧错误以及提示显示/隐藏条件。
- [ ] **回归验证**: 现有 `diff-model.test.mjs`、`check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build` 不发生回归；浏览器验证通过 AC-CR01-1~AC-CR01-4，以及 AC-010 与 S-01 回归。

### Out of Scope

- VS Code 扩展集成——延后处理（REQ-026）；本轮仅面向 Web 应用。
- 将 YAML/XML/CSV 转换为 JSON Diff——延后处理（REQ-025）。
- 将 URL 抓取作为 Diff 输入——延后处理（REQ-024）。
- 仅字段顺序变更检测——延后处理（REQ-021）。
- 元素对齐或移动检测——延后处理（REQ-022）。
- 严格离线约束或更广泛的非 Diff 隐私/存储限制——延后处理（REQ-027）。
- 重新规划从零构建 JSON Diff——基线已存在；Phase 1 是 CR-01 加测试与回归的交付/验证阶段。

## Context

- **面向开发者的成功指标：** CR-01 的 `node:test` 自动化测试通过；现有 `diff-model.test.mjs`、`check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build` 不发生回归；浏览器验证通过 AC-CR01-1~AC-CR01-4，以及 AC-010/S-01 回归。
- **目标运行时：** JSON Crack Web 应用（`apps/www`，Next.js 静态导出，浏览器本地计算）。自动化测试使用 Node.js 24+ 内置的 `node:test`/`node:assert`，不依赖第三方包。本轮不包含 VS Code 扩展。
- **现有基线：** JSON Diff 功能已经实现（见 `.planning/codebase/` 与 `docs/specs/PLAN.md` §8.2）。纯差异模型和图形映射位于 `packages/jsoncrack-react/src/diff/`，`/diff` 页面位于 `apps/www`；现有 `/editor` 链路明确保持不变。
- **已知 CR-01 实现差距（PLAN §8.2）：** Worker 遇到 Before 解析错误时会提前返回（仅报告 Before）；状态模型只保存单个 `DiffError`；旧结果提示为通用提示，只要同时存在旧模型和任意错误就会显示；`text-changed` 会回到成功状态并隐藏提示。
- **验证入口：** 使用 Node 24 `node --test` 运行 CR-01 测试及现有 `packages/jsoncrack-react/test/diff-model.test.mjs`；运行 `packages/jsoncrack-react/scripts/check-diff.ts`；运行 `pnpm turbo run lint`；运行 `pnpm turbo run build`；按 `docs/specs/ACCEPTANCE.md` 在 `/diff` 执行浏览器检查。
- **来源文档：** `docs/specs/SPEC.md`、`docs/specs/ACCEPTANCE.md`、`docs/specs/PLAN.md`（只读）。未导入 ADR（0 份）；不存在 ADR 锁定决策。

## Constraints

- **技术栈：** JSON Crack Web 应用（`apps/www`，Next.js 静态导出）与共享 TypeScript 模块（`packages/jsoncrack-react`）；差异计算在浏览器本地执行。——依据 REQ-018/REQ-020 与目标运行时。
- **测试框架：** Node.js 24+ 内置 `node:test`/`node:assert`，不依赖第三方包。——仓库没有自动化测试框架；`docs/specs/PLAN.md` §6 指定使用 Node 内置测试。
- **本轮范围：** 恰好一个路线图阶段（Phase 1），聚焦 CR-01 行为修复、测试补充与回归验证；不重新规划从零构建，也不增加额外阶段。——用户路线图约束。
- **只读边界：** 不要修改 `docs/specs/` 或 `.planning/codebase/`；避免改动现有 `/editor` 链路。——`docs/specs/PLAN.md` §5 与用户指示。
- **节点上限：** 现有上限适用于合并差异图的总节点数（开发环境为 2000，通过 `apps/www/.env.development` 配置；生产环境 800；回退 1500）；超限时复用现有 `NotSupported` UI 与外部升级链接。——REQ-015、`docs/specs/ACCEPTANCE.md` §1.1。
- **超时：** 每次 JSON 解析 10 秒，差异计算 10 秒；直接沿用现有行为失败，不产生部分结果。测试使用可注入时钟。——REQ-016、REQ-017、REQ-033、`docs/specs/ACCEPTANCE.md` §1。
- **隐私与持久化：** 差异计算保持本地执行；Before/After JSON 内容绝不发送至分析服务，也不由差异功能上传；差异输入、结果、开关或视图选择均不写入浏览器存储。——REQ-019、REQ-032。

## Key Decisions

| 决策 | 理由 | 结果 |
|----------|-----------|---------|
| 构建独立的纯差异模型，并映射到现有 `GraphData`（方案 B） | 使比较规则与 UI 解耦且可复用（REQ-020），并支持基于夹具的验证。 | — 待定 |
| 复用现有 `NotSupported` 超限 UI 与外部升级链接，并按合并差异图节点数统计 | 以最小改动满足 REQ-015，并保持单份 JSON 画布行为。 | — 待定 |
| 使用 Node 24 `node:test`/`node:assert` 编写自动化测试 | 仓库没有测试框架；内置测试运行器无需引入第三方依赖。 | — 待定 |
| 本轮仅交付一个阶段（CR-01 修复 + 测试 + 回归） | JSON Diff 基线已经实现；避免重新规划从零构建并保持范围精准。 | — 待定 |
| 差异状态仅保存在内存中（不使用浏览器存储） | REQ-032 要求如此，并可减少 JSON 泄露面（REQ-019）。 | — 待定 |

---
*最后更新：2026-12-26，完成 new-project ingest 后*
