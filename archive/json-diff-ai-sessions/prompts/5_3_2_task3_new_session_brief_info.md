新会话交接摘要：TASK-03 双输入、运行时与错误状态

一、任务目标
- 按 docs_prompt/5_3_1_task3_prompt.md 执行 TASK-03，将已有差异模型与 DiffGraph 接入网页版 /diff。
- 实现 Before/After 双输入、本地 JSON 文件读取、严格解析、本地 Worker 计算、每阶段 10 秒超时、侧别错误状态、保留上次有效结果、节点超限失败以及零持久化。
- 本次只完成 TASK-03，不做差异摘要、“只看变化”开关、节点点击详情，也不写 localStorage/sessionStorage。
- 有效基线：docs/specs/fixtures/nested-before.json + nested-after.json。
- 错误边界：invalid-before + valid-after、valid-before + invalid-after 必须指明出错侧；首次错误空状态；已有有效结果时出错保留上次合并图并提示 stale。
- 超限边界：node-limit-over-before.json + node-limit-over-after.json 直接失败、不画图，提示不得含外链或产品升级链接。

二、允许与禁止改动范围
允许：
- 新增 apps/www/src/pages/diff.tsx。
- 新增 apps/www/src/features/diff/**。
- 可选新增 apps/www/src/store/useDiff.ts（本次未创建，非必需）。
- 在 apps/www/src/layout/PageLayout/Navbar.tsx 增加 /diff 普通入口。
- DiffGraph 的 maxRenderableNodes 必须按以下规则计算并传入：
  Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500
- 超限提示必须自建，不得包含外部产品升级链接。
- 不引入新依赖。

禁止：
- 不修改单输入 6 个禁区文件：
  apps/www/src/pages/editor.tsx
  apps/www/src/features/editor/**
  apps/www/src/store/useFile.ts
  apps/www/src/store/useJson.ts
  packages/jsoncrack-react/src/parser.ts（单输入解析器）
  packages/jsoncrack-react/src/JSONCrackComponent.tsx
- 不复用带外链的 NotSupported.tsx。
- 不写 localStorage/sessionStorage，不调用 useFile/useJson/useSessionStorage。
- 不抢做差异摘要、“只看变化”开关、节点点击详情。
- 不修改 docs/specs/SPEC.md、ACCEPTANCE.md、BRIEF.md、fixtures、apps/vscode/src/App.tsx。

三、已完成内容
- 新增独立本地状态页面 /diff：apps/www/src/pages/diff.tsx、DiffPage.tsx。
- 使用局部 React reducer 状态，不持久化；刷新后输入与结果清空。
- Before/After 两侧均支持粘贴与本地 .json 文件选择；文件通过 File.text() 读取；仅接受 .json，YAML/XML/CSV 扩展名直接拒绝；粘贴内容走严格 JSON 解析。
- 使用本地 Worker 打包执行：
  1) 严格解析 Before；
  2) 严格解析 After；
  3) 计算 DiffModel。
- Worker 运行时对 Before 解析、After 解析、Diff 计算分别启动独立 10,000ms 看门狗；超时后 terminate Worker、忽略迟到消息、不产生部分结果；无中断、重试或部分结果按钮。
- 状态机实现：
  - 首次解析/文件错误：空状态并指明 Before/After 侧。
  - 已有有效结果后解析错误/超时/Diff 错误：保留上次有效图并显示 stale 提示。
  - 修改对应侧输入后清除该侧错误并恢复可比较状态；重新比较成功后替换为新结果。
- 节点上限：
  - DiffPage 中计算 maxRenderableNodes = Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500。
  - 比较前按完整合并图节点数判断，超过上限时清空 model 并直接显示 DiffLimitExceeded，画布隐藏。
  - DiffLimitExceeded 为自建提示，无外链、无升级文案。
- DiffGraph 通过 DiffGraphClient.tsx + next/dynamic(ssr:false) 加载，避免静态导出时浏览器 API 报错。
- Navbar Tools 菜单新增 JSON Diff -> /diff 入口；未接入编辑器状态或图回调。
- 完成桌面/移动端响应式样式与测试标识。
- 未修改任何禁区文件，未引入新依赖。

四、当前 git diff --stat 输出（只读实时结果）
 apps/www/src/layout/PageLayout/Navbar.tsx | 10 ++++++++++
 1 file changed, 10 insertions(+)

说明：新增的 diff 页面与 feature 文件尚未被 git 跟踪，因此不出现在 git diff --stat 中。

五、当前 git status --short --untracked-files=all 输出（只读实时结果）
 M apps/www/src/layout/PageLayout/Navbar.tsx
?? apps/www/src/features/diff/DiffGraphClient.tsx
?? apps/www/src/features/diff/DiffInputPanel.tsx
?? apps/www/src/features/diff/DiffLimitExceeded.tsx
?? apps/www/src/features/diff/DiffPage.tsx
?? apps/www/src/features/diff/DiffResult.tsx
?? apps/www/src/features/diff/diff.worker.ts
?? apps/www/src/features/diff/index.ts
?? apps/www/src/features/diff/messages.ts
?? apps/www/src/features/diff/runtime.ts
?? apps/www/src/features/diff/state.ts
?? apps/www/src/features/diff/styles.ts
?? apps/www/src/features/diff/types.ts
?? apps/www/src/features/diff/useDiffComparison.ts
?? apps/www/src/pages/diff.tsx
?? docs_prompt/5_1_1_task1_prompt.md
?? docs_prompt/5_2_1_task2_prompt.md
?? docs_prompt/5_3_1_task3_prompt.md

六、关键文件
- 任务说明：docs_prompt/5_3_1_task3_prompt.md
- 页面入口：apps/www/src/pages/diff.tsx
- 页面外壳：apps/www/src/features/diff/DiffPage.tsx
- 双输入组件：apps/www/src/features/diff/DiffInputPanel.tsx
- 结果与错误展示：apps/www/src/features/diff/DiffResult.tsx
- 自建超限提示：apps/www/src/features/diff/DiffLimitExceeded.tsx
- 客户端 DiffGraph 包装：apps/www/src/features/diff/DiffGraphClient.tsx
- Worker：apps/www/src/features/diff/diff.worker.ts
- 运行时与 10 秒看门狗：apps/www/src/features/diff/runtime.ts
- 状态机与错误判断：apps/www/src/features/diff/state.ts
- 比较流程 Hook：apps/www/src/features/diff/useDiffComparison.ts
- 文案、类型、样式、导出：messages.ts、types.ts、styles.ts、index.ts
- 导航入口：apps/www/src/layout/PageLayout/Navbar.tsx

七、验证结果与已知情况
已通过：
- pnpm turbo run lint：4 tasks successful。
- pnpm turbo run build：3 tasks successful，/diff 静态导出成功。
- 虚拟时钟测试（/tmp/diff-runtime-check.mjs）：9,999ms 不超时；10,000ms 的 Before 解析、After 解析、Diff 计算分别超时；Worker 被终止；迟到消息被忽略；取消任务正常。
- Playwright 浏览器验收：
  - nested 基线合并图正确显示 age 20 -> 21、active true、role "student"。
  - 首次 Before/After 错误均指明侧别并显示空状态；已有结果后出错保留上次图并显示 stale；修复后可恢复比较。
  - 两侧本地 JSON 上传正常；YAML/XML/CSV 被拒绝；粘贴 YAML 显示解析错误。
  - duplicate-keys 与键序变化比较为零差异。
  - 1999 节点素材正常渲染；2001 节点素材直接显示超限提示、画布隐藏、提示无链接。
  - 隐私哨兵未出现在网络请求中；localStorage/sessionStorage 为空；刷新后输入与结果清空。
  - 受控 Worker 验证 Before/After/Diff 三类超时约 10 秒后显示正确提示，无部分结果。
  - 1280x800 双输入并排；360px 纵向排列且无横向溢出。
  - 浏览器 console error 为 0。

构建副作用与清理：
- next-sitemap 构建会改写 apps/www/public/sitemap-0.xml。
- Next 构建会改写 apps/www/next-env.d.ts，将 .next/dev/types/routes.d.ts 改为 .next/types/routes.d.ts。
- 这两项当前均已还原，不在 git 改动列表中；后续重跑 build 后需再次检查并还原。

八、遗留问题与注意事项
- TASK-03 范围内无已知功能缺陷或未完成项。
- 新增文件尚未 git add；git diff --stat 只显示已跟踪的 Navbar 改动，属于正常现象。
- docs_prompt/ 下 3 个 prompt 文件为既有未跟踪文件，保留原状，不要删除或提交。
- /tmp/diff-runtime-check.mjs 位于仓库外，不属于提交内容。
- 当前环境 pnpm 不在 PATH，使用 /tmp/pnpm-cli/node_modules/.bin/pnpm。
- 当前 sandbox 下 .git 只读，直接 git checkout -- 可能因 index.lock 失败；还原工作区文件可用 git show HEAD:path > path 或 apply_patch。
- 构建中的 next/font 需要访问 fonts.googleapis.com，沙箱网络受限时需按现有环境方式放行。
- 仓库当前仅存在 packages/jsoncrack-react/test/diff-model.test.mjs；TASK-03 的 Web 运行时虚拟时钟检查由 /tmp/diff-runtime-check.mjs 完成。
- TASK-04 的差异摘要、“只看变化”开关、树形视图/视图切换尚未实现，属后续任务，不在 TASK-03 范围内。

九、下一步
1. 若只需交付 TASK-03：复核代码后仅暂存允许路径，不要加入 docs_prompt/ 下提示文件，也不要加入构建副作用文件。
2. 如需提交，建议添加：
   apps/www/src/pages/diff.tsx
   apps/www/src/features/diff/**
   apps/www/src/layout/PageLayout/Navbar.tsx
3. 提交前重新确认 git status，确保 sitemap-0.xml 与 next-env.d.ts 无改动。
4. 若用户要求继续 TASK-04，再实现差异摘要、默认开启的“只看变化”筛选、视图切换与只读树形视图，并执行整体验收。

十、验证命令
标准入口（当前环境 pnpm 不在 PATH 时替换为 /tmp/pnpm-cli/node_modules/.bin/pnpm）：

cd /home/zhengguoxian/prompt_to_harness_shenlan/jsoncrack.com
/tmp/pnpm-cli/node_modules/.bin/pnpm turbo run lint
/tmp/pnpm-cli/node_modules/.bin/pnpm turbo run build
node --test packages/jsoncrack-react/test/diff-model.test.mjs
node /tmp/diff-runtime-check.mjs
/tmp/pnpm-cli/node_modules/.bin/pnpm dev:www

浏览器验收入口：
http://localhost:3000/diff

最终状态核对：
git diff --stat
git status --short --untracked-files=all