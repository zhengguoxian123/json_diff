# 规范与证据清单

本页记录归档时纳入的五层规范、需求原文、固定素材和辅助证据。所有文件均为只读快照；原始 `docs/specs/` 未被修改。

## 1. 五层规范与来源文档

| 文档 | 归档文件 | 行数 | 字节数 | SHA256 | 最终产出会话 |
| --- | --- | ---: | ---: | --- | --- |
| 需求简报 BRIEF | [`specs/BRIEF.md`](specs/BRIEF.md) | 65 | 15,290 | `5efead0bfcb6515e16a93f7a625a86753ff3a4c23f4c2a85ab12e554625f6e75` | S11 |
| 规格说明 SPEC | [`specs/SPEC.md`](specs/SPEC.md) | 113 | 20,738 | `f0e2079e26e8284b15118820b7caf49d8802a68f7a2f1f1debde4edacc922c1c` | S12 |
| 验收标准 ACCEPTANCE | [`specs/ACCEPTANCE.md`](specs/ACCEPTANCE.md) | 350 | 25,849 | `451cea4eba27a9e4867ce859705a926db9f7ca3ae5a3a79fac0286fbf2a2da87` | S13 |
| 实施计划 PLAN | [`specs/PLAN.md`](specs/PLAN.md) | 193 | 25,190 | `41e4b2050c1dccf1cdedbf4b02d70dc38fe56fa758cfaa3afa3e9b18dc7f74b0` | S16 |
| 任务拆分 TASKS | [`specs/TASKS.md`](specs/TASKS.md) | 336 | 31,974 | `cb4421b51e0166da8b00cd6d77b013a78fc7b03b699b4c29b1ed5f3122666e8f` | S16 |
| 需求原文快照 | [`specs/sources/requirement-note.md`](specs/sources/requirement-note.md) | — | 1,431 | `e050c2c21e3a732ad14456eaa920ccc4baed069f31906fff3becc3a3a9a7b85f` | S10 |
| 固定素材索引 | [`specs/fixtures/INDEX.md`](specs/fixtures/INDEX.md) | — | 5,628 | `7f6848fe1aadc76f24f43aeba0887abb723ea12e171d6f13cfb63036f29d3145` | S13 |

## 2. 固定素材（36 个）

归档目录 [`specs/fixtures/`](specs/fixtures/) 内含 36 个 fixture 文件和 `INDEX.md`。按用途分组：

- 等价与键序：`same.json`、`whitespace-after.json`、`key-order-after.json`、`scalar-equality-*`
- 嵌套与类型：`nested-*`、`type-null-*`、`edge-state-*`、`visual-states-*`
- 数组与整棵容器：`array-index-*`、`array-object-*`、`whole-container-*`
- 严格 JSON 与异常：`duplicate-keys-*`、`invalid-*`、`unsupported.*`
- 规模与上限：`node-limit-under-*`（1999 节点）、`node-limit-over-*`（2001 节点）
- 隐私：`privacy-sentinel-*`

## 3. 流程 / 任务提示词（21 份）

完整快照位于 [`prompts/`](prompts/)，逐项说明见 [`PROMPTS_INDEX.md`](PROMPTS_INDEX.md)。

## 4. 开发证据

| 证据 | 位置 | 说明 |
| --- | --- | --- |
| 运行时超时脚本 | [`evidence/diff-runtime-check.mjs`](evidence/diff-runtime-check.mjs) | 5,269 字节；SHA256 `203a5c2e43d00b73b5f2f88dee57e3c8639ef30fc0067a1a49620cba79aceafa`；验证 9,999ms/10,000ms 阈值与迟到结果忽略 |
| 会话原件映射 | [`SOURCE_HASHES.tsv`](SOURCE_HASHES.tsv) | 每场会话的来源路径、原件 SHA256、gzip SHA256、原始/压缩大小 |
| 全归档校验 | [`MANIFEST.sha256`](MANIFEST.sha256) | 归档内全部文件的 SHA256 |
| 提交记录 | [`COMMITS.md`](COMMITS.md) | 当前分支 9 个相关提交与重置前 4 个历史提交 |

## 5. 副本说明

- `specs/` 是归档时 `docs/specs/` 的逐字节副本，共 43 个文件：5 份五层规范、1 份需求原文、1 份素材索引、36 个 fixture。
- `prompts/` 是归档时 `docs_prompt/` 的逐字节副本，共 21 个文件。
- 归档中未复制构建产物（如 `.next/`、`dist/`）和源码文件；源码状态由 Git 提交链与原始会话中的 patch 记录体现。
