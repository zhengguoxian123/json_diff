# 总索引

本索引是归档的单一入口：先看「快速导航」，再按会话编号或阶段进入。所有会话均对应一张摘要卡和一份原始日志。

## 1. 快速导航

- [归档说明](README.md)
- [33 场会话摘要卡](SESSION_CARDS.md)
- [需求—验收—任务—证据追溯表](TRACEABILITY.md)
- [验证记录](VERIFICATION.md)
- [五层规范与素材清单](ARTIFACTS.md)
- [流程 / 任务提示词索引](PROMPTS_INDEX.md)
- [Git 提交记录](COMMITS.md)
- [会话原件与压缩件校验值](SOURCE_HASHES.tsv)
- [全归档 SHA256 清单](MANIFEST.sha256)

## 2. 五层规范文档

| 层级 | 归档快照 | 原始位置 | 最终产出会话 | 进入当前提交 |
| --- | --- | --- | --- | --- |
| 需求简报 BRIEF | [`specs/BRIEF.md`](specs/BRIEF.md) | `docs/specs/BRIEF.md` | S03（初版）、S11（重置后最终版） | `067d2e3c` |
| 规格说明 SPEC | [`specs/SPEC.md`](specs/SPEC.md) | `docs/specs/SPEC.md` | S04–S05（迭代）、S12（重置后最终版） | `067d2e3c` |
| 验收标准 ACCEPTANCE | [`specs/ACCEPTANCE.md`](specs/ACCEPTANCE.md) | `docs/specs/ACCEPTANCE.md` | S06–S08（迭代）、S13（重置后最终版） | `067d2e3c` |
| 实施计划 PLAN | [`specs/PLAN.md`](specs/PLAN.md) | `docs/specs/PLAN.md` | S15（评估）、S16（编写） | `067d2e3c` |
| 任务拆分 TASKS | [`specs/TASKS.md`](specs/TASKS.md) | `docs/specs/TASKS.md` | S16（编写） | `067d2e3c` |
| 需求原文快照 | [`specs/sources/requirement-note.md`](specs/sources/requirement-note.md) | `docs/specs/sources/requirement-note.md` | S03（初版）、S10（最终版） | `067d2e3c` |
| 固定素材索引 | [`specs/fixtures/INDEX.md`](specs/fixtures/INDEX.md) | `docs/specs/fixtures/INDEX.md` | S06（初版）、S13（最终版） | `067d2e3c` |

## 3. 阶段目录与会话时间表

### 阶段目录

| 阶段目录 | 覆盖范围 | 会话 |
| --- | --- | --- |
| `sessions/00_environment_and_baseline/` | 项目启动、工具环境、分支基线重置 | S01、S02、S09 |
| `sessions/01_brief_requirements/` | 飞书需求读取、源码调研、BRIEF | S03、S10、S11 |
| `sessions/02_spec/` | SPEC 编写、评审迭代、新版视图决定 | S04、S05、S12 |
| `sessions/03_acceptance/` | ACCEPTANCE、固定素材与多轮评审 | S06、S07、S08、S13 |
| `sessions/04_plan_tasks/` | PLAN/TASKS、AC-009/AC-006 澄清提示词 | S15、S16、S17、S18、S19 |
| `sessions/05_task01_diff_model/` | TASK-01 提示词评审与纯逻辑差异模型实现 | S20、S21、S22 |
| `sessions/06_task02_graph_mapping/` | TASK-02 提示词评审与合并图映射实现 | S23、S24、S25 |
| `sessions/07_task03_diff_page/` | TASK-03 提示词定稿、`/diff` 页面实现、宽度修复与提交 | S26–S31 |
| `sessions/08_task04_summary_acceptance/` | TASK-04 提示词评审、摘要/筛选/树形视图与整体验收 | S32、S33 |
| `sessions/99_misc/` | 无实质产出的中断会话 | S14 |

### 会话时间表（S01–S33）

| 编号 | 阶段 | 本地时间（UTC+8） | 用户目标 / 主题 | 关键结果 | 摘要 | 原始日志 |
| --- | --- | --- | --- | --- | --- | --- |
| S01 | 环境 | 12-12 09:43–10:56 | 启动并验证 Web 项目 | `/`、`/editor` 正常，解决 pnpm/registry/监听环境问题 | [S01](SESSION_CARDS.md#s01) | [gz](sessions/00_environment_and_baseline/S01_2026-12-12_web-start.jsonl.gz) |
| S02 | 环境 | 12-12 14:00–14:06 | 安装并核验 Playwright MCP | `@playwright/mcp@0.0.87` 可用 | [S02](SESSION_CARDS.md#s02) | [gz](sessions/00_environment_and_baseline/S02_2026-12-12_playwright-mcp.jsonl.gz) |
| S03 | BRIEF | 12-12 14:06–12-13 06:25 | MCP/飞书/代码阅读 + BRIEF 初版 | 创建早期 BRIEF 与需求快照；提交 `ccb170f0`、`abd21246`（后被重置） | [S03](SESSION_CARDS.md#s03) | [gz](sessions/01_brief_requirements/S03_2026-12-12_mcp-and-brief.jsonl.gz) |
| S04 | SPEC | 12-13 09:40–11:22 | 编写 SPEC 并按评审修订 | 收敛 REQ-DIFF-006/REQ-VIEW 系列，整理 OQ；提交 `c0246b39`（后重置） | [S04](SESSION_CARDS.md#s04) | [gz](sessions/02_spec/S04_2026-12-13_spec-draft-review.jsonl.gz) |
| S05 | SPEC | 12-13 11:33–14:08 | 多轮 SPEC 评审与修订 | 阻断/高优先级问题清零；提交 `6e132fb1`（后重置） | [S05](SESSION_CARDS.md#s05) | [gz](sessions/02_spec/S05_2026-12-13_spec-iteration.jsonl.gz) |
| S06 | ACCEPTANCE | 12-13 15:47–22:20 | 验收标准与固定素材首轮编写 | 调整 AC-DIFF-003、节点规模样例与边界口径 | [S06](SESSION_CARDS.md#s06) | [gz](sessions/03_acceptance/S06_2026-12-13_acceptance-fixtures.jsonl.gz) |
| S07 | ACCEPTANCE | 12-13 22:21–23:06 | 验收评审与修改 | 修订 Graph 高亮、数组路径约定等 | [S07](SESSION_CARDS.md#s07) | [gz](sessions/03_acceptance/S07_2026-12-13_acceptance-review-fix.jsonl.gz) |
| S08 | ACCEPTANCE | 12-13 22:24–22:29 | 再评审验收标准 | 只读评审，记录 5 个高优先级问题；有条件通过 | [S08](SESSION_CARDS.md#s08) | [gz](sessions/03_acceptance/S08_2026-12-13_acceptance-rereview.jsonl.gz) |
| S09 | 基线 | 12-16 04:24–04:40 | 回退到 `e99288b4` 并重启流程 | 分支重置，早期文档提交退出当前分支 | [S09](SESSION_CARDS.md#s09) | [gz](sessions/00_environment_and_baseline/S09_2026-12-16_baseline-reset.jsonl.gz) |
| S10 | BRIEF | 12-16 04:40–05:07 | 启动项目并读取飞书需求 | 按接口正文逐字节保存最终需求快照（606 字符） | [S10](SESSION_CARDS.md#s10) | [gz](sessions/01_brief_requirements/S10_2026-12-16_feishu-requirement-snapshot.jsonl.gz) |
| S11 | BRIEF | 12-16 05:06–05:42 | 阅读源码并编写最终 BRIEF | 新建最终 `docs/specs/BRIEF.md` 七个章节 | [S11](SESSION_CARDS.md#s11) | [gz](sessions/01_brief_requirements/S11_2026-12-16_code-reading-brief.jsonl.gz) |
| S12 | SPEC | 12-16 06:34–12-18 06:58 | 编写最终 SPEC 并补充新版视图决定 | 完成 SPEC；在提示词中注明 Canvas 默认、Tree 可选、颜色/图例/只读限制 | [S12](SESSION_CARDS.md#s12) | [gz](sessions/02_spec/S12_2026-12-16_spec-and-view-decisions.jsonl.gz) |
| S13 | ACCEPTANCE | 12-18 07:40–12-19 11:07 | 评审验收提示词并生成最终验收标准 | 新建 24 条 AC、36 个 fixture 与索引；覆盖 27 条 Approved REQ | [S13](SESSION_CARDS.md#s13) | [gz](sessions/03_acceptance/S13_2026-12-18_acceptance-final.jsonl.gz) |
| S14 | 杂项 | 12-18 07:41 | 误输入 `res` | 仅请求澄清，无文件改动 | [S14](SESSION_CARDS.md#s14) | [gz](sessions/99_misc/S14_2026-12-18_res-interruption.jsonl.gz) |
| S15 | PLAN | 12-19 12:55–12:59 | 评估 PLAN/TASKS 提示词 | 只读评审，指出 `AC-24` 格式小问题 | [S15](SESSION_CARDS.md#s15) | [gz](sessions/04_plan_tasks/S15_2026-12-19_plan-prompt-eval.jsonl.gz) |
| S16 | PLAN/TASKS | 12-19 13:03–13:10 | 编写 PLAN 与 TASKS | 新建两文档；27/27 REQ、24/24 AC 追踪通过；拆分 TASK-01~04 | [S16](SESSION_CARDS.md#s16) | [gz](sessions/04_plan_tasks/S16_2026-12-19_plan-tasks-write.jsonl.gz) |
| S17 | PLAN/TASKS | 12-19 21:28–21:40 | 分析 AC-009 澄清提示词 | 只读解释整棵容器增删的计数歧义 | [S17](SESSION_CARDS.md#s17) | [gz](sessions/04_plan_tasks/S17_2026-12-19_ac009-clarification.jsonl.gz) |
| S18 | PLAN/TASKS | 12-19 22:10–22:11 | 分析 AC-006 `null` 澄清提示词 | 只读解释 `null`、删除与路径不存在的歧义 | [S18](SESSION_CARDS.md#s18) | [gz](sessions/04_plan_tasks/S18_2026-12-19_ac006-null-clarification.jsonl.gz) |
| S19 | PLAN/TASKS | 12-19 22:14–22:16 | 提交两份需求澄清提示词 | 提交 `cc58fd90` | [S19](SESSION_CARDS.md#s19) | [gz](sessions/04_plan_tasks/S19_2026-12-19_clarification-prompts-commit.jsonl.gz) |
| S20 | TASK-01 | 12-20 08:59–09:13 | 评审 TASK-01 提示词（第 1 轮） | 只读指出引用错误、范围冲突与漏跑单测 | [S20](SESSION_CARDS.md#s20) | [gz](sessions/05_task01_diff_model/S20_2026-12-20_task1-prompt-review-1.jsonl.gz) |
| S21 | TASK-01 | 12-20 09:17–09:28 | 评审 TASK-01 提示词（第 2 轮） | 只读建议写全路径并补齐 `diff-model.test.mjs` | [S21](SESSION_CARDS.md#s21) | [gz](sessions/05_task01_diff_model/S21_2026-12-20_task1-prompt-review-2.jsonl.gz) |
| S22 | TASK-01 | 12-20 09:31–09:35 | 实现纯逻辑 Diff 差异模型 | 新增 `src/diff/*`、无 React 子入口、单测与核对脚本；9/9 组通过 | [S22](SESSION_CARDS.md#s22) | [gz](sessions/05_task01_diff_model/S22_2026-12-20_task1-implement.jsonl.gz) |
| S23 | TASK-02 | 12-20 10:06–10:20 | 评审 TASK-02 提示词（第 1 轮） | 只读指出引用、上限参数化与范围冲突 | [S23](SESSION_CARDS.md#s23) | [gz](sessions/06_task02_graph_mapping/S23_2026-12-20_task2-prompt-review-1.jsonl.gz) |
| S24 | TASK-02 | 12-20 10:20–10:27 | 评审 TASK-02 提示词（第 2 轮） | 只读确认基本可执行，建议补全仓构建 | [S24](SESSION_CARDS.md#s24) | [gz](sessions/06_task02_graph_mapping/S24_2026-12-20_task2-prompt-review-2.jsonl.gz) |
| S25 | TASK-02 | 12-20 10:28–10:41 | 实现合并差异图映射与只读画布适配 | 新增 `diff/graph.ts` 与 `DiffGraph`；12/12 组检查通过 | [S25](SESSION_CARDS.md#s25) | [gz](sessions/06_task02_graph_mapping/S25_2026-12-20_task2-implement.jsonl.gz) |
| S26 | TASK-03 | 12-20 11:06–11:17 | 修正 TASK-03 提示词引用 | 修正提示词中步骤/文件引用 | [S26](SESSION_CARDS.md#s26) | [gz](sessions/07_task03_diff_page/S26_2026-12-20_task3-prompt-refs.jsonl.gz) |
| S27 | TASK-03 | 12-20 11:18–11:22 | 评审并回退 TASK-03 提示词改动 | 按用户要求回退到修改前内容 | [S27](SESSION_CARDS.md#s27) | [gz](sessions/07_task03_diff_page/S27_2026-12-20_task3-prompt-review-revert.jsonl.gz) |
| S28 | TASK-03 | 12-20 11:23–11:35 | 评审 TASK-03 提示词并补充上限回退规则 | 只读确认上限回退 `SUPPORTED_LIMIT` / `1500` 位置 | [S28](SESSION_CARDS.md#s28) | [gz](sessions/07_task03_diff_page/S28_2026-12-20_task3-prompt-review-2.jsonl.gz) |
| S29 | TASK-03 | 12-20 11:38 | 终审 TASK-03 提示词 | 只读确认范围与关键约束清楚，给出微调建议 | [S29](SESSION_CARDS.md#s29) | [gz](sessions/07_task03_diff_page/S29_2026-12-20_task3-prompt-review-3.jsonl.gz) |
| S30 | TASK-03 | 12-20 11:39–15:28 | 实现 `/diff` 页面、本地 Worker、错误状态并输出交接摘要 | 完成 TASK-03；lint/build、超时脚本与 Playwright 验收通过 | [S30](SESSION_CARDS.md#s30) | [gz](sessions/07_task03_diff_page/S30_2026-12-20_task3-implement-handoff.jsonl.gz) |
| S31 | TASK-03 | 12-20 15:32–15:56 | 修复节点宽度裁切并提交 TASK-03 | 按差异文本计算宽度，补回归断言；提交 `c73c7cea` | [S31](SESSION_CARDS.md#s31) | [gz](sessions/07_task03_diff_page/S31_2026-12-20_task3-width-fix-commit.jsonl.gz) |
| S32 | TASK-04 | 12-20 16:14–16:27 | 评审 TASK-04 提示词 | 只读确认可执行，指出两处小缺口 | [S32](SESSION_CARDS.md#s32) | [gz](sessions/08_task04_summary_acceptance/S32_2026-12-20_task4-prompt-review.jsonl.gz) |
| S33 | TASK-04 | 12-20 16:28–20:25 | 实现差异摘要、筛选、双视图并完成整体验收 | 13 组检查、全仓 lint/build、浏览器验收通过；提交 `3112982d`、`38bfeddf` | [S33](SESSION_CARDS.md#s33) | [gz](sessions/08_task04_summary_acceptance/S33_2026-12-20_task4-implement-acceptance.jsonl.gz) |

## 4. 关键提交速查

| 提交 | 类型 | 说明 | 关联会话 |
| --- | --- | --- | --- |
| `067d2e3c` | docs | 新增 JSON Diff 规范、固定素材、实施计划与任务拆分 | S10–S16 |
| `0b3a1c5f` | docs | 新增需求分析与实施规划流程提示词 | S03–S16 过程中的提示词 |
| `d783b5de` | docs | 明确 AC-009 整棵容器增删的差异总数口径 | S17 |
| `cc58fd90` | docs | 新增 AC-009 与 AC-006 需求澄清提示词 | S18–S19 |
| `b2624ddf` | feat | 新增纯逻辑 JSON Diff 差异模型（TASK-01） | S20–S22 |
| `9193555a` | feat | 完成 Diff 合并图映射与画布适配（TASK-02） | S23–S25 |
| `c73c7cea` | feat | 新增 `/diff` 本地对比页面并修复节点宽度（TASK-03） | S26–S31 |
| `3112982d` | feat | 完善差异摘要、双视图切换与整体验收（TASK-04） | S32–S33 |
| `38bfeddf` | docs | 补充 JSON Diff 分阶段任务提示词与交接摘要 | S33 |

完整提交说明、统计和重置前提交见 [`COMMITS.md`](COMMITS.md)。
