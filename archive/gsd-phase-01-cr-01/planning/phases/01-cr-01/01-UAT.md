---
status: complete
phase: 01-cr-01
source: [01-VERIFICATION.md]
started: 2026-12-27T05:40:06Z
updated: 2026-12-27T05:54:48.498Z
---

## Current Test

[testing complete]

## Tests

### 1. 浏览器验收清单（28 条 Approved AC、S-01、S-02 与 D-16）

expected: |
  使用 `corepack pnpm dev:www` 启动开发服务器，打开 `/diff` 并执行以下浏览器清单。凡是指定夹具，使用 `docs/specs/fixtures/` 下固定夹具，不要修改它们；桌面布局使用 1280×800 视口。

  1. 基线结果复核（AC-001、AC-003~AC-009）：用 `nested-before.json`/`nested-after.json` 验证 `/user/age` changed、`/active` removed、`/role` added、总数 3 且 `/user` 不计入；用 `same.json` 分别对照 `same.json`、`whitespace-after.json`、`key-order-after.json` 验证 0 差异，并用 `scalar-equality-*` 验证字符串内部空白保留、`===` 边界且界面无比较规则开关（AC-004、AC-005、AC-007）；用 `duplicate-keys-*` 验证重复键 0 差异，用 `invalid-comment.json`/`invalid-trailing-comma.json` 验证解析错误且无 Diff/无部分结果（AC-003）；用 `type-null-*` 验证 `/id` 类型变化和 `/optional` removed 保留 `null`（AC-006）；用 `array-index-*`、`array-object-*` 验证按索引比较且不报告移动（AC-008）；用 `whole-container-*` 验证所有 added/removed 子节点状态、旧值保留和总数仅 4（AC-009）。
  2. 输入方式与格式拒绝（AC-002）：分别在 Before/After 两侧粘贴 `nested-before.json`/`nested-after.json` 文本并 Compare，结果与文件选择方式一致；分别选择本地 `.json` 文件并 Compare；再分别选择或粘贴 `unsupported.yaml`、`unsupported.xml`、`unsupported.csv`，确认均被拒绝，显示格式错误或仅支持 JSON 的提示，不执行 Diff，不展示部分结果。已有 `check-diff.ts` 覆盖解析器层面的格式拒绝，本项确认 UI 文件选择和粘贴链路。
  3. AC-010 与 AC-CR01-1~4：场景 A 在全新页面用非法 Before + 合法 After 比较，确认空状态 `No comparison result`、单侧错误、无部分结果和重试/中断按钮；改回合法输入恢复比较。场景 B 先比较 `{"n":1}` 与 `{"n":2}`（`/n` 一处变化，总数 1）；把 After 改成 `{` 并 Compare，确认只有 After 错误、旧图和摘要保留、结果区域精确显示 `Last valid result (current input is invalid)`（AC-CR01-1）；把 Before 也改成 `{` 并 Compare，确认两侧错误并存、旧图和旧提示保留；仅修复 After 为 `{"n":2}` 并 Compare，确认只有 Before 仍报错、旧图和旧提示保留（AC-CR01-2）；修复 Before 为 `{"n":2}` 并 Compare，确认总数 0、`No differences`、错误和旧提示消失（AC-CR01-3）；在新页面用 `{"n":1}` 与 `{` 验证首次错误只显示 After 错误、`No comparison result`、无旧图和旧提示（AC-CR01-4）。同时确认输入编辑只更新文本、不自动解析，点击 Compare 才校验，错误和旧提示在编辑期间保留到 Compare 开始。
  4. 视图、视觉编码与不可交互（AC-011~AC-014）：用 `visual-states-before.json`/`visual-states-after.json` 验证 1280×800 下 Before/After 左右并排、默认合并 Diff 画布并高亮差异、Tree 可选且非默认、Canvas→Tree→Canvas 切换不修改两侧原始 JSON（AC-011）；在 Canvas 验证 `/added` 绿色并显示 `"new"`、`/removed` 红色虚线并保留 `"old"`、`/changed` 黄色并显示 `1 → 2`、`/typeChange` 橙色并显示旧/新类型和 `1`/`"1"`、图例覆盖四类且同时有文字/符号；再比较 `edge-state-*` 验证未变化父节点到 `/child` 的连线随子节点标记为 changed（AC-012）；切到 Tree 验证四类状态颜色/符号、`/removed` 仍保留旧值 `"old"`、切换不修改原始输入（AC-013）；在 Diff Canvas 和 Tree 中分别尝试悬停、单击、双击、右键、复制、定位，确认均无交互、弹窗或跳转；用 `same.json` 打开 `/editor` 确认单 JSON 画布原有交互仍在（AC-014）。
  5. Only changes、节点上限与单份 JSON（AC-015~AC-018、AC-024）：用 `nested-*` 在 Canvas 和 Tree 中验证 Only changes 默认开启、保留 `/user/age`、`/active`、`/role` 和必要父节点 `/user`、隐藏未变化 `/user/name`，关闭后显示完整内容并包含 `/user/name`，再开启恢复聚焦，差异总数仍为 3（AC-015）；用 `node-limit-under-*`（1999 个合并节点、`/1997` removed）验证大数组双视图开启时仅保留根 `/` 与 `/1997`、关闭显示完整内容，且 Diff 正常渲染不超限（AC-016、AC-017）；用 `node-limit-over-*`（2001 个合并节点、`/1999` removed）验证显示 `DiffLimitExceeded`、无图/树/部分结果、Only changes 开关不能绕过上限（AC-018）；在 `/diff` 和 `/editor` 分别用 `same.json`、`node-limit-under-before.json`、`node-limit-over-before.json` 验证单份 JSON 画布不受 Diff 上限影响、原有超限行为不变（AC-018、AC-024）。同时确认 Compare 开始时重置为 Canvas、Only changes On、视口只居中一次；运行期间切换 Canvas/Tree、Only changes 或平移/缩放后，新结果沿用最新选择；验证 `/editor` 既有行为（AC-014、AC-024）。
  6. 10 秒超时可复现装置（AC-019、AC-020）：在 Compare 前打开 DevTools Console，执行一段替换 `window.Worker` 的脚本：假 Worker 收到 `compare` 后只发送一次 `{ type: "stage", stage: "after" }`（AC-019）或 `{ type: "stage", stage: "diff" }`（AC-020），之后保持不响应；点击 Compare，等待真实 10 秒看门狗，确认显示 `After JSON parsing timed out after 10 seconds.` / `Diff calculation timed out after 10 seconds.`、`Failed` 徽标、无部分图/树/摘要、无中断或重试按钮；刷新页面恢复原生 Worker。该装置固定制造“超时未完成”状态，不依赖机器快慢；Node 的 `diff-runtime.test.mjs` 已断言 9,999ms/10,000ms 精确边界。
  7. 隐私、存储与刷新（AC-021、AC-022）：用 `privacy-sentinel-before.json`/`privacy-sentinel-after.json` 比较并切换 Only changes 与视图，检查 Network 面板和现有分析事件记录，确认 `DIFF_PRIVACY_SENTINEL_BEFORE`、`DIFF_PRIVACY_SENTINEL_AFTER` 与两份 JSON 内容未上传或进入分析事件；检查 `localStorage`/`sessionStorage` 不含 Diff 输入、结果、视图和 Only changes 状态；刷新后确认回到 Idle、Canvas、Only changes On。
  8. 360px S-01、S-02 与运行期状态：在 360px 视口用 `nested-*` 和 `invalid-before.json`/`valid-after.json` 验证无横向溢出、错误/提示/徽标换行、文件名省略并带 title、文本框可滚动且至少 160px、画布保持 440px、图/树/图例除颜色外有文字或符号、Compare/Canvas/Tree/Only changes 可操作（S-01）；检查超限界面继续沿用现有标题/节点数提示，确认 `/diff` 保持当前无外部升级链接、`/editor` 的 `NotSupported` 保留现有 ToDiagram 链接（S-02 已确认沿用现状）；在宽布局差异的两次比较之间验证 D-16 运行期间平移/缩放保留，以及 Compare 期间输入框、文件选择器和 Compare 禁用、Canvas/Tree/Only changes 仍可交互。

result: pass

## Summary

total: 1
passed: 1
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

