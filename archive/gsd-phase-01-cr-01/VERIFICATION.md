# 验证记录

本页汇总 Phase 01（CR-01）的自动化测试、验证门禁、浏览器 UAT、安全审查、代码审查与 UI 审查结果。原始输出保留在 S43 会话日志、`01-VERIFICATION.md`、`01-UAT.md` 与其他阶段文档中。

## 1. 环境与验证入口

- 运行时：Node.js `v24.22.0`；包管理器 `pnpm@10.20.0`（通过 `corepack pnpm` 调用）。
- 浏览器验收：Playwright MCP，开发服务器 `corepack pnpm dev:www`，桌面视口 `1280×800`、移动视口 `360×800`。
- 测试框架：Node 内置 `node:test` / `node:assert/strict`，不新增测试依赖或 CI 脚本。
- 主要证据文件：`planning/phases/01-cr-01/01-VERIFICATION.md`、`01-VALIDATION.md`、`01-UAT.md`、`01-SECURITY.md`、`01-REVIEW.md`、`01-UI-REVIEW.md`。

## 2. 自动化验证结果（S43）

| 检查项 | 命令 / 依据 | 结果 | 来源 |
| --- | --- | --- | --- |
| Node 24 测试（5 个文件） | `node --test --test-isolation=none apps/www/test/diff-state.test.mjs apps/www/test/diff-runtime.test.mjs apps/www/test/diff-worker.test.mjs apps/www/test/diff-contract.test.mjs packages/jsoncrack-react/test/diff-model.test.mjs` | **37 tests, 37 pass, 0 fail** | `01-VERIFICATION.md` |
| 差异模型 / 构建产物检查 | `node packages/jsoncrack-react/scripts/check-diff.ts` | **All 13 check-diff groups passed.** | `01-VERIFICATION.md` |
| Monorepo lint | `pnpm turbo run lint` | **4 successful / 4 tasks** | `01-VERIFICATION.md` |
| Monorepo build | `pnpm turbo run build` | **3 successful / 3 tasks** | `01-VERIFICATION.md` |
| Artifact must-haves | `gsd_run query verify.artifacts`（两份 PLAN） | 12/12 与 2/2 passed | `01-VERIFICATION.md` |
| 阶段验证结论 | `01-VERIFICATION.md` frontmatter | `status: passed`；**54/54** must-haves；**19/19** decisions；`behavior_unverified: 0`；`overrides_applied: 0` | `01-VERIFICATION.md` |
| 验证策略状态 | `01-VALIDATION.md` frontmatter | `status: validated`；`nyquist_compliant: true`；`wave_0_complete: true` | `01-VALIDATION.md` |

### 测试先行门禁

| 门禁 | 预期 | 结果 |
| --- | --- | --- |
| G1 核心测试红灯 | `diff-state`/`diff-runtime`/`diff-worker` 因目标导出与契约未实现而失败 | 红灯成立，失败原因指向缺失契约 |
| G2 核心测试转绿 | 三个新测试文件全部通过 | `fail 0` |
| G3 UI 接线编译 | 新契约接入 UI 后，三个测试 + `www` lint 通过 | 通过 |
| G4 静态契约红灯 | `diff-contract.test.mjs` 的 360px 样式断言失败 | 红灯成立，未先改生产代码 |
| G5 完整验收转绿 | 全套自动化 + lint/build + 浏览器清单 | 全部通过 |

对应提交：`1b0a8ae0`（核心测试）→ `ab5740c1`（核心实现）→ `36848774`（UI 接线）→ `d1214dbc`（契约测试）→ `c82974ef`（360px 样式加固）。

## 3. 浏览器 UAT 结果

| 项目 | 结果 |
| --- | --- |
| UAT 文件 | `planning/phases/01-cr-01/01-UAT.md` |
| 状态 | `status: complete`；`result: pass` |
| 验收范围 | 1 个浏览器验收项：28 条 Approved AC（`AC-001`~`AC-024`、`AC-CR01-1`~`AC-CR01-4`）、`S-01`、`S-02` 与 `D-16` |
| 汇总 | `total: 1`、`passed: 1`、`issues: 0`、`pending: 0`、`skipped: 0`、`blocked: 0` |
| 用户确认 | S43 完成浏览器检查并生成 `human_needed` UAT；收尾会话中用户回复 **`pass`**，随后完成阶段提交 `9733e2c6` |

浏览器检查覆盖：

1. 基线与比较语义：`nested`、`same`、空白、键序、标量 `===`、重复键、非法 JSON、`type-null`、数组索引、整棵树增删。
2. 输入链路：粘贴与本地 `.json` 文件一致；YAML/XML/CSV 被拒绝且无 Diff/部分结果。
3. AC-010 与 AC-CR01-1~4：首次错误空状态；已有旧结果时保留旧图/摘要；单侧与双侧独立错误；精确显示 `Last valid result (current input is invalid)`；修复后重新比较清除错误/提示并归零。
4. 视图与视觉编码：1280×800 双输入并排、默认 Canvas、Tree 可选、四类状态颜色/符号/旧新值、连线状态与图例、Diff 只读交互限制、`/editor` 回归。
5. Only changes、节点上限与单份 JSON：1999 节点正常、2001 节点超限且不可绕过、`/diff` 与 `/editor` 上限行为隔离。
6. 超时与错误：用假 Worker 装置触发真实 10 秒看门狗，覆盖 Before/After 解析与 Diff 计算超时；无重试/中断/部分结果。
7. 隐私与持久化：Network/分析事件不含隐私哨兵；`localStorage`/`sessionStorage` 为空；刷新回默认。
8. 360px 与运行期状态：无横向溢出、错误/提示/徽标换行、文件名省略、最小高度与 440px 画布；Compare 期间输入禁用而视图/过滤/平移缩放可交互，D-16 视口保留。

## 4. 安全审查

| 项目 | 结果 |
| --- | --- |
| 文件 | `planning/phases/01-cr-01/01-SECURITY.md` |
| 状态 | `status: verified`；`threats_open: 0` |
| 威胁登记 | 8 项（`T-01-01`~`T-01-07`、`T-01-SC`）全部 `closed` |
| 接受风险 | 无（Accepted Risks Log 为空） |

覆盖主题：Worker 超时与看门狗 DoS 防护；错误文本安全渲染与 ARIA；运行/文件读取竞态与单次结算；旧结果提示语义；本地计算、零网络、零 storage；静态契约门禁；无新依赖安装。

## 5. 代码审查与 UI 审查

### 代码审查

- `01-REVIEW.md`：审查 14 个源码/测试文件；`critical: 0`、`warning: 3`、`info: 2`、`total: 5`；`status: issues_found`。
- `01-REVIEW-DISPOSITION.md`：5 项均为 `open`（advisory），不作为阶段阻塞项。

| 编号 | 级别 | 摘要 |
| --- | --- | --- |
| WR-01 | warning | 未完成的 `file.text()` 可能在用户继续编辑或 Compare 启动后覆盖新状态 |
| WR-02 | warning | Tree → Canvas 重新挂载后，已有旧模型的结果画布未自动适配/居中 |
| WR-03 | warning | 节点上限后的 `file-error` 保留旧 `limit` 状态，结果区可能仍显示超限而非文件错误 |
| IN-01 | info | 无模型全局错误恢复文案与 UI-SPEC 精确文案不一致 |
| IN-02 | info | 可配置超时文案硬编码为 10 秒 |

### UI 审查

`01-UI-REVIEW.md` 总分 **21/24**，未发现阻断性视觉或交互缺陷。

| 维度 | 分数 | 要点 |
| --- | ---: | --- |
| Copywriting | 3/4 | 核心 CR-01 文案精确；无模型全局错误恢复文案与 UI-SPEC 不一致 |
| Visuals | 3/4 | 层级与响应式堆叠清晰；桌面→窄屏缩放后保留相机可能需手动 Fit |
| Color | 4/4 | 强调色、四态语义色、状态色、焦点环与非颜色线索符合契约 |
| Typography | 3/4 | 权重符合；CR-01 修改的状态/错误文字为 13px 而非声明的 14px |
| Spacing | 4/4 | 仅增加换行/最小宽度规则，既有间距与移动端高度保留 |
| Experience Design | 4/4 | 状态覆盖、ARIA、旧结果保留、运行期禁用与 D-16 视口策略均满足 |

## 6. 结论与备注

- Phase 1 的自动化与人工验收门均已通过；`gsd_test` 上 22 个提交形成完整实现与收尾链。
- `CH06_QUALITY_REPORT.md` 是执行前修订稿，明确声明“仅静态复核计划与验收安排，不代表实现已通过”；实现通过的最终证据是 `01-VERIFICATION.md`、`01-UAT.md`、测试输出与提交链。
- 代码审查的 3 warning + 2 info 与 UI 审查 3 项建议记录为后续改进项，不阻塞本阶段验收。
