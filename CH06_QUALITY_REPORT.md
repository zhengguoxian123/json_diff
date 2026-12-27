# CH06 第一阶段质量报告（修订稿）

**更新日期：** 2026-12-27  
**阶段：** Phase 1 — CR-01 行为修复与测试覆盖  
**报告性质：** 基于修订后的 `01-01-PLAN.md`、`01-02-PLAN.md` 和 `01-VALIDATION.md`，对照 `docs/specs/ACCEPTANCE.md`、现有测试与基线代码做静态复核。本次只修订计划、验证安排和本报告，未执行开发任务、测试、构建或浏览器验收，因此不对实现结果下“通过/失败”结论。

## 1. 本次修订说明

修订文件：

- `.planning/phases/01-cr-01/01-01-PLAN.md`
- `.planning/phases/01-cr-01/01-02-PLAN.md`
- `.planning/phases/01-cr-01/01-VALIDATION.md`
- `CH06_QUALITY_REPORT.md`

主要变化：

1. **测试先行**：把 `diff-state.test.mjs`、`diff-runtime.test.mjs`、`diff-worker.test.mjs` 从“实现后补测试”改为 `01-01-T1` 先写，预期红灯；`diff-contract.test.mjs` 在 `01-02-T1` 先于 `styles.ts` 修改编写，样式断言预期红灯。
2. **复核验收**：逐条对照 `docs/specs/ACCEPTANCE.md` 的 28 条 Approved AC（`AC-001`~`AC-024`、`AC-CR01-1`~`AC-CR01-4`）和 `S-01`/`S-02`，明确哪些已有测试覆盖、哪些需要补自动化测试、哪些必须人工浏览器验收。
3. **核实待定项**：对照 `01-CONTEXT.md`、`01-UI-SPEC.md`、现有测试和实际源码，重新核实 4 项裁量项、原 34 行边界假设、Deferred 需求和 `S-02` 链接差异。
4. **修复范围措辞**：原 `01-01-PLAN.md` 写“改动只限于 `apps/www/src/features/diff`”但同时新增 `apps/www/test` 测试，现已改为“生产代码改动限于 `apps/www/src/features/diff`，测试文件位于 `apps/www/test`”。
5. **明确超时验证装置**：Node 用注入假计时器覆盖 9,999ms/10,000ms；浏览器用 Compare 前替换 `window.Worker` 的假 Worker 强制不响应，再由真实 10 秒看门狗触发超时，不依赖机器快慢。
6. **落实 5 项决策**：按 `docs_prompt/6_3_3_check_plan_and_quality_report_talk.md` 确认 `S-02` 保持 `/diff` 无外链现状、Phase 1 不新增 CI/test 脚本、浏览器超时采用假 Worker 装置、测试红灯后继续执行至转绿、Deferred 需求继续保留；计划、验证安排和本报告不再保留待确认问题。

## 2. 新的任务顺序

| 顺序 | 任务 | 类型 | 主要文件 | 目的 | 验证门 |
|---|---|---|---|---|---|
| 1 | `01-01-T1` | 测试先行 | `apps/www/test/diff-state.test.mjs`、`diff-runtime.test.mjs`、`diff-worker.test.mjs` | 先描述 CR-01 状态、Worker、运行时、超时和取消契约 | 预期红灯；失败原因必须是目标导出/契约缺失，不是语法或夹具错误；不修改生产代码 |
| 2 | `01-01-T2` | 核心实现 | `types.ts`、`state.ts`、`diff.worker.ts`、`runtime.ts` | 实现双侧解析错误、旧结果保留、精确文案、10 秒看门狗和选择器 | 三个 Node 测试转绿，`fail 0` |
| 3 | `01-01-T3` | UI 接线 | `messages.ts`、`useDiffComparison.ts`、`DiffPage.tsx`、`DiffInputPanel.tsx`、`DiffResult.tsx` | 接入双侧 ARIA、旧结果提示、Compare 重置、受控视图/过滤和 D-16 视口策略 | 三个 Node 测试 + `www` lint 退出 0 |
| 4 | `01-02-T1` | 测试先行 | `apps/www/test/diff-contract.test.mjs` | 先写静态契约：无网络/存储、共享模块源码边界、ARIA/旧结果/重置接线、360px 换行规则 | 预期红灯；样式相关断言因 `styles.ts` 尚未加入 360px 规则而失败；不修改生产代码 |
| 5 | `01-02-T2` | 样式与完整验收 | `apps/www/src/features/diff/styles.ts` | 实现 360px 换行，跑完整自动化回归和逐条浏览器验收 | 完整 Node 套件、`check-diff.ts`、Turbo lint/build 全绿；浏览器清单完成 |

说明：测试先行的红灯门是本次修订的核心要求；已确认红灯记录后不暂停，继续执行到实现转绿。

## 3. 已有测试、需补测试与人工验收

### 3.1 现有可运行测试

1. `packages/jsoncrack-react/test/diff-model.test.mjs`（11 个 `node:test` 用例）
   - 已覆盖：`same`/空白/键序零差异（AC-004、AC-005）；`nested` 三处直接差异与 `/user` 派生（AC-001、AC-015 模型层）；`type-null` 类型变化和 `null` removed（AC-006）；`scalar-equality` 的 JavaScript `===` 边界和字符串内部空白（AC-004、AC-007）；`array-index`/`array-object` 按索引比较（AC-008）；`whole-container` 整容器状态与计数（AC-009）；重复键、非法 JSON、YAML/XML/CSV 解析拒绝（AC-002、AC-003、AC-010 解析层）；严格类型；比较不改动已解析输入值；大文件节点上限模型与 `getVisibleDiffPaths`（AC-016、AC-017、AC-018 模型层）。
2. `packages/jsoncrack-react/scripts/check-diff.ts`（13 组断言）
   - 已覆盖：React-free 构建子入口/多入口导出（AC-023 构建产物层）；`same`/空白/键序模型与图；`nested` 模型、图、可见图；节点宽度适配；`type-null`；`scalar-equality`；`array-index`；`array-object`；`whole-container` 模型与合并图（AC-009）；`visual-states`/`edge-state` 图状态、旧新值和边状态（AC-012、AC-013 数据层）；节点上限 1999/2001 与过滤不能绕过（AC-015~AC-018 模型/图层）；重复键、非法 JSON、不支持格式（AC-002、AC-003）。
3. `archive/json-diff-ai-sessions/evidence/diff-runtime-check.mjs`
   - 历史归档证据，不属于当前阶段验证命令；其超时检查由新增 `diff-runtime.test.mjs` 正式替代，不把归档脚本算作当前验收通过依据。

### 3.2 逐条验收对照

> “已有测试”只代表测试文件/断言存在，不代表本次已执行。“需补自动化”是修订后计划中的测试任务；“人工验收”是浏览器/人工检查。完整命令见 `01-VALIDATION.md`。

| 验收编号 | 预期结果要点 | 已有测试 | 需补自动化 | 人工验收 | 覆盖判断 |
|---|---|---|---|---|---|
| AC-001 | `nested-*` 得到 `/user/age` changed、`/active` removed、`/role` added，共 3 处，`/user` 不计入 | `diff-model.test.mjs` 的 `nested fixture...`；`check-diff.ts` 的 `nested fixture yields three direct differences...` | 无 | `/diff` 用 `nested-*` 复核界面结果 | 已有 + 人工复核 |
| AC-002 | 两侧粘贴/本地 JSON 文件结果一致；YAML/XML/CSV 被拒绝，不执行 Diff、不展示部分结果 | `check-diff.ts` 与 `diff-model.test.mjs` 的 unsupported formats 解析拒绝；`diff-model` 的重复键/非法 JSON 解析拒绝 | `diff-state.test.mjs` 覆盖 `file-error`/`file-loaded`/`text-changed`；`diff-contract.test.mjs` 静态断言 `.json` 扩展名检查和文件错误文案 | 两侧分别粘贴与选择本地 `.json`；两侧选择/粘贴 YAML、XML、CSV 验证 UI 拒绝和提示 | 已有解析层 + 新增状态/静态 + 人工 UI |
| AC-003 | 重复键后值覆盖，差异 0；注释/尾随逗号非法并提示解析错误，不执行 Diff、无部分结果 | `diff-model.test.mjs` 的 `duplicate keys...`；`check-diff.ts` 的 `duplicate keys, invalid JSON...` | `diff-worker.test.mjs` 覆盖双侧/单侧解析错误且不发送模型；`diff-state.test.mjs` 覆盖解析错误状态 | `/diff` 用 `duplicate-keys-*`、`invalid-comment.json`、`invalid-trailing-comma.json` 复核 UI | 已有 + 新增 + 人工 |
| AC-004 | 相同/仅排版空白差异为 0；字符串内部空白变化报告 changed | `diff-model.test.mjs` 的 same/whitespace 与 scalar-equality；`check-diff.ts` 对应组 | 无 | `/diff` 用 `same.json`、`whitespace-after.json`、`scalar-equality-*` 抽查 | 已有 + 人工抽查 |
| AC-005 | 根对象与嵌套对象键顺序不计差异 | `diff-model.test.mjs`、`check-diff.ts` 的 key-order 组 | 无 | `/diff` 用 `same.json` + `key-order-after.json` 抽查 | 已有 + 人工抽查 |
| AC-006 | `/id` 类型变化；`/optional` removed 保留 `null` | `diff-model.test.mjs` 的 type-null 与 strict types；`check-diff.ts` 的 type-null 组 | 无 | `/diff` 用 `type-null-*` 复核界面展示 | 已有 + 人工抽查 |
| AC-007 | `1`/`1.0`、`-0`、大整数、高精度按 `===`；大小写/空白/Unicode/微小数值报告差异；无比较规则开关 | `diff-model.test.mjs`、`check-diff.ts` 的 scalar-equality 组 | 无；界面无规则开关由人工确认 | `/diff` 用 `scalar-equality-*` 复核并检查没有比较规则切换控件 | 已有 + 人工抽查 |
| AC-008 | 数组按索引比较，不报告移动；嵌套对象字段继续按索引比较 | `diff-model.test.mjs`、`check-diff.ts` 的 array-index/array-object 组 | 无 | `/diff` 用 `array-index-*`、`array-object-*` 抽查 | 已有 + 人工抽查 |
| AC-009 | 整棵对象/数组增删的子树状态与旧值/新值；总数只计 4 个外层容器；`/keep` unchanged | `diff-model.test.mjs` 的 whole-container；`check-diff.ts` 的 whole-container 与 merged graph 组；`diff-model` 比较不修改输入值 | 无 | `/diff` 用 `whole-container-*` 复核子树和总数 | 已有 + 人工抽查 |
| AC-010 | 首次错误空状态；非法输入保留旧结果；双侧/单侧错误；恢复合法后可干净比较；无中断/重试 | `diff-model.test.mjs`、`check-diff.ts` 覆盖非法输入不产生模型 | `diff-state.test.mjs` 的 AC-010 序列和 `started`/`parse-errors`/`succeeded`；`diff-worker.test.mjs` 解析错误；`diff-contract.test.mjs` 的 ARIA/旧结果接线 | `/diff` 场景 A/B 完整浏览器验收 | 已有解析层 + 新增 + 人工 |
| AC-CR01-1 | 已有有效结果后 After 非法：只 After 错误，旧图/摘要保留，显示精确旧结果提示 | 无专项测试 | `diff-state.test.mjs`；`diff-worker.test.mjs`；`diff-runtime.test.mjs` 的 `parse-errors`；`diff-contract.test.mjs` 的 StaleNotice/ARIA | `/diff` 内联 `{"n":1}` / `{"n":2}` -> `{` 浏览器验收 | 新增 + 人工 |
| AC-CR01-2 | 双侧同时非法两个错误并存；只恢复 After 时 Before 错误和旧结果提示保留 | 无专项测试 | `diff-state.test.mjs`；`diff-worker.test.mjs` 的双侧错误；`diff-runtime.test.mjs` 多侧 `parse-errors` | 接续 AC-CR01-1 操作浏览器验收 | 新增 + 人工 |
| AC-CR01-3 | 两侧恢复合法并 Compare 后差异清零，错误和旧结果提示消失 | 无专项测试 | `diff-state.test.mjs` 恢复序列 | 接续 AC-CR01-2 操作浏览器验收 | 新增 + 人工 |
| AC-CR01-4 | 全新页面首次 After 非法：只显示 After 错误、`No comparison result`、无旧结果提示 | 无专项测试 | `diff-state.test.mjs` 无模型解析错误状态 | 新页面浏览器验收 | 新增 + 人工 |
| AC-011 | 1280×800 双输入区并排；默认 Canvas；Tree 可选非默认；切换不修改原始 JSON | `diff-model.test.mjs` 的不修改输入值；`check-diff.ts` 的 nested/visual 数据层 | `diff-contract.test.mjs` 静态断言 Compare 视图重置接线 | 浏览器 1280×800 验证布局、默认视图、Tree 切换与原文不变 | 部分已有 + 人工 |
| AC-012 | Canvas 四类状态颜色/旧新值/类型变化；相关边跟随子节点；图例覆盖四类 | `check-diff.ts` 的 visual-states/edge-state 数据层；`diff-model` 值保留 | `diff-contract.test.mjs` 静态断言 palette/legend 四类状态 | 浏览器用 `visual-states-*`、`edge-state-*` 验证颜色、文本、边和图例 | 部分已有 + 人工 |
| AC-013 | Tree 沿用四类颜色、显示旧新值、removed 节点保留旧值且不修改输入 | `check-diff.ts` 的 visual-states 数据层；`diff-model` 不修改输入值 | 无（Tree UI 用人工） | 浏览器切到 Tree 逐项检查四类状态、removed 旧值和原文不变 | 部分已有 + 人工 |
| AC-014 | Diff Canvas/Tree 无悬停/点击/弹窗/复制/定位；`/editor` 单 JSON 交互保持 | 无自动化 DOM 测试 | 无（`diff-contract` 可补充源码静态检查，但不可替代真实交互） | 浏览器在 Canvas/Tree 逐项尝试交互；`/editor` + `same.json` 复核原有交互 | 人工验收 |
| AC-015 | Only changes 默认 On、双视图生效、保留 `/user` 等必要父节点、隐藏 `/user/name`、Off 显示全量、On 恢复聚焦 | `diff-model.test.mjs` 的 nested visible paths；`check-diff.ts` 的 nested/visual filtered graph | `diff-contract.test.mjs` 断言 Compare 重置 `onlyChanges` 为 true；`diff-state.test.mjs` 覆盖状态迁移 | 浏览器 Canvas/Tree 双视图 On/Off/On 检查 `/user`、`/user/name` 和总数 3 | 已有 + 新增 + 人工 |
| AC-016 | 大数组 `node-limit-under-*` 开启时只保留根 `/` 与 removed `/1997`，关闭显示完整内容，双视图一致 | `diff-model.test.mjs` 的 large node-limit fixtures；`check-diff.ts` 的 underVisible 2 节点断言 | 无 | 浏览器双视图用 `node-limit-under-*` 验证 On/Off | 已有 + 人工 |
| AC-017 | 1999 个合并节点正常渲染；removed `/1997` 保留；双视图 Only changes 行为一致 | `check-diff.ts` 的 explicit node limits 1999/边界断言；`diff-model` 大文件模型 | 无 | 浏览器用 `node-limit-under-*` 验证渲染、`/1997`、双视图 | 已有 + 人工 |
| AC-018 | 2001 个合并节点触发 `DiffLimitExceeded`，无图/树/部分结果；Only changes 不能绕过；单份 JSON 画布不受影响 | `check-diff.ts` 的 2001 节点、过滤不能绕过和 `isNodeLimitExceeded` 断言；`diff-model` 2001 节点模型 | `diff-state.test.mjs` 的 `limit-exceeded` 清空模型/错误；`diff-contract.test.mjs` 可加静态检查 `useDiffComparison` 的节点数判断 | 浏览器 `/diff` 用 `node-limit-over-*` 验证错误 UI 与 Only changes；`/editor` 用 `same.json`、under/over 夹具复核 | 已有 + 新增 + 人工 |
| AC-019 | 解析 10 秒未完成直接失败，提示解析超时，不执行 Diff、不展示部分结果、无中断/重试 | 仅归档 `diff-runtime-check.mjs` 历史证据（不计当前门） | `diff-runtime.test.mjs` 假计时器 9,999ms/10,000ms 和三条精确文案；`diff-state.test.mjs` 的 `parse-timeout`/`Failed`/无旧提示 | 浏览器 Compare 前替换 `window.Worker`，只发 `stage: after` 后不响应，等真实 10 秒验证 UI | 新增 + 人工 |
| AC-020 | Diff 计算超过 10 秒直接失败，显示耗时过长、无部分结果、无中断/重试 | 仅归档证据（不计当前门） | `diff-runtime.test.mjs` 的 diff 10 秒边界；`diff-state.test.mjs` 的 `diff-timeout`/无旧提示 | 浏览器 Compare 前替换 `window.Worker`，只发 `stage: diff` 后不响应，等真实 10 秒验证 UI | 新增 + 人工 |
| AC-021 | 本地计算，不上传 JSON/哨兵值、不写分析事件 | 无当前自动化测试 | `diff-contract.test.mjs` 静态断言无 `fetch`/`XMLHttpRequest`/`sendBeacon` 等网络调用 | 浏览器 Network 和现有分析事件记录检查哨兵值 | 新增静态 + 人工 |
| AC-022 | 不写 `localStorage`/`sessionStorage`；刷新回到 Canvas/Only changes On | 无自动化测试 | `diff-contract.test.mjs` 静态断言无 storage 调用 | 浏览器检查 storage 并刷新验证默认值 | 新增静态 + 人工 |
| AC-023 | 纯算法/数据模型位于独立可复用 TypeScript 共享模块，不依赖 UI/页面状态；网页端消费该模块 | `check-diff.ts` 第 1 组：构建产物 React-free、多入口导出、包 exports | `diff-contract.test.mjs` 静态断言 `packages/jsoncrack-react/src/diff` 不依赖 React/DOM/apps/www 且 `apps/www` 消费 `jsoncrack-react/diff` | 人工复核模块边界、依赖方向和导出方式 | 已有 + 新增源码检查 + 人工 |
| AC-024 | 原有单份 JSON 输入/可视化/画布交互保持可用；单份 JSON 节点上限行为不变 | `diff-model.test.mjs`/`check-diff.ts` 的节点上限模型层；无 `/editor` UI 自动化 | 无（`/editor` 链路人工验收） | `/editor` 用 `same.json`、`node-limit-under-before.json`、`node-limit-over-before.json` 检查原有输入/交互/超限行为 | 部分已有 + 人工 |
| S-01 | 360px 下输入/错误/结果可操作，无横向溢出，状态不只依赖颜色 | 无 | `diff-contract.test.mjs` 静态断言 360px 换行规则和保留断点/高度 | 浏览器 360px 用 `nested-*`、`invalid-before/valid-after` 逐项检查 | 新增静态 + 人工 |
| S-02 | 超限提示沿用现有实现；`/diff` 保持现状无外链，`/editor` 既有外链不变；不作为新增硬性通过条件 | `/editor` 的 `NotSupported.tsx` 有 ToDiagram 外链；`/diff` 的 `DiffLimitExceeded.tsx` 当前无外链 | 无；不新增外链断言 | 人工确认 `/diff` 超限界面保持无外链、`/editor` 链接不变 | 已确认（沿用现状） |

**覆盖结论：** 28 条 Approved AC 都已映射到至少一种验收方式（已有自动化、新增自动化或人工浏览器验收）；`S-01` 有静态断言 + 人工验收；`S-02` 已确认 `/diff` 沿用无外链现状、`/editor` 链接不变。没有把“已有测试文件存在”误写成“测试已通过”。

## 4. 测试先行与验证安排核对

1. `01-01-T1` 先创建三个 Node 测试文件，且明确允许预期红灯；`01-01-T2` 实现核心后转绿；`01-01-T3` 接入 UI 后与 `www` lint 一起通过。
2. `01-02-T1` 先创建 `diff-contract.test.mjs`，把隐私/存储、共享模块源码边界、ARIA/旧结果/重置接线和 360px 换行写成断言；样式断言在 `styles.ts` 修改前预期红灯；`01-02-T2` 完成样式后转绿。
3. 完整自动化门：`diff-state` + `diff-runtime` + `diff-worker` + `diff-contract` + `diff-model` 全部 `fail 0`，`check-diff.ts` 输出 `All 13 check-diff groups passed.`，Turbo lint/build 退出 0。
4. 人工浏览器门：逐条覆盖 `AC-001`~`AC-024`、`AC-CR01-1`~`AC-CR01-4`、`S-01`、`S-02` 现状和 D-16 运行期平移/缩放。
5. 可复现超时装置：Node 注入假计时器覆盖 9,999ms/10,000ms；浏览器 Compare 前用 DevTools 替换 `window.Worker` 为只发送 `stage: after`/`stage: diff` 后不响应的假 Worker，等真实 10 秒看门狗触发精确超时 UI，不依赖机器快慢。

## 5. 待定项重新核实

### 5.1 原 `01-CONTEXT.md` 的 4 项裁量项

| 待定项 | 核实结果 | 结论 |
|---|---|---|
| 已有旧图且当前输入非法时的结果徽标文案 | `01-UI-SPEC.md` 状态矩阵明确为 `Invalid JSON`；`01-01-PLAN.md` 的 `getBadge` 优先级为 `Invalid JSON` > `Failed` | 已固定，不需要另行决定；如要改为 `Failed`/`Last valid` 请另行说明 |
| 精确旧结果提示的具体位置 | `01-UI-SPEC.md` 文案契约和交互契约明确为结果标题下方、工具栏上方 | 已固定 |
| 文件错误后重新选择合法 `.json` 文件时，错误何时清除 | `01-UI-SPEC.md` 明确选择合法 `.json` 只加载文本，不在 Compare 前清除错误/旧结果提示；与 D-01 一致 | 已固定 |
| 每侧解析错误文案的粒度 | `01-UI-SPEC.md` 明确直接显示 `parseStrictJson` 原始消息，不加前缀、不改写 | 已固定 |

### 5.2 原 34 行边界假设与泛化项

- 原 `01-02-PLAN.md` 的 34 行泛化“未解决”表已不再原样保留；已按 `docs/specs/ACCEPTANCE.md`、固定夹具、`diff-model.test.mjs` 和 `check-diff.ts` 重新核实。
- `REQ-002` 的 `.json` 扩展名/`File.text()`、`REQ-015` 的 `>` 节点上限、`REQ-016`/`REQ-017` 的 10,000ms 精确边界、`REQ-030` 的严格 JSON/重复键、`REQ-033` 的无重试/只结算一次、`REQ-CR01` 的 D-01~D-19，以及 `REQ-006`/`REQ-031` 的边界/空值/编码/顺序/精度假设均有验收标准和现有测试/夹具依据；没有新增未批准的产品边界。
- `REQ-021`、`REQ-022`、`REQ-024`~`REQ-027` 仍为 `Deferred`，已确认继续留在 Deferred，不纳入 Phase 1 通过/失败标准。

### 5.3 原待确认事项

原 5 项待确认事项现已全部确认：`S-02` 沿用 `/diff` 无外链现状、Phase 1 不新增 CI/test 脚本、浏览器超时采用假 Worker 装置、测试红灯后继续执行至转绿、Deferred 需求继续保留。完整决策见 §7。

## 6. 遗漏与风险复核

### 6.1 上一版报告指出的缺口及修订结果

| 上一版缺口 | 修订结果 |
|---|---|
| `AC-004`、`AC-005`、`AC-006`、`AC-008`、`AC-009` 未在计划中显式检查 | 已在 §3.2 逐条映射到 `diff-model.test.mjs` 和 `check-diff.ts` 的具体测试组，并安排 `/diff` 人工抽查 |
| `AC-002` 缺少 YAML/XML/CSV 拒绝和双侧粘贴/文件场景 | 解析层已有 `check-diff.ts`/`diff-model` 拒绝断言；新增 `diff-state` 文件错误测试与 `diff-contract` 的 `.json` 扩展名静态断言；浏览器清单补双侧粘贴/文件和 YAML/XML/CSV UI 拒绝 |
| `AC-015`/`AC-016` 缺少 Only changes 必要父节点和大文件聚焦 | 已映射现有 `getVisibleDiffPaths`/`filterDiffGraph` 测试；新增 Compare 重置静态断言；浏览器清单补双视图 On/Off/On 和 `/1997` 聚焦 |
| `AC-017` 缺少 removed `/1997` 和双视图检查 | 现有 `check-diff.ts` 已断言 `/1997` removed；浏览器清单补双视图 On/Off 和行为一致 |
| `AC-019`/`AC-020` 无人工 UI 超时确认 | 新增 `diff-runtime`/`diff-state` 自动化 + 浏览器假 Worker 强制超时 UI 验收 |
| `AC-023` 缺少源码模块边界检查 | 保留 `check-diff.ts` 的构建产物 React-free/导出检查；新增 `diff-contract.test.mjs` 源码依赖方向检查；保留人工代码复核 |
| `S-02` 未检查 | 已列为人工检查并确认沿用现状：`/diff` 保持无外链、`/editor` 保留 ToDiagram 外链 |
| `01-01-PLAN.md` 范围措辞与测试文件位置矛盾 | 已改为“生产代码改动限于 `apps/www/src/features/diff`，测试文件位于 `apps/www/test`” |

### 6.2 剩余风险

1. **A1 测试放置假设仍未实测**：`apps/www/test/` 是否影响 Next 构建和 `www` lint，要等 `01-01-T1` 写出测试后由 lint/build 验证；这是研究文档中唯一未实际验证的放置假设。
2. **静态契约测试的脆弱性**：`diff-contract.test.mjs` 若检查过于具体的源码字符串，可能在无害重构时误报；计划已尽量限定在验收契约（网络/存储、模块边界、ARIA/旧结果/重置接线、360px 规则），执行时应避免绑定无关实现细节。
3. **浏览器超时验证为人工步骤**：假 Worker 注入需要人工在 DevTools 执行；若希望全自动浏览器脚本，需要引入/配置相应工具，当前 Phase 1 不新增测试依赖。
4. **`S-02` 的 `/diff` 与 `/editor` 外链差异**：已确认 `/diff` 保持无外链现状、`/editor` 链接不变；S-02 仍只作为人工现状检查，不作为硬性通过条件。
5. **所有测试与验收尚未执行**：本报告只完成了计划和验收安排的静态复核，未运行任何自动化命令或浏览器清单。

## 7. 已确认的执行决策

1. **`S-02` 外部升级链接**：`/diff` 保持现状、不新增外链；`/editor` 既有 ToDiagram 链接保持不变。
2. **CI/测试脚本**：Phase 1 不新增 CI/test 脚本，只使用直接 `node --test` 和 `check-diff.ts` 命令。
3. **10 秒超时浏览器验证方式**：接受“Compare 前用 DevTools 替换 `window.Worker` 为不响应假 Worker，等真实 10 秒看门狗”的可复现装置。
4. **测试红灯暂停点**：`01-01-T1`、`01-02-T1` 测试预期红灯后不暂停，继续执行到实现转绿。
5. **Deferred 需求**：`REQ-021`、`REQ-022`、`REQ-024`~`REQ-027` 继续留在 Deferred，不纳入 Phase 1 验收。

以上决策均已写入计划与验证安排，无剩余待决事项。

## 8. 结论

- 修订后的计划已改为测试先行：状态/运行时/Worker 测试先于核心实现，静态契约测试先于 360px 样式修改，且每阶段都有从红灯到绿灯的明确门禁。
- 28 条 Approved AC 均已逐条映射到已有测试、需补自动化测试和/或人工浏览器验收；`S-01` 已补静态样式断言 + 人工验收，`S-02` 已确认沿用 `/diff` 无外链现状。
- 4 项裁量项已由 `01-UI-SPEC.md` 固定，34 行泛化边界假设已重新核实；5 项执行决策已确认（见 §7），无剩余待决问题。
- 本报告仅为计划与验收安排复核，不代表任何开发任务、测试、构建或浏览器验收已经执行或通过；待你审阅后再进入执行。
