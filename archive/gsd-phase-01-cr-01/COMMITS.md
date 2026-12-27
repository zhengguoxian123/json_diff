# Git 提交记录

归档分支：`gsd_test`（跟踪 `json_diff/gsd_test`）  
归档内容基线 HEAD：`a1a3b417`  
对比基线：`194b20a6`（`course/ch04-baseline` / `json_diff/main`）  
远端：`https://github.com/zhengguoxian123/json_diff.git`

## 1. `gsd_test` 提交链（22 个）

下表按 `course/ch04-baseline..gsd_test` 的时间顺序列出全部提交。规模来自 `git show --shortstat`。

| 提交 | 本地时间（UTC+8） | 说明 | 规模 | 关联会话 |
| --- | --- | --- | --- | --- |
| `2f81b28a` | 2026-12-26 15:09:18 | `docs: map existing codebase` | 7 files, +1535 | S35 |
| `375fa1a5` | 2026-12-26 17:37:39 | `docs: 确认 CR-01 文案与超限行为并同步规格` | 5 files, +169/-24 | S34 起草、S36 提交 |
| `0643ce4f` | 2026-12-26 20:57:29 | `docs: ingest 3 docs from docs/specs (#2387)` | 14 files, +756 | S37 |
| `4ddd1ca2` | 2026-12-26 21:13:58 | `docs: finalize ingest 3 docs from docs/specs (#2387)` | 4 files, +123/-123 | S37 |
| `cbb5198b` | 2026-12-26 21:16:11 | `docs: create onboarding summary` | 1 file, +19 | S37 |
| `95f8b3fa` | 2026-12-26 22:13:27 | `docs(01): capture phase context` | 2 files, +350 | S38 |
| `0ba5ff29` | 2026-12-26 22:13:51 | `docs(state): record phase 1 context session` | 1 file, +11/-4 | S38；`gsd_test` 创建起点 |
| `5086b855` | 2026-12-27 09:10:50 | `docs(01): UI design contract` | 1 file, +234 | S41 |
| `35919601` | 2026-12-27 09:15:34 | `docs(01): UI design contract`（中文修订） | 1 file, +19/-21 | S41 |
| `675ad9ba` | 2026-12-27 09:46:26 | `docs(01): research phase domain` | 1 file, +882 | S42 |
| `87997ce5` | 2026-12-27 09:47:02 | `docs(phase-1): add validation strategy` | 1 file, +90 | S42 |
| `770290b6` | 2026-12-27 11:00:09 | `docs(01): create phase plan` | 6 files, +1583/-19 | S42 |
| `e6fb047e` | 2026-12-27 11:43:02 | `docs(01): rewrite phase 1 planning docs in Chinese` | 3 files, +492/-492 | S42 |
| `b749c7ec` | 2026-12-27 11:44:21 | `chore: sync planning state and generated files` | 5 files, +241/-149 | S42 |
| `df2c0358` | 2026-12-27 12:21:11 | `docs(01): revise phase 1 plan and quality report` | 4 files, +473/-176 | S42 |
| `1b0a8ae0` | 2026-12-27 12:27:27 | `test(01-01): add CR-01 state, runtime, and worker tests` | 3 files, +893 | S43（预期红灯） |
| `ab5740c1` | 2026-12-27 12:31:00 | `feat(01-01): implement CR-01 comparison state and runtime contracts` | 5 files, +137/-94 | S43（核心转绿） |
| `36848774` | 2026-12-27 12:33:45 | `feat(01-01): wire CR-01 state and viewport behavior into diff UI` | 5 files, +157/-90 | S43 |
| `d1214dbc` | 2026-12-27 12:40:20 | `test(01-02): add diff contract tests` | 1 file, +291 | S43（预期红灯） |
| `c82974ef` | 2026-12-27 13:20:18 | `feat(01-02): harden diff layout wrapping for narrow screens` | 1 file, +18 | S43（样式转绿） |
| `9733e2c6` | 2026-12-27 13:57:01 | `docs(01): complete UAT and mark phase 1 complete` | 14 files, +1140/-123 | 收尾会话（用户 `pass` 后） |
| `a1a3b417` | 2026-12-27 14:14:23 | `docs: add phase 1 prompt and discussion records` | 10 files, +188 | 收尾会话（`docs_prompt/6_*.md`） |

## 2. 分支指针与推送

| 时间 | 动作 | 结果 |
| --- | --- | --- |
| 2026-12-27 S39 | `git switch --no-track -c gsd_test 0ba5ff29` | 从 `0ba5ff29` 创建 `gsd_test`，保留 `2f81b28a..0ba5ff29` 的 7 个提交 |
| 2026-12-27 S39 | `git branch -f course/ch04-baseline 194b20a6` | 旧分支 `course/ch04-baseline` 与 `json_diff/main` 对齐到 `194b20a6`；`gsd_test` 不受影响 |
| 2026-12-27 收尾会话 | `git -c http.version=HTTP/1.1 push json_diff gsd_test:gsd_test` | 重试后成功推送；`gsd_test` 跟踪 `json_diff/gsd_test`，远端 HEAD 为 `a1a3b417` |
| 本次归档 | 归档提交 | 本目录以单独提交追加到 `gsd_test` 并推送；不计入上方 22 个功能/文档提交 |

## 3. Reflog 中的已回退提交

| 提交 | 本地时间 | 说明 | 状态 |
| --- | --- | --- | --- |
| `325576cc` | 2026-12-26 | `docs: ingest 3 docs from docs/specs (#2387)`；初次 ingest 生成四阶段规划（14 files, +897） | S36 中执行 `git reset --hard 375fa1a5` 后退出当前分支，仅保留在 reflog/对象库；最终 ingest 由 S37 的 `0643ce4f`/`4ddd1ca2` 完成 |

## 4. 基线及此前历史

| 提交 | 说明 | 备注 |
| --- | --- | --- |
| `1adcfaed` | `docs: 归档 JSON Diff 全流程 AI 开发会话` | 上一归档 `archive/json-diff-ai-sessions/`（S01–S33） |
| `194b20a6` | `docs: 新增 JSON Diff 作业验收证据 PDF` | 当前 `course/ch04-baseline` 与 `json_diff/main` 指向的基线 |

## 5. 工作区说明

- 归档开始前，`gsd_test` 工作区无生产代码改动；`docs_prompt/6_*.md` 已随 `a1a3b417` 提交。
- 归档仅新增 `archive/gsd-phase-01-cr-01/`，不修改 `docs/specs/`、`docs_prompt/`、`.planning/` 或源码。
- 归档前的最后提交链与验证结果可由 `git log --oneline 194b20a6..a1a3b417`、`01-VERIFICATION.md`、`01-UAT.md` 交叉核验。
