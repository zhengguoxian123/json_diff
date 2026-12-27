# 追溯表

追溯链：`BRIEF / SPEC（REQ）→ ACCEPTANCE（AC）→ Phase 01 PLAN / VALIDATION → 会话 → 提交 / 测试 / UAT 证据`。

## 1. 规范与文档链

| 文档 | 关键口径 | 本轮变化 / 提交 |
| --- | --- | --- |
| `specs/BRIEF.md` | 记录 CR-01 浏览器验证发现、变更原因与范围 | S34 起草，`375fa1a5` 同步 |
| `specs/SPEC.md` | 原 `REQ-001`~`REQ-033` 保持；新增 `REQ-CR01`（Approved），共 28 条 Approved | `375fa1a5` |
| `specs/ACCEPTANCE.md` | 原 24 条 AC 保持；新增 `AC-CR01-1`~`AC-CR01-4`；28 条 Approved 全覆盖 | `375fa1a5` |
| `specs/PLAN.md` | 新增 §8 CR-01 变更范围、当前实现差距与验证方案 | `375fa1a5` |
| `specs/TASKS.md` | 新增 §5 CR-01 与后续 GSD 任务/验证约束映射 | `375fa1a5` |
| `reports/CH06_QUALITY_REPORT.md` | 测试先行任务顺序、28 条 AC 对照、已有/待补/人工验收分类、5 项执行决策 | S42 修订，`df2c0358` |
| `planning/PROJECT.md`、`REQUIREMENTS.md`、`ROADMAP.md`、`STATE.md` | 单一 Phase 1；目标覆盖 28 条 Approved；6 条 Deferred 不纳入 | `0643ce4f`、`4ddd1ca2`，收尾 `9733e2c6` |

## 2. Phase 01 执行链

| 阶段 | 会话 | 产物 | 提交 / 证据 |
| --- | --- | --- | --- |
| 讨论与决策 | S38 | `01-CONTEXT.md`、`01-DISCUSSION-LOG.md` | `95f8b3fa`、`0ba5ff29`；19 项决策最终 19/19 遵守 |
| 研究与模式映射 | S42 | `01-RESEARCH.md`、`01-PATTERNS.md` | `675ad9ba`；`01-PATTERNS` 随中文重写提交 `e6fb047e` |
| UI 契约 | S41 | `01-UI-SPEC.md` | `5086b855`、`35919601`；UI 审查 21/24 |
| 计划与验证策略 | S42 | `01-01-PLAN.md`、`01-02-PLAN.md`、`01-VALIDATION.md` | `770290b6`、`e6fb047e`、`b749c7ec`、`df2c0358`；测试先行 G1–G5 |
| 计划 01 实现 | S43 | `diff-state/runtime/worker` 测试、核心状态/Worker/runtime、`/diff` UI 接线 | `1b0a8ae0`、`ab5740c1`、`36848774`；`01-01-SUMMARY` |
| 计划 02 实现 | S43 | `diff-contract.test.mjs`、`styles.ts` 360px 加固、完整回归 | `d1214dbc`、`c82974ef`；`01-02-SUMMARY` |
| 验证与 UAT | S43 + 收尾会话 | `01-VERIFICATION.md`（54/54）、`01-UAT.md`（pass）、`01-SECURITY.md`（8/8） | 37/37 测试、13/13 check-diff、lint 4/4、build 3/3；`9733e2c6` |
| 提示词归档 | 收尾会话 | `docs_prompt/6_*.md` | `a1a3b417` |

## 3. REQ → AC → 验证证据

### 原 27 条 Approved REQ

| REQ | 直接 AC | 计划 | 主要验证证据 |
| --- | --- | --- | --- |
| REQ-001 | AC-001 | 01-02 | `diff-model.test.mjs`、`check-diff.ts`；UAT `nested-*` 三处差异 |
| REQ-002 | AC-002 | 01-01, 01-02 | `diff-state`/`diff-contract`；UAT 粘贴与本地 `.json` |
| REQ-003 | AC-002 | 01-02 | `check-diff.ts`、`diff-contract`；UAT 拒绝 YAML/XML/CSV |
| REQ-004 | AC-004 | 01-02 | `diff-model`/`check-diff`；UAT `same`/空白/字符串内部空白 |
| REQ-005 | AC-005 | 01-02 | `diff-model`/`check-diff`；UAT `key-order-after.json` 零差异 |
| REQ-006 | AC-006 | 01-02 | `diff-model`/`check-diff`；UAT `type-null-*` |
| REQ-007 | AC-007 | 01-02 | `scalar-equality` 测试；UAT 无比较规则开关 |
| REQ-008 | AC-008 | 01-02 | `diff-model`/`check-diff`；UAT 数组按索引、不报移动 |
| REQ-009 | AC-009、011、012、013 | 01-01, 01-02 | `diff-model`/`check-diff`；UAT 合并图、四态、Tree、旧新值 |
| REQ-010 | AC-006、009、012、013 | 01-02 | `diff-model`/`check-diff`；UAT removed 保留旧值 |
| REQ-011 | AC-011 | 01-01, 01-02 | `diff-contract`；UAT 默认 Canvas、Tree 可选、不改原始 JSON |
| REQ-012 | AC-015、016、017、018 | 01-01, 01-02 | `diff-model`/`check-diff`；UAT Only changes 双视图与上限 |
| REQ-013 | AC-015、016、017、018 | 01-02 | `getVisibleDiffPaths`、`check-diff`；UAT 必要父节点与全量切换 |
| REQ-014 | AC-016、017、018 | 01-02 | `diff-model`/`check-diff`；UAT 1999/2001 节点与大文件聚焦 |
| REQ-015 | AC-017、018、024 | 01-02 | `check-diff`；UAT 节点上限与 `/editor` 隔离 |
| REQ-016 | AC-019 | 01-01, 01-02 | `diff-runtime`/`diff-state` 9,999/10,000ms；UAT 假 Worker 超时 |
| REQ-017 | AC-020 | 01-01, 01-02 | `diff-runtime`/`diff-state`；UAT Diff 超时无部分结果 |
| REQ-018 | AC-021 | 01-01, 01-02 | `diff-contract` 禁止网络 API；UAT Network 检查 |
| REQ-019 | AC-021 | 01-01, 01-02 | `diff-contract` 禁止分析/上传路径；UAT 隐私哨兵 |
| REQ-020 | AC-023 | 01-02 | `check-diff` React-free 导出；`diff-contract` 模块边界；源码复核 |
| REQ-023 | AC-012、AC-014 | 01-01, 01-02 | `check-diff` 视觉/边数据；UAT 图/树视觉编码与只读交互 |
| REQ-028 | AC-011、AC-013 | 01-01, 01-02 | `diff-contract` 样式检查；UAT 并排输入与 Tree 视觉一致 |
| REQ-029 | AC-014、AC-024 | 01-01, 01-02 | UAT Diff 无交互、`/editor` 交互保持 |
| REQ-030 | AC-003、AC-010 | 01-01, 01-02 | `diff-worker`/`diff-state`、`check-diff`；UAT 重复键与语法错误 |
| REQ-031 | AC-007 | 01-02 | `scalar-equality` 测试；UAT `===` 边界 |
| REQ-032 | AC-022 | 01-01, 01-02 | `diff-contract` 禁止 storage；UAT 刷新回默认 |
| REQ-033 | AC-010、AC-019、AC-020 | 01-01, 01-02 | `diff-runtime`/`diff-state`；UAT 无中断/重试/部分结果 |

### 新增 `REQ-CR01` 与四条验收

| AC | REQ | 计划 | 自动化证据 | 浏览器 UAT |
| --- | --- | --- | --- | --- |
| AC-CR01-1 | REQ-CR01 | 01-01, 01-02 | `diff-state`、`diff-worker`、`diff-runtime`、`diff-contract`（StaleNotice/ARIA） | 先比较 `{"n":1}` 与 `{"n":2}`，把 After 改为 `{`：只 After 报错，旧图/摘要保留，显示 `Last valid result (current input is invalid)` |
| AC-CR01-2 | REQ-CR01 | 01-01, 01-02 | `diff-state`、`diff-worker`、`diff-runtime` 双侧 `parse-errors` | 再把 Before 改为 `{`：双侧错误并存；仅修复 After 后 Before 错误和旧结果提示仍保留 |
| AC-CR01-3 | REQ-CR01 | 01-01, 01-02 | `diff-state` 恢复序列 | 修复 Before 为 `{"n":2}` 并 Compare：差异 0，错误与旧提示消失，`No differences` |
| AC-CR01-4 | REQ-CR01 | 01-01, 01-02 | `diff-state` 无模型解析错误 | 全新页面 `{"n":1}` 与 `{`：只 After 报错，`No comparison result`，无旧图/旧提示 |

## 4. 补充验证项与 Deferred

| 项目 | 状态 / 结果 | 证据 |
| --- | --- | --- |
| S-01 360px 窄屏与非颜色辨识 | 通过；静态断言 + 360px 浏览器验收 | `diff-contract.test.mjs`、`01-UAT.md` |
| S-02 超限/外部升级链接 | 确认沿用现状：`/diff` 无外链，`/editor` 保留既有 ToDiagram 链接 | `6_3_3` 决策、`01-UAT.md` |
| D-16 运行期视图与视口保留 | 通过；Compare 重置 Canvas/Only changes On，运行期用户视图选择与缩放/平移保留 | `01-02-SUMMARY.md`、`01-UAT.md` |
| REQ-021 | Deferred：仅字段顺序变化检测 | `REQUIREMENTS.md`、`ROADMAP.md` |
| REQ-022 | Deferred：元素对齐与移动检测 | 同上 |
| REQ-024 | Deferred：Diff URL 抓取 | 同上 |
| REQ-025 | Deferred：YAML/XML/CSV 转换纳入 Diff | 同上 |
| REQ-026 | Deferred：VS Code 扩展集成 | 同上 |
| REQ-027 | Deferred：严格离线等扩展隐私边界 | 同上 |

## 5. 结论

- 28 条 Approved REQ 与 28 条 Approved AC（原 24 + CR-01 新增 4）全部映射到计划、自动化测试或 UAT，并在 `01-VERIFICATION.md` 标记为 satisfied。
- `01-VERIFICATION.md` 记录 54/54 must-haves、19/19 decisions、0 unverified；`01-UAT.md` 由用户确认 `pass`。
- 6 条 Deferred 需求未进入本轮实现与验收范围。
