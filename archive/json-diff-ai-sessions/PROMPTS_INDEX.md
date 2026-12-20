# 流程与任务提示词索引

`prompts/` 是归档时 `docs_prompt/` 的逐字节只读快照，共 21 份。下表说明用途与主要关联会话。

## 环境与工具

| 提示词 | 用途 | 主要关联会话 |
| --- | --- | --- |
| [`playwright_mcp_test_prompt.md`](prompts/playwright_mcp_test_prompt.md) | 安装/验证 Playwright MCP 与浏览器操作 | S03 |
| [`AntV_mcp_prompt.md`](prompts/AntV_mcp_prompt.md) | 验证 AntV Chart MCP 工具 | S03 |
| [`feishu_cli_install_prompt.md`](prompts/feishu_cli_install_prompt.md) | 安装飞书 CLI 与 Skill | S03 前期 |
| [`feishu_cli_read_doc_prompt.md`](prompts/feishu_cli_read_doc_prompt.md) | 读取指定飞书文档内容 | S03 前期 |

## 五层规范作成

| 提示词 | 对应层级 / 动作 | 主要关联会话 |
| --- | --- | --- |
| [`4_1_1_start_project_prompt.md`](prompts/4_1_1_start_project_prompt.md) | 介绍项目结构、启动方式与关键入口 | S01、S09、S10 |
| [`4_1_2_run_project_prompt.md`](prompts/4_1_2_run_project_prompt.md) | 启动 Web 并用简单 JSON 验证现有功能 | S01、S10 |
| [`4_2_1_read_feishu_requirement_note_prompt.md`](prompts/4_2_1_read_feishu_requirement_note_prompt.md) | 用飞书工具读取需求并保存原文快照 | S03、S10 |
| [`4_2_2_read_code_with_requirement_prompt.md`](prompts/4_2_2_read_code_with_requirement_prompt.md) | 带需求只读调查现有源码链路 | S03、S11 |
| [`4_2_3_write_brief_prompt.md`](prompts/4_2_3_write_brief_prompt.md) | 按需求与源码调研编写 `BRIEF.md` | S03、S11 |
| [`4_3_1_write_spec_prompt.md`](prompts/4_3_1_write_spec_prompt.md) | 根据 Brief 与决定清单编写 `SPEC.md` | S04、S12 |
| [`4_3_2_spec_talk.md`](prompts/4_3_2_spec_talk.md) | 第一组 SPEC 评审意见与修订 | S04、S05 |
| [`4_3_3_spec_talk2.md`](prompts/4_3_3_spec_talk2.md) | 第二组 SPEC 评审意见与视图决定 | S04、S12 |
| [`4_4_1_write_acceptance_prompt.md`](prompts/4_4_1_write_acceptance_prompt.md) | 编写 24 条 AC 与固定 fixtures | S06、S13 |
| [`4_5_1_write_plan_task_prompt.md`](prompts/4_5_1_write_plan_task_prompt.md) | 编写 `PLAN.md` 与 `TASKS.md` | S15、S16 |
| [`4_5_2_ac009_requirement_prompt.md`](prompts/4_5_2_ac009_requirement_prompt.md) | 澄清 AC-009 整棵容器增删的计数规则 | S17 |
| [`4_5_3_acc006_null_requirement_prompt.md`](prompts/4_5_3_acc006_null_requirement_prompt.md) | 澄清 AC-006 中 `null` 与 removed 的表述 | S18 |

## JSON Diff 分阶段开发

| 提示词 | 对应任务 | 主要关联会话 |
| --- | --- | --- |
| [`5_1_1_task1_prompt.md`](prompts/5_1_1_task1_prompt.md) | TASK-01 纯逻辑差异模型 | S20–S22 |
| [`5_2_1_task2_prompt.md`](prompts/5_2_1_task2_prompt.md) | TASK-02 合并图映射与画布适配 | S23–S25 |
| [`5_3_1_task3_prompt.md`](prompts/5_3_1_task3_prompt.md) | TASK-03 `/diff` 页面、本地 Worker 与错误状态 | S26–S30 |
| [`5_3_2_task3_new_session_brief_info.md`](prompts/5_3_2_task3_new_session_brief_info.md) | TASK-03 新会话交接摘要 | S30 生成、S31 使用 |
| [`5_4_1_task4_prompt.md`](prompts/5_4_1_task4_prompt.md) | TASK-04 摘要、筛选、双视图与整体验收 | S32–S33 |

## 使用说明

- 提示词是当时的原始输入，可能引用旧文件名或早期路径；归档未修改其内容。
- 当前有效规则以 `specs/BRIEF.md`、`specs/SPEC.md`、`specs/ACCEPTANCE.md`、`specs/PLAN.md`、`specs/TASKS.md` 为准。
