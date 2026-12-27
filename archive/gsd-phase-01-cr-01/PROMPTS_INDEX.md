# 流程与讨论提示词索引

`prompts/` 是归档时 `docs_prompt/6_*.md` 的逐字节只读快照，共 10 份。文件名中的 `brach` 为原文件名拼写，归档保持原样。

## 阶段推进与规格同步

| 提示词 | 用途 | 主要关联会话 | 关联产出 / 提交 |
| --- | --- | --- | --- |
| [`6_1_1_check_map_codebase_prompt.md`](prompts/6_1_1_check_map_codebase_prompt.md) | 独立核验代码库调查文档：检查数值差异的测试覆盖、非法 JSON 后旧结果保留的调用链，并确认未修改生产代码与规范 | S34 | 只读核验结论；未修改文件 |
| [`6_2_1_add_new_req_prompt.md`](prompts/6_2_1_add_new_req_prompt.md) | 为已有 JSON Diff 增加 CR-01 需求变更，更新五份规范文档，为 GSD 开发与测试做准备 | S34（S36 提交） | `specs/{BRIEF,SPEC,ACCEPTANCE,PLAN,TASKS}.md`；`375fa1a5` |
| [`6_2_2_solved_problem_prompt.md`](prompts/6_2_2_solved_problem_prompt.md) | 使用 manifest 重新导入规范文档；最初列出 `SPEC/ACCEPTANCE/BRIEF/PLAN` 四份，最终按用户决定调整为 3 份（不含 `BRIEF.md`） | S36、S37 | `INGEST-CONFLICTS.md` 处理；最终 ingest `0643ce4f`、`4ddd1ca2` |
| [`6_2_3_warning_item_talk.md`](prompts/6_2_3_warning_item_talk.md) | 对 CR-01 三项 WARNING 的确认：固定英文旧结果提示与 Compare 触发时机、认可 SPEC 决定、超限保持现状 | S36 | CR-01 规格同步 `375fa1a5` |

## Phase 1 讨论、分支与计划

| 提示词 | 用途 | 主要关联会话 | 关联产出 / 提交 |
| --- | --- | --- | --- |
| [`6_2_4_discuss_phase_1_talk.md`](prompts/6_2_4_discuss_phase_1_talk.md) | Phase 1 讨论阶段对四个裁量问题的回答：首次双侧错误、旧提示消失时机、非解析失败处理、重新比较后的视图设置 | S38 | `01-CONTEXT.md`、`01-DISCUSSION-LOG.md`；`95f8b3fa`、`0ba5ff29` |
| [`6_2_5_switch_to_new_brach_prompt.md`](prompts/6_2_5_switch_to_new_brach_prompt.md) | 只读澄清分支切换需求：把 `2f81b28a` 到当前的改动转到新分支 `gsd_test`，旧分支不改动 | S39 | 分支切换方案；无提交 |
| [`6_2_5_switch_to_new_brach_talk1.md`](prompts/6_2_5_switch_to_new_brach_talk1.md) | 分支切换确认计划：从 `0ba5ff29` 创建 `gsd_test`，保留 7 个提交；旧分支指针不动；不设置 upstream、不推送 | S39 | 创建 `gsd_test@0ba5ff29`；旧分支后续复位 `194b20a6` |

## 质量报告与计划复核

| 提示词 | 用途 | 主要关联会话 | 关联产出 / 提交 |
| --- | --- | --- | --- |
| [`6_3_1_produce_quality_report_prompt.md`](prompts/6_3_1_produce_quality_report_prompt.md) | 根据 Phase 1 计划生成 `CH06_QUALITY_REPORT.md` 初稿，逐条整理原验收与新增验收 | S42 | `reports/CH06_QUALITY_REPORT.md` |
| [`6_3_2_check_plan_and_quality_report_prompt.md`](prompts/6_3_2_check_plan_and_quality_report_prompt.md) | 只修订 Phase 1 计划、验证安排与质量报告；改为测试先行，复核已有测试、待补测试与人工验收，核实待定项 | S42 | `01-01-PLAN.md`、`01-02-PLAN.md`、`01-VALIDATION.md`；`df2c0358` |
| [`6_3_3_check_plan_and_quality_report_talk.md`](prompts/6_3_3_check_plan_and_quality_report_talk.md) | 确认五项执行决策：`S-02` 保持现状、不新增 CI 脚本、假 Worker 验证 10 秒超时、红灯后继续至转绿、6 条 Deferred 需求继续延后 | S42 | 决策写入计划、验证策略与质量报告；`df2c0358` |

## 使用说明

- 提示词是当时的原始输入，可能引用旧路径或过程中的临时判断；归档未修改其内容。
- 当前有效规则以 [`specs/BRIEF.md`](specs/BRIEF.md)、[`specs/SPEC.md`](specs/SPEC.md)、[`specs/ACCEPTANCE.md`](specs/ACCEPTANCE.md)、[`specs/PLAN.md`](specs/PLAN.md)、[`specs/TASKS.md`](specs/TASKS.md) 为准。
- 提示词在归档时仍位于仓库 `docs_prompt/`，本归档仅保存只读副本。
