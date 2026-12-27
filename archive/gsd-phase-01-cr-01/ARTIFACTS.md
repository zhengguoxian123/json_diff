# 产物与证据清单

本页记录归档时纳入的提示词、规格、质量报告、`.planning/` 快照与主会话日志。所有文件均为只读副本；原始 `docs_prompt/`、`docs/specs/`、`.planning/` 未被修改。

## 1. 提示词快照（10 份）

`prompts/` 对应仓库 `docs_prompt/6_*.md`，共 10 份、188 行、9,369 字节。

| 文件 | 行数 | 字节数 | SHA256 | 主要会话 |
| --- | ---: | ---: | --- | --- |
| [`prompts/6_1_1_check_map_codebase_prompt.md`](prompts/6_1_1_check_map_codebase_prompt.md) | 11 | 723 | `9dc91fde0e40483bc65ffc595939c118107b06b412918f03737cc9c81eefefdb` | S34 |
| [`prompts/6_2_1_add_new_req_prompt.md`](prompts/6_2_1_add_new_req_prompt.md) | 82 | 2,705 | `4a24c28045cd0f74fc48cef7a90f3ae9fe20ad84c9752f018028df4aa882f903` | S34、S36 |
| [`prompts/6_2_2_solved_problem_prompt.md`](prompts/6_2_2_solved_problem_prompt.md) | 22 | 705 | `2b33f5ae28549e8c0784365461b94bcf1236845714b232f8bd31271168888397` | S36、S37 |
| [`prompts/6_2_3_warning_item_talk.md`](prompts/6_2_3_warning_item_talk.md) | 8 | 707 | `d7a97a4f85d8ec6521a51849d0dc1e1aacb524ae11f1adb16037b3baa2bd1516` | S36 |
| [`prompts/6_2_4_discuss_phase_1_talk.md`](prompts/6_2_4_discuss_phase_1_talk.md) | 4 | 1,136 | `a0b54717efcc87e8d599dd3ddef2b308125b7bd08cd0ce93e28f69000ca06dfa` | S38 |
| [`prompts/6_2_5_switch_to_new_brach_prompt.md`](prompts/6_2_5_switch_to_new_brach_prompt.md) | 19 | 1,093 | `b1cc9cdd662c5e66865a0bd0f00c3f5b0b8dc3ebc23aa1997ec81b34703ed549` | S39 |
| [`prompts/6_2_5_switch_to_new_brach_talk1.md`](prompts/6_2_5_switch_to_new_brach_talk1.md) | 3 | 304 | `6aa1728b03585a415cd895230353c9dd3c1176c69d9c907bf6c3d0d4c7c85062` | S39 |
| [`prompts/6_3_1_produce_quality_report_prompt.md`](prompts/6_3_1_produce_quality_report_prompt.md) | 27 | 930 | `948ab45f5c979152bd21e43e96e467e0325c9202b6e9bda22a3905733454c751` | S42 |
| [`prompts/6_3_2_check_plan_and_quality_report_prompt.md`](prompts/6_3_2_check_plan_and_quality_report_prompt.md) | 7 | 396 | `2095ba799d5cf58ee0cfb29503b217f333de4ddfd8c7190703418a21abbc4ba8` | S42 |
| [`prompts/6_3_3_check_plan_and_quality_report_talk.md`](prompts/6_3_3_check_plan_and_quality_report_talk.md) | 5 | 670 | `cdf34105aeaf23e78453721a92196a4975636ea9574838a81a3adf8d010ebedb` | S42 |

## 2. 规格与原文快照（6 份）

`specs/` 对应 `docs/specs/` 五份规范在 CR-01 同步后的最终状态，以及 `BRIEF.md` 直接引用的 `sources/requirement-note.md`，共 6 份、1,247 行、137,338 字节。

| 文档 | 行数 | 字节数 | SHA256 | 本轮提交 |
| --- | ---: | ---: | --- | --- |
| [`specs/BRIEF.md`](specs/BRIEF.md) | 79 | 16,628 | `57878c89371526a7caf3dc4c78e00e64f50ae4e9c813f8408a43418f4b703a6d` | `375fa1a5` |
| [`specs/SPEC.md`](specs/SPEC.md) | 126 | 23,267 | `20488e5cb3220bbfd99f4959425aa5b336ca72321e45550d151e7dbff121518b` | `375fa1a5` |
| [`specs/ACCEPTANCE.md`](specs/ACCEPTANCE.md) | 403 | 29,706 | `38ff4511a3fdee158bab8ac9bc1d7fbd4489a66ed819de145afdb28f8007dc2d` | `375fa1a5` |
| [`specs/PLAN.md`](specs/PLAN.md) | 230 | 30,669 | `35aa2f7c42c8420a19cd9cd440627b20b6d8752deec7205570145810809454b6` | `375fa1a5` |
| [`specs/TASKS.md`](specs/TASKS.md) | 364 | 35,637 | `1240680b7fea817020753eec43b2318cb3f57a68dba144da623ebdfce975b3c0` | `375fa1a5` |
| [`specs/sources/requirement-note.md`](specs/sources/requirement-note.md) | 45 | 1,431 | `e050c2c21e3a732ad14456eaa920ccc4baed069f31906fff3becc3a3a9a7b85f` | 未变更（保留 BRIEF 链接） |

> `docs/specs/fixtures/`（37 个固定素材与索引）在本轮未改动，未重复复制；可在上一归档 [`../json-diff-ai-sessions/specs/fixtures/`](../json-diff-ai-sessions/specs/fixtures/) 与仓库 `docs/specs/fixtures/` 中查阅。

## 3. 质量报告（1 份）

| 文档 | 行数 | 字节数 | SHA256 | 说明 |
| --- | ---: | ---: | --- | --- |
| [`reports/CH06_QUALITY_REPORT.md`](reports/CH06_QUALITY_REPORT.md) | 154 | 24,198 | `115419896e0f8c358581fb6904261e793cf15bd1b54f806e25aa0fdc5c683a36` | 2026-12-27 修订稿；测试先行、28 条 AC 对照、待定项核实；提交 `df2c0358` |

## 4. `.planning/` 快照（40 个文件）

`planning/` 是归档时仓库 `.planning/` 跟踪文件的完整快照（不含 `.gsd-returns/` 临时文件），共 40 个文件、6,686 行、548,495 字节。

### 分组统计

| 分组 | 文件数 | 行数 | 字节数 | 说明 |
| --- | ---: | ---: | ---: | --- |
| 顶层规划与状态 | 6 | 401 | 25,492 | `PROJECT/REQUIREMENTS/ROADMAP/STATE`、`config.json`、`state.json` |
| `phases/01-cr-01/` | 16 | 4,264 | 340,797 | 计划、总结、研究、UI 契约、验证、UAT、安全与审查 |
| `codebase/` | 7 | 1,535 | 144,540 | S35 代码库地图，提交 `2f81b28a` |
| `intel/` | 8 | 436 | 35,107 | ingest 分类、约束、需求、决策与 `SYNTHESIS.md` |
| `onboarding/` | 1 | 19 | 386 | `SUMMARY.md`，提交 `cbb5198b` |
| ingest 清单与冲突报告 | 2 | 31 | 2,173 | `INGEST-CONFLICTS.md`、`ingest-manifest.yaml` |

### 阶段核心文档（`planning/phases/01-cr-01/`，16 份）

| 文档 | 用途 | 行数 | 字节数 |
| --- | --- | ---: | ---: |
| [`01-01-PLAN.md`](planning/phases/01-cr-01/01-01-PLAN.md) | Plan 01：CR-01 核心状态/Worker/runtime 与 UI 垂直切片（3 tasks） | 397 | 47,506 |
| [`01-01-SUMMARY.md`](planning/phases/01-cr-01/01-01-SUMMARY.md) | Plan 01 总结：3 tasks、3 commits、15,604 tokens | 205 | 10,779 |
| [`01-02-PLAN.md`](planning/phases/01-cr-01/01-02-PLAN.md) | Plan 02：运行时/Worker 测试、360px 响应式与完整验收（2 tasks） | 339 | 40,130 |
| [`01-02-SUMMARY.md`](planning/phases/01-cr-01/01-02-SUMMARY.md) | Plan 02 总结：2 tasks、2 commits、2,879 tokens | 184 | 8,108 |
| [`01-CONTEXT.md`](planning/phases/01-cr-01/01-CONTEXT.md) | Phase 1 边界与已固化决策 | 135 | 9,690 |
| [`01-DISCUSSION-LOG.md`](planning/phases/01-cr-01/01-DISCUSSION-LOG.md) | 讨论审计记录（不作为规划输入） | 215 | 9,145 |
| [`01-PATTERNS.md`](planning/phases/01-cr-01/01-PATTERNS.md) | 现有代码模式与类比文件映射 | 888 | 39,530 |
| [`01-RESEARCH.md`](planning/phases/01-cr-01/01-RESEARCH.md) | 阶段研究与实现差距分析 | 882 | 73,474 |
| [`01-REVIEW.md`](planning/phases/01-cr-01/01-REVIEW.md) | 代码审查：14 文件，3 warning + 2 info | 97 | 6,662 |
| [`01-REVIEW-DISPOSITION.md`](planning/phases/01-cr-01/01-REVIEW-DISPOSITION.md) | 审查问题处置表：5 open / 5 total | 43 | 1,834 |
| [`01-SECURITY.md`](planning/phases/01-cr-01/01-SECURITY.md) | 安全威胁登记：8/8 closed，`threats_open: 0` | 72 | 5,684 |
| [`01-UAT.md`](planning/phases/01-cr-01/01-UAT.md) | 浏览器 UAT 清单与用户确认结果（`pass`） | 41 | 7,352 |
| [`01-UI-REVIEW.md`](planning/phases/01-cr-01/01-UI-REVIEW.md) | UI 六维审查：21/24 | 94 | 10,132 |
| [`01-UI-SPEC.md`](planning/phases/01-cr-01/01-UI-SPEC.md) | UI 设计契约（中文版） | 234 | 16,934 |
| [`01-VALIDATION.md`](planning/phases/01-cr-01/01-VALIDATION.md) | 测试先行验证策略与 G1–G5 门禁 | 176 | 18,517 |
| [`01-VERIFICATION.md`](planning/phases/01-cr-01/01-VERIFICATION.md) | 最终验证报告：54/54 must-haves、19/19 decisions | 262 | 35,320 |

## 5. 主会话日志快照（10 份）

`sessions/` 含 S34–S43 的 gzip 原始日志，合计原始 45,758,637 字节（43.64 MiB）、压缩 9,562,819 字节（9.12 MiB）。精确 SHA256 与来源路径见 [`SOURCE_HASHES.tsv`](SOURCE_HASHES.tsv)。

| 会话 | 会话 ID | 本地时间（UTC+8） | 原始字节 | gzip 字节 | 归档文件 |
| --- | --- | --- | ---: | ---: | --- |
| S34 | `01a2b125-68d9-7422-8f46-23e64175cdc4` | 12-26 14:59:08–16:24:04 | 2,181,339 | 389,530 | [`S34`](sessions/01_onboard_and_ingest/S34_2026-12-26_onboard.jsonl.gz) |
| S35 | `01a2b128-e27f-7422-ad3a-a05ade3ec3d3` | 12-26 15:02:56–15:57:18 | 1,269,348 | 230,293 | [`S35`](sessions/01_onboard_and_ingest/S35_2026-12-26_map-codebase.jsonl.gz) |
| S36 | `01a2b17c-16fb-7af2-b9f2-21c2ef9c3aec` | 12-26 16:33:49–20:31:57 | 6,141,044 | 1,161,860 | [`S36`](sessions/01_onboard_and_ingest/S36_2026-12-26_ingest-docs-spec.jsonl.gz) |
| S37 | `01a2b259-b589-79a0-9e62-05921fecf70c` | 12-26 20:35:53–21:14:04 | 3,824,866 | 689,327 | [`S37`](sessions/01_onboard_and_ingest/S37_2026-12-26_ingest-docs-specs.jsonl.gz) |
| S38 | `01a2b280-d40a-7720-aca9-a829b8fabeaa` | 12-26 21:18:37–22:20:16 | 1,983,083 | 370,131 | [`S38`](sessions/01_onboard_and_ingest/S38_2026-12-26_discuss-phase-1.jsonl.gz) |
| S39 | `01a2b4ca-ca1d-7622-8d19-ccbdbae5a036` | 12-27 07:58:38–08:52:21 | 762,537 | 120,635 | [`S39`](sessions/02_planning/S39_2026-12-27_switch-branch.jsonl.gz) |
| S40 | `01a2b4fc-e6f4-7251-9573-ca99836404dd` | 12-27 08:53:22–09:02:41 | 835,084 | 193,347 | [`S40`](sessions/02_planning/S40_2026-12-27_plan-phase-1-first.jsonl.gz) |
| S41 | `01a2b509-33c4-70e2-b506-072e58b29d61` | 12-27 09:06:48–11:16:42 | 1,997,884 | 382,756 | [`S41`](sessions/02_planning/S41_2026-12-27_ui-phase-1.jsonl.gz) |
| S42 | `01a2b51b-d634-7401-9b09-6a937f92de8b` | 12-27 09:27:10–12:21:14 | 10,345,745 | 2,105,709 | [`S42`](sessions/02_planning/S42_2026-12-27_plan-phase-1.jsonl.gz) |
| S43 | `01a2b5bd-9302-7f40-83b8-35645db7934b` | 12-27 12:23:49–13:41:45 | 16,417,707 | 3,919,231 | [`S43`](sessions/03_execution/S43_2026-12-27_execute-phase-1.jsonl.gz) |

## 6. 子代理会话（59 场，仅登记）

| 父会话 | 子代理数量 | 主要工作 |
| --- | ---: | --- |
| S35 | 17 | 4 类代码库 mapper（含失败重试与补跑 `TESTING.md`）、7 份文档分类器、ingest 合成器 |
| S36 | 26 | 文档分类/合成、初次 4 阶段路线图研究、模式/计划/验证子代理 |
| S37 | 8 | 3 份文档分类、合成与单阶段路线图生成 |
| S41 | 2 | `gsd-ui-researcher`、`gsd-ui-checker` |
| S42 | 6 | 阶段研究、模式映射、规划、计划检查、中文重写与复核 |
| **合计** | **59** | 原始日志 44,890,552 字节（42.81 MiB）；未单独复制，原件位于 `/home/zhengguoxian/.codex/sessions/2026/12/26/` 与 `/2026/12/27/` |

## 7. 未打包项

- 当前归档执行会话 `01a2b606-5d0f-76f0-bee5-14ced558295c`：避免自引用，未打包日志。
- `docs/specs/fixtures/`：37 个固定素材与索引，本轮未改动，未重复复制。
- `.playwright-mcp/` 运行日志、页面快照与历史截图；`/tmp` 临时截图；`.next/`、`dist/` 等构建产物：均未复制。
- `.planning/phases/01-cr-01/.gsd-returns/` 临时目录：未复制，也不属于跟踪文件。
