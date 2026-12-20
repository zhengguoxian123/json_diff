# 验证记录

本页汇总各任务在原会话中实际执行过的验证命令与结果。完整命令输出保留在对应原始日志中；本页只做索引和摘录。

## 0. 环境

- Node.js：`v24.22.0`
- 包管理器：仓库锁定 `pnpm@10.20.0`；会话环境中常通过临时路径 `/tmp/pnpm-cli/node_modules/.bin/pnpm` 调用。
- 浏览器验收：Playwright MCP，使用 `pnpm dev:www` 启动 `http://localhost:3000`。
- 说明：部分步骤会生成构建副作用（如 `apps/www/public/sitemap-0.xml`、`next-env.d.ts`），原会话已按需还原；归档开始时工作区仍有一处既有未提交改动 `M apps/www/public/sitemap-0.xml`，不是本次归档造成的。

## 1. TASK-01 — 纯逻辑差异模型（S22）

执行结果：

```text
pnpm --filter jsoncrack-react lint
  -> tsc / eslint / prettier 检查通过

pnpm --filter jsoncrack-react build
  -> vite build + tsc 通过
  -> 输出 dist/diff.js、dist/index.js 等

node packages/jsoncrack-react/scripts/check-diff.ts
  -> All 9 check-diff groups passed.

node --test packages/jsoncrack-react/test/diff-model.test.mjs
  -> tests 1, pass 1, fail 0
```

覆盖要点：严格 JSON 解析、重复键、对象键序忽略、嵌套派生、`null`/类型变化、标量 `===`、数组索引与对象元素、整棵容器增删、无 React 子入口导出。

## 2. TASK-02 — 合并图映射与画布适配（S25）

执行结果：

```text
pnpm --filter jsoncrack-react lint
  -> 通过

pnpm --filter jsoncrack-react build
  -> 通过；dist/diff.js 保持无 React/UI 依赖

node packages/jsoncrack-react/scripts/check-diff.ts
  -> All 12 check-diff groups passed.
```

覆盖要点：removed/added 完整子树、旧/新值与类型、视觉状态映射、连线状态随目标子节点、1999/2001 节点与显式上限、筛选不可绕过上限、既有默认 `json` 渲染路径不变。

## 3. TASK-03 — `/diff` 页面、Worker 与错误状态（S30、S31）

执行结果：

```text
pnpm turbo run lint
  -> 4 tasks successful

pnpm turbo run build
  -> 3 tasks successful；/diff 静态导出成功

node /tmp/diff-runtime-check.mjs
  -> 9,999ms 不超时；10,000ms 的 Before 解析、After 解析、Diff 计算分别超时
  -> 超时后终止 Worker、忽略迟到结果、取消任务正常
```

浏览器验收（playwright MCP）：

- `/diff` 路由与 Tools 菜单入口正常。
- Before/After 双输入与本地 `.json` 文件读取正常；YAML/XML/CSV 被拒绝；粘贴 YAML 触发解析错误。
- 首次单侧错误显示对应侧与空状态；已有有效结果时保留上次结果并显示 stale；修复后可恢复。
- `nested` 基线合并图正确展示 `age: 20 → 21`、`active: true`、`role: "student"`。
- 键序变化与相同输入差异为 0；1999 节点正常，2001 节点直接超限且不展示画布。
- 隐私哨兵未出现在请求中；`localStorage`/`sessionStorage` 为空；刷新后清空。
- 受控 Worker 验证三类 10 秒超时，无部分结果、无重试/中断按钮。
- `1280×800` 双输入并排；`360px` 纵向排列且无横向溢出；console error 为 0。

S31 补充验证与提交：

- 节点宽度按实际差异文本（如 `10 → 5`）计算；扩展 `check-diff.ts` 回归断言。
- `diff-model.test.mjs`、`check-diff.ts`、相关 lint/build 通过。
- 提交 `c73c7cea`：17 个文件，+1421 / -1。

运行时检查脚本快照：[`evidence/diff-runtime-check.mjs`](evidence/diff-runtime-check.mjs)  
脚本 SHA256：`203a5c2e43d00b73b5f2f88dee57e3c8639ef30fc0067a1a49620cba79aceafa`

## 4. TASK-04 — 摘要、筛选、双视图与整体验收（S33）

执行结果：

```text
pnpm --filter jsoncrack-react lint && pnpm --filter jsoncrack-react build
  -> 通过

node packages/jsoncrack-react/scripts/check-diff.ts
  -> All 13 check-diff groups passed.

pnpm --filter www lint && pnpm --filter www build
  -> 通过

pnpm --filter vscode lint && pnpm --filter vscode build
  -> 通过

node --test packages/jsoncrack-react/test/diff-model.test.mjs
  -> 通过

node /tmp/diff-runtime-check.mjs
  -> 通过（9,999ms/10,000ms 阈值与迟到结果忽略）
```

浏览器整体验收：

- `1280×800` 与 `360px`：摘要、四态图例、符号/文字非颜色辨识、默认“只看变化”、Canvas/Tree 切换、零差异空态正常。
- 全部差异素材、键序零差异、1999/2001 节点上限、解析错误与 stale 结果、隐私哨兵与 storage、只读交互限制均通过。
- `/editor` 回归：`same.json` 画布点击弹窗与 Tree 视图正常；1999 节点可渲染且可交互；2001 节点保留原 “Time to upgrade!” 超限行为。
- 构建副作用已清理，验收截图已按会话清理，dev 服务已停止。

提交：

- `3112982d`：TASK-04 代码，10 个文件，+752 / -32。
- `38bfeddf`：5 份 TASK 提示词与交接摘要，+193。

## 5. 当前分支验证结论

- 自动/脚本验证：`lint`、`build`、模型单测、`check-diff` 13 组、运行时超时脚本全部通过。
- 浏览器验证：TASK-03 与 TASK-04 的整体验收均记录通过。
- 追溯完整性：27 条 Approved REQ、24 条 AC 在 `TASKS.md` 中均有落点；6 条 Deferred 未纳入实现和验收。
- 局限：本归档只证明历史会话中记录的执行结果；如需对外交付，仍建议在目标机器上重新执行一遍验证命令。
