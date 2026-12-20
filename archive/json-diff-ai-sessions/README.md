# JSON Diff 五层规范与开发全流程 AI 会话归档

> 归档快照：2026-12-20（Asia/Shanghai）  
> 仓库：`prompt_to_harness_shenlan/jsoncrack.com`  
> 分支：`course/ch04-baseline`  
> 归档时 HEAD：`38bfeddf`

## 归档范围

- **33 场历史会话（S01–S33）**：均以当前仓库根目录为 `cwd`，时间范围为 2026-12-12 至 2026-12-20，覆盖五层规范编写、评审修订、提示词优化、JSON Diff 四个开发任务及整体验收。
- **五层规范文档**：`BRIEF`（需求简报）、`SPEC`（规格说明）、`ACCEPTANCE`（验收标准）、`PLAN`（实施计划）、`TASKS`（任务拆分），以及需求原文快照、固定素材和素材索引。
- **提示词文档**：`docs_prompt/` 下的 21 份流程、任务与交接提示词。
- **开发证据**：TASK-01 至 TASK-04 的会话摘要、测试与构建结果、临时运行时检查脚本、Git 提交链和验收追溯表。
- **不包含本次归档执行会话** `01a29377-7df5-7631-a752-bbab5c264f49`：该会话正在生成本归档，纳入会造成自引用，可在归档结束后另行补录。

## 只读与完整性约定

- 原始 `docs/specs/`、`docs_prompt/`、源码和本机 Codex 会话原件均未移动、重命名或修改。
- `specs/` 与 `prompts/` 是归档时原文件的逐字节快照。
- `sessions/**/*.jsonl.gz` 是原始 Codex rollout 日志的 gzip 快照；解压后应与原件逐字节一致，校验值见 `SOURCE_HASHES.tsv`。
- 归档文件用于审阅和留证，建议保持只读；后续增补应追加新版本，不覆盖本快照。
- 原始会话包含系统提示、工具调用与内部推理文本，仅适合内部审计，外传前应先脱敏。

## 归档统计

| 项目 | 数量 / 大小 |
| --- | --- |
| 历史 AI 会话 | 33 场（S01–S33） |
| 原始会话日志 | 38.10 MiB |
| 压缩后会话日志 | 9.28 MiB（gzip） |
| 五层规范正文 | 5 份，共 1,057 行 |
| 规范素材 | 36 个 fixture 文件 + `INDEX.md` |
| 流程 / 任务提示词 | 21 份 |
| 当前分支相关提交 | 9 个（另记录 4 个重置前提交） |

## 时间线提示

1. **2026-12-12 至 12-13（S01–S08）**：早期环境验证、首次 Brief / SPEC / Acceptance 编写与评审，产生提交 `ccb170f0`、`abd21246`、`c0246b39`、`6e132fb1`。
2. **2026-12-16 04:28（S09）**：分支重置到 `e99288b4`，上述早期文档提交退出当前分支，但保留在 reflog 与本归档日志中。
3. **2026-12-16 至 12-19（S09–S16）**：重新建立最终五层规范；对应提交 `067d2e3c`、`0b3a1c5f`。随后补充 AC-009 / AC-006 需求澄清提示词并提交 `d783b5de`、`cc58fd90`。
4. **2026-12-20（S20–S33）**：按 TASK-01 → TASK-02 → TASK-03 → TASK-04 串行实现与验收，对应提交 `b2624ddf`、`9193555a`、`c73c7cea`、`3112982d`，最后补充任务提示词与交接摘要 `38bfeddf`。

## 阅读入口

| 入口 | 用途 |
| --- | --- |
| [`INDEX.md`](INDEX.md) | 总索引：阶段导航、33 场会话时间表、五层文档与提交速查 |
| [`SESSION_CARDS.md`](SESSION_CARDS.md) | 每场会话一张摘要卡：目标、产出、验证、提交与原文链接 |
| [`TRACEABILITY.md`](TRACEABILITY.md) | `BRIEF → SPEC → REQ → AC → TASK → 会话 → 提交/测试证据` 追溯 |
| [`VERIFICATION.md`](VERIFICATION.md) | TASK-01 至 TASK-04 的实际 lint、build、测试、浏览器验收记录 |
| [`ARTIFACTS.md`](ARTIFACTS.md) | 五层规范与固定素材清单及校验值 |
| [`PROMPTS_INDEX.md`](PROMPTS_INDEX.md) | 21 份流程 / 任务提示词索引 |
| [`COMMITS.md`](COMMITS.md) | 当前分支提交链及重置前历史提交 |
| [`SOURCE_HASHES.tsv`](SOURCE_HASHES.tsv) | 每场会话的原件路径、原始 SHA256、压缩件 SHA256 与大小 |
| [`MANIFEST.sha256`](MANIFEST.sha256) | 归档内全部文件的 SHA256 校验清单 |

## 目录速览

```text
archive/json-diff-ai-sessions/
├── README.md
├── INDEX.md
├── SESSION_CARDS.md
├── TRACEABILITY.md
├── VERIFICATION.md
├── ARTIFACTS.md
├── PROMPTS_INDEX.md
├── COMMITS.md
├── SOURCE_HASHES.tsv
├── MANIFEST.sha256
├── evidence/
│   └── diff-runtime-check.mjs
├── specs/                    # docs/specs 只读快照（五层文档、素材与原文）
├── prompts/                  # docs_prompt 只读快照（21 份提示词）
└── sessions/
    ├── 00_environment_and_baseline/
    ├── 01_brief_requirements/
    ├── 02_spec/
    ├── 03_acceptance/
    ├── 04_plan_tasks/
    ├── 05_task01_diff_model/
    ├── 06_task02_graph_mapping/
    ├── 07_task03_diff_page/
    ├── 08_task04_summary_acceptance/
    └── 99_misc/
```

## 原始日志查看方式

```bash
# 直接查看（不解压落盘）
gzip -dc sessions/05_task01_diff_model/S22_2026-12-20_task1-implement.jsonl.gz | less

# 校验解压后与原件的字节一致性（以 S22 为例）
sha256sum <(gzip -dc sessions/05_task01_diff_model/S22_2026-12-20_task1-implement.jsonl.gz)
```
