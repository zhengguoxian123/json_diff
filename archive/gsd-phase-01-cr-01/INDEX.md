# 总索引

本索引是 Phase 01（CR-01）GSD 工作记录的单一入口：先看 GSD 阶段导航，再按会话编号、提交或产物定位。主会话 S34–S43 均对应一张摘要卡和一份原始日志快照；收尾会话 `01a2b606` 因正在执行归档而未打包。

## 1. 快速导航

- [归档说明](README.md)
- [10 场主会话摘要卡](SESSION_CARDS.md)
- [需求—验收—任务—证据追溯表](TRACEABILITY.md)
- [验证记录](VERIFICATION.md)
- [提示词、规格与 `.planning` 清单](ARTIFACTS.md)
- [流程 / 讨论提示词索引](PROMPTS_INDEX.md)
- [Git 提交记录](COMMITS.md)
- [会话原件与压缩件校验值](SOURCE_HASHES.tsv)
- [全归档 SHA256 清单](MANIFEST.sha256)

## 2. GSD 工作流总览

| 阶段 | 会话 | 本地时间（UTC+8） | 关键产出 | 提交 |
| --- | --- | --- | --- | --- |
| Onboard 与 CR-01 规格起草 | S34 | 12-26 14:59–16:24 | 确认缺少代码库地图；核验调查文档；更新 5 份 `docs/specs` 以纳入 CR-01 | 无（S36 提交 `375fa1a5`） |
| 代码库调查与 ingest 预演 | S35 | 12-26 15:02–15:57 | 7 份 `.planning/codebase/`；发现 `ACCEPTANCE ↔ fixtures` 循环引用冲突 | `2f81b28a` |
| CR-01 规格同步与初次 ingest | S36 | 12-26 16:33–20:31 | 固定英文旧结果提示并同步规格；初次 4 阶段 ingest 后回退 | `375fa1a5`；`325576cc`（已回退） |
| 最终 docs ingest | S37 | 12-26 20:35–21:14 | 中文 `PROJECT/REQUIREMENTS/ROADMAP/STATE`；单一 Phase 1；onboarding 摘要 | `0643ce4f`、`4ddd1ca2`、`cbb5198b` |
| Phase 1 讨论 | S38 | 12-26 21:18–22:20 | `01-CONTEXT.md`、`01-DISCUSSION-LOG.md`，固化 19 项决策 | `95f8b3fa`、`0ba5ff29` |
| 切换开发分支 | S39 | 12-27 07:58–08:52 | 从 `0ba5ff29` 创建 `gsd_test`；`course/ch04-baseline` 复位到 `194b20a6` | 无新提交 |
| 首次规划（暂停） | S40 | 12-27 08:53–09:02 | 检测到缺少 `UI-SPEC.md`，GSD 安全门暂停，未修改文件 | 无 |
| UI 设计契约 | S41 | 12-27 09:06–11:16 | 中文 `01-UI-SPEC.md`；设置 `commit_docs=false`、`response_language=Chinese` | `5086b855`、`35919601` |
| Phase 1 规划与质量报告 | S42 | 12-27 09:27–12:21 | `01-RESEARCH/PATTERNS/VALIDATION`、`01-01/02-PLAN`、质量报告修订，测试先行 | `675ad9ba` 至 `df2c0358`（6 个） |
| Phase 1 执行与验证 | S43 | 12-27 12:23–13:41 | CR-01 核心/Worker/运行时/UI 与测试；验证 54/54；安全 8/8；代码/UI 审查 | `1b0a8ae0` 至 `c82974ef`（5 个） |
| 验收、提交、推送与归档 | `01a2b606`（未打包） | 12-27 13:43 起 | 用户 `pass`；阶段完成；推送 `json_diff/gsd_test`；提示词归档；生成本工作记录归档 | `9733e2c6`、`a1a3b417`（归档另提交） |

## 3. 阶段目录与会话时间表

### 阶段目录

| 阶段目录 | 覆盖范围 | 会话 |
| --- | --- | --- |
| `sessions/01_onboard_and_ingest/` | Onboard、代码库调查、CR-01 规格同步、ingest、Phase 1 讨论 | S34、S35、S36、S37、S38 |
| `sessions/02_planning/` | 分支切换、首次规划暂停、UI 契约、正式规划与质量报告 | S39、S40、S41、S42 |
| `sessions/03_execution/` | Phase 1 测试先行实现、自动化与浏览器验收 | S43 |

### 会话时间表（S34–S43）

| 编号 | 阶段 | 本地时间（UTC+8） | 用户目标 / 主题 | 关键结果 | 摘要 | 原始日志 |
| --- | --- | --- | --- | --- | --- | --- |
| S34 | Onboard / SPEC | 12-26 14:59–16:24 | `$gsd-onboard`、6_1_1 核验、6_2_1 新增 CR-01 | 发现无代码库地图；完成代码库文档核验；更新 5 份规格（未提交） | [S34](SESSION_CARDS.md#s34) | [gz](sessions/01_onboard_and_ingest/S34_2026-12-26_onboard.jsonl.gz) |
| S35 | Map / Ingest | 12-26 15:02–15:57 | `$gsd-map-codebase`、`$gsd-ingest-docs` | 生成并提交 7 份代码库地图；ingest 因循环引用阻断并输出冲突报告 | [S35](SESSION_CARDS.md#s35) | [gz](sessions/01_onboard_and_ingest/S35_2026-12-26_map-codebase.jsonl.gz) |
| S36 | SPEC / Ingest | 12-26 16:33–20:31 | 同步 CR-01 规格、manifest 重导入、WARNING 决策 | 提交 `375fa1a5`；初次 ingest 提交 `325576cc` 后按用户要求回退 | [S36](SESSION_CARDS.md#s36) | [gz](sessions/01_onboard_and_ingest/S36_2026-12-26_ingest-docs-spec.jsonl.gz) |
| S37 | Ingest | 12-26 20:35–21:14 | `$gsd-ingest-docs docs/specs --mode new`，3 份文档重跑 | 中文规划 4 份；单阶段路线图；onboarding 摘要 | [S37](SESSION_CARDS.md#s37) | [gz](sessions/01_onboard_and_ingest/S37_2026-12-26_ingest-docs-specs.jsonl.gz) |
| S38 | Discuss | 12-26 21:18–22:20 | `$gsd-discuss-phase 1` 与多轮问答 | `01-CONTEXT.md`、`01-DISCUSSION-LOG.md`，19 项决策 | [S38](SESSION_CARDS.md#s38) | [gz](sessions/01_onboard_and_ingest/S38_2026-12-26_discuss-phase-1.jsonl.gz) |
| S39 | Git 分支 | 12-27 07:58–08:52 | 按 6_2_5 切换 `gsd_test` | 创建 `gsd_test@0ba5ff29`；旧分支复位 `194b20a6` | [S39](SESSION_CARDS.md#s39) | [gz](sessions/02_planning/S39_2026-12-27_switch-branch.jsonl.gz) |
| S40 | Plan（暂停） | 12-27 08:53–09:02 | `$gsd-plan-phase 1` | 缺少 `UI-SPEC.md`，安全门暂停，无改动 | [S40](SESSION_CARDS.md#s40) | [gz](sessions/02_planning/S40_2026-12-27_plan-phase-1-first.jsonl.gz) |
| S41 | UI Phase | 12-27 09:06–11:16 | `$gsd-ui-phase 1`、中文化、`$gsd-settings` | `01-UI-SPEC.md` 两次提交；关闭 `commit_docs`，语言设为中文 | [S41](SESSION_CARDS.md#s41) | [gz](sessions/02_planning/S41_2026-12-27_ui-phase-1.jsonl.gz) |
| S42 | Plan | 12-27 09:27–12:21 | `$gsd-plan-phase 1`、6_3_1~6_3_3 | 研究、模式、验证策略、两份计划；中文重写；质量报告修订 | [S42](SESSION_CARDS.md#s42) | [gz](sessions/02_planning/S42_2026-12-27_plan-phase-1.jsonl.gz) |
| S43 | Execute | 12-27 12:23–13:41 | `$gsd-execute-phase 1 --interactive` | 5 个代码/测试提交；37/37 测试、54/54 验证；UAT 待人工确认 | [S43](SESSION_CARDS.md#s43) | [gz](sessions/03_execution/S43_2026-12-27_execute-phase-1.jsonl.gz) |
| 收尾 | Verify / Git | 12-27 13:43 起 | `$gsd-verify-work 01`、`pass`、提交推送、工作记录归档 | `01-UAT` 完成；`9733e2c6`、`a1a3b417` 推送至 `json_diff/gsd_test` | [收尾卡](SESSION_CARDS.md#archive-session) | 未打包（当前会话） |

## 4. 规格、报告与提示词

| 类别 | 位置 | 说明 |
| --- | --- | --- |
| 五层规格与原文 | [`specs/`](specs/) | 5 份规范（`BRIEF`、`SPEC`、`ACCEPTANCE`、`PLAN`、`TASKS`）+ `BRIEF.md` 直接引用的 `sources/requirement-note.md` |
| 流程 / 讨论提示词 | [`prompts/`](prompts/) | 10 份 `6_*.md`；逐项说明见 [`PROMPTS_INDEX.md`](PROMPTS_INDEX.md) |
| 质量报告 | [`reports/CH06_QUALITY_REPORT.md`](reports/CH06_QUALITY_REPORT.md) | 2026-12-27 修订稿：测试先行、28 条 AC 对照、待定项核实 |
| 项目规划快照 | [`planning/`](planning/) | 40 个文件：项目/需求/路线图/状态、codebase、intel、onboarding、ingest 与 Phase 01 |
| 阶段核心文档 | [`planning/phases/01-cr-01/`](planning/phases/01-cr-01/) | 16 份：计划/总结、上下文、研究、模式、UI 契约、验证、UAT、安全与审查 |

## 5. 关键提交速查（22 个）

| 提交 | 本地时间 | 说明 | 关联会话 |
| --- | --- | --- | --- |
| `2f81b28a` | 12-26 15:09 | `docs: map existing codebase` | S35 |
| `375fa1a5` | 12-26 17:37 | `docs: 确认 CR-01 文案与超限行为并同步规格` | S34、S36 |
| `0643ce4f` | 12-26 20:57 | `docs: ingest 3 docs from docs/specs (#2387)` | S37 |
| `4ddd1ca2` | 12-26 21:13 | `docs: finalize ingest 3 docs from docs/specs (#2387)` | S37 |
| `cbb5198b` | 12-26 21:16 | `docs: create onboarding summary` | S37 |
| `95f8b3fa` | 12-26 22:13 | `docs(01): capture phase context` | S38 |
| `0ba5ff29` | 12-26 22:13 | `docs(state): record phase 1 context session` | S38 |
| `5086b855` | 12-27 09:10 | `docs(01): UI design contract` | S41 |
| `35919601` | 12-27 09:15 | `docs(01): UI design contract`（中文修订） | S41 |
| `675ad9ba` | 12-27 09:46 | `docs(01): research phase domain` | S42 |
| `87997ce5` | 12-27 09:47 | `docs(phase-1): add validation strategy` | S42 |
| `770290b6` | 12-27 11:00 | `docs(01): create phase plan` | S42 |
| `e6fb047e` | 12-27 11:43 | `docs(01): rewrite phase 1 planning docs in Chinese` | S42 |
| `b749c7ec` | 12-27 11:44 | `chore: sync planning state and generated files` | S42 |
| `df2c0358` | 12-27 12:21 | `docs(01): revise phase 1 plan and quality report` | S42 |
| `1b0a8ae0` | 12-27 12:27 | `test(01-01): add CR-01 state, runtime, and worker tests` | S43 |
| `ab5740c1` | 12-27 12:31 | `feat(01-01): implement CR-01 comparison state and runtime contracts` | S43 |
| `36848774` | 12-27 12:33 | `feat(01-01): wire CR-01 state and viewport behavior into diff UI` | S43 |
| `d1214dbc` | 12-27 12:40 | `test(01-02): add diff contract tests` | S43 |
| `c82974ef` | 12-27 13:20 | `feat(01-02): harden diff layout wrapping for narrow screens` | S43 |
| `9733e2c6` | 12-27 13:57 | `docs(01): complete UAT and mark phase 1 complete` | 收尾会话 |
| `a1a3b417` | 12-27 14:14 | `docs: add phase 1 prompt and discussion records` | 收尾会话 |

完整提交统计、回退提交 `325576cc` 与分支指针说明见 [`COMMITS.md`](COMMITS.md)。

## 6. 验证与结论速查

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| Node 24 测试（5 个文件） | 37 tests, 37 pass, 0 fail | [`01-VERIFICATION.md`](planning/phases/01-cr-01/01-VERIFICATION.md) |
| `check-diff.ts` | 13/13 组通过 | 同上 |
| Turbo lint / build | lint 4/4；build 3/3 | 同上 |
| Phase 1 must-haves / decisions | 54/54；19/19 | 同上 |
| 测试先行门禁 G1–G5 | 全绿；`status: validated`、`nyquist_compliant: true` | [`01-VALIDATION.md`](planning/phases/01-cr-01/01-VALIDATION.md) |
| 浏览器 UAT | 用户确认 `pass`；1 项通过、0 问题 | [`01-UAT.md`](planning/phases/01-cr-01/01-UAT.md) |
| 安全 | 8/8 威胁关闭，`threats_open: 0` | [`01-SECURITY.md`](planning/phases/01-cr-01/01-SECURITY.md) |
| 代码审查 | critical 0；warning 3、info 2（advisory/open） | [`01-REVIEW.md`](planning/phases/01-cr-01/01-REVIEW.md)、[`01-REVIEW-DISPOSITION.md`](planning/phases/01-cr-01/01-REVIEW-DISPOSITION.md) |
| UI 审查 | 21/24；3 项建议 | [`01-UI-REVIEW.md`](planning/phases/01-cr-01/01-UI-REVIEW.md) |

详细命令、结果与未打包项见 [`VERIFICATION.md`](VERIFICATION.md)。
