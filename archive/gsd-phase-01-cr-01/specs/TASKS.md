# JSON Crack 网页版 JSON Diff 实施任务

## 1. 任务顺序与约定

- 任务按依赖串行推进：`TASK-01 → TASK-02 → TASK-03 → TASK-04`。后一项只承接前一项已确认的实现与验证结果，不在后一项重写前一项的规则。
- 本次覆盖原 27 条 Approved 规则（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033）和原 24 条 AC（AC-001~AC-024）；Draft 为 0 条，6 条 Deferred（REQ-021~REQ-022、REQ-024~REQ-027）不纳入原任务。CR-01 新增 `REQ-CR01` 与 `AC-CR01-1`~`AC-CR01-4`，其需求、验收与后续任务对应关系见第 5 节；TASK-01~TASK-04 为历史任务，保持不变。
- 固定输入均来自 `docs/specs/fixtures/`，素材用途按 `docs/specs/fixtures/INDEX.md`。测试和浏览器验收不修改任何素材。
- 纯逻辑与映射测试使用 Node 24 内置 `node --test`，测试文件以 `.mjs` 导入共享包构建产物，不新增测试框架；构建与静态检查沿用根脚本 `pnpm turbo run build` / `pnpm turbo run lint`；浏览器验收使用 `pnpm dev:www` 和 Playwright MCP 或人工操作。

## 2. 任务明细

### TASK-01 差异模型（纯逻辑）

#### 输入

- 已审 SPEC 中与比较规则、解析和共享模块边界有关的规则：REQ-003、REQ-004、REQ-005、REQ-006、REQ-007、REQ-008、REQ-010、REQ-013、REQ-020、REQ-030、REQ-031。
- `docs/specs/fixtures/INDEX.md` 中的相同输入/空白/键顺序、手算嵌套、数组索引、数组对象、类型与 null、标量相等边界、重复键、非法语法、整棵容器增删素材。
- `packages/jsoncrack-react` 现有共享包构建约定（`packages/jsoncrack-react/package.json:37-41`、`packages/jsoncrack-react/tsconfig.build.json`）。

#### 允许改动范围

- 计划新增 `packages/jsoncrack-react/src/diff/` 下的纯 TypeScript 文件（严格解析、差异模型、比较器、派生标记与计数、可见路径辅助中不依赖 UI 的部分）。
- 计划修改 `packages/jsoncrack-react/src/index.ts`，导出 Diff 类型和函数。
- 计划新增 `packages/jsoncrack-react/test/diff-model.test.mjs`。
- **不修改** `apps/www` 页面、组件、store、`JSONCrackComponent` 或 `packages/jsoncrack-react/src/types.ts` 中的图渲染类型；不引入 React、Reaflow、styled-components 或网页端状态导入。

#### 依赖

- 无前置任务。

#### 对应 REQ-* 与 AC-*

- 直接对应：REQ-003、REQ-004、REQ-005、REQ-006、REQ-007、REQ-008、REQ-010、REQ-013、REQ-020、REQ-030、REQ-031。
- 直接对应 AC：AC-003、AC-004、AC-005、AC-006、AC-007、AC-008、AC-009、AC-010（解析错误部分）、AC-023。
- 间接支撑：AC-015~AC-018 的祖先/派生信息，供 TASK-02 和 TASK-04 使用。

#### 实现要点

1. **严格解析**：使用 `JSON.parse` 语义；重复键由后出现的值覆盖前值；注释和尾随逗号报错；不调用 `contentToJson`，不把 YAML/XML/CSV 转为 JSON。解析结果只读取、不修改输入对象。
2. **对象比较**：任意嵌套层级都按对象自身键的集合并比较，不按对象键枚举顺序比较；只在键缺失于一侧时生成 added/removed，键顺序变化不生成任何状态。
3. **数组比较**：从索引 0 开始逐项比较；公共索引递归，较长 Before 多出的索引标记 removed，较长 After 多出的索引标记 added；不做 LCS/主键匹配/移动检测。
4. **类型与标量规则**：严格区分 object、array、string、number、boolean、null；类型不同在当前位置记为 typeChanged，同时保留旧/新类型和旧/新值；同类型标量沿用 JavaScript `===`，不归一化字符串、不做 Unicode 处理，`null` 是普通值，不等同于缺失。
5. **增删子树**：整棵对象/数组 added 或 removed 时，对其内部路径递归生成同一 added/removed 状态并保留对应一侧的值；removed 保留旧值，added 保留新值。
6. **模型字段**：每个模型节点至少包含路径、键、直接状态、旧/新值与类型、`hasChanges`、`isDerived`、直接计数和子树计数；摘要统计直接差异节点及 added/removed/changed/typeChanged 分类时，整棵 added/removed 子树只按最外层容器计 1 次，其后代不重复计数，不把仅因后代变化而保留的父节点计入差异数。
7. **键序回归**：模型层明确保证“相同语义值、不同对象键顺序”得到零差异，`/user` 等仅作为祖先后代的节点带 `isDerived`/`hasChanges` 但不改变其直接状态与计数。

#### 验证方法与完成标准

- 运行：

```bash
pnpm --filter jsoncrack-react build
node --test packages/jsoncrack-react/test/diff-model.test.mjs
pnpm --filter jsoncrack-react lint
```

- 必须核对：
  - `same.json` 对 `same.json`、`same.json` 对 `whitespace-after.json`、`same.json` 对 `key-order-after.json` 的差异总数均为 0；键序变化不产生 added/removed/changed/typeChanged。
  - `nested` 素材得到 `/user/age` changed、`/active` removed、`/role` added；`/user` 仅派生 `hasChanges`/`isDerived`，直接差异总数为 3。
  - `type-null` 素材得到 `/id` typeChanged（旧类型 number、新类型 string，旧值 `1`、新值 `"1"`）及 `/optional` removed（旧值 `null`）。
  - `scalar-equality` 素材中 `/sameNumber`、`/negativeZero`、`/largeInteger`、`/highPrecision` 不报差异；`/case`、`/spaces`、`/unicode`、`/tinyChange` 报 changed。
  - `array-index` 素材得到 `/0`、`/1` changed 和 `/2` added，直接差异 3；`array-object` 素材得到 `/0/name` changed、`/1` 不变、`/2` added。
  - `whole-container` 素材中 `removedObject`、`removedArray` 及其后代全部为 removed，`addedObject`、`addedArray` 及其后代全部为 added，`/keep` 为 unchanged；差异总数只按最外层容器计，4 个容器各 1 处，共 4 处。
  - `duplicate-keys` 素材解析为与 After 相同且差异为 0；`invalid-comment.json`、`invalid-trailing-comma.json` 返回解析错误。
- 完成标准：以上断言全部通过；共享模块无 React/网页端 UI 或 store 依赖；没有为比较规则增加切换开关或归一化逻辑。

---

### TASK-02 合并图映射与共享画布适配

#### 输入

- TASK-01 已确认的差异模型、状态、派生标记、计数和固定素材测试结果。
- 现有 `packages/jsoncrack-react/src/types.ts`、`parser.ts`、`JSONCrackComponent.tsx` 的 `GraphData` 和节点上限约定；`apps/www/src/constants/graph.ts:6` 的节点上限配置及 GraphView 的 `1500` 回退规则。
- `node-limit-under-*`、`node-limit-over-*`、`whole-container-*`、`edge-state-*`、`visual-states-*` 和 `same.json`/`key-order-after.json`。

#### 允许改动范围

- 在 `packages/jsoncrack-react/src/diff/` 中新增合并图映射、可见路径筛选和节点上限判断函数。
- 在 `packages/jsoncrack-react/src/types.ts` 中为 `NodeRow`/`NodeData`/`EdgeData` 增加**可选** Diff 元数据；不改变既有必填字段和 `parseGraph` 输出。
- 在 `packages/jsoncrack-react/src/JSONCrackComponent.tsx` 和 `packages/jsoncrack-react/src/components/` 中增加向后兼容的可选预构建图/Diff 渲染模式及只读 Diff 节点/边组件。
- 计划新增 `packages/jsoncrack-react/test/diff-graph.test.mjs`。
- **不修改** `apps/www/src/features/editor/`、`apps/www/src/store/`、`apps/vscode/src/App.tsx` 或现有 `NotSupported` 行为。

#### 依赖

- TASK-01。

#### 对应 REQ-* 与 AC-*

- 直接对应：REQ-005、REQ-006、REQ-008、REQ-009、REQ-010、REQ-011、REQ-012、REQ-013、REQ-014、REQ-015、REQ-023、REQ-029。
- 直接对应 AC：AC-005、AC-006、AC-008、AC-009、AC-011（图数据部分）、AC-012、AC-014（Diff 画布交互限制）、AC-015~AC-018（映射/筛选/上限部分）、AC-024（共享默认路径不回归）。

#### 实现要点

1. **合并图映射**：把模型映射为现有 `GraphData` 形态；对象属性继续使用节点行表达，数组索引继续形成子节点；节点和行携带路径、直接状态、派生标记、旧/新值及旧/新类型。保留 removed 容器、removed 数组元素和 removed 对象行及其旧值，不丢弃整棵删除子树。
2. **祖先与路径**：为所有保留节点/行记录路径；仅看变化时由共享可见路径辅助保留差异项及从根到差异项的祖先，隐藏未变化且非祖先的内容。
3. **连线状态**：每条边按目标子节点的有效状态标记；子节点直接 added/removed/changed/typeChanged 时沿用该状态；子节点自身无直接差异但有后代变化时按 changed 标记，覆盖 `edge-state` 素材的父节点无直接差异场景；跨状态时默认跟随子节点。
4. **节点上限**：在完整合并图上按 `graph.nodes.length` 判断，removed 节点必须计入；使用与现有 GraphView 相同的 `SUPPORTED_LIMIT` 读取和 `1500` 回退规则；2000 个节点允许，超过 2000 失败，且“只看变化”开关与否不能绕过。
5. **共享画布兼容**：为 `JSONCrack` 增加可选的预构建图和 Diff 渲染模式；传入预构建图时跳过内部 `parseGraph`，但仍执行原 `maxRenderableNodes` 检查和清空节点/边逻辑。未传新参数时严格保持原 `json` → `parseGraph` → `CustomNode`/`CustomEdge` 行为。
6. **Diff 画布只读渲染**：Diff 模式下按状态渲染新增绿、删除红加虚线、修改黄显示旧值 → 新值、类型变化橙标注旧/新类型和值；相关连线随状态标记；Diff 节点/边不绑定点击、悬停、弹窗、复制、定位，不渲染可点击链接。原单份 JSON 画布的交互保持不变。
7. **数据不变性**：映射和筛选返回新对象，不修改差异模型或原始 JSON 值。

#### 验证方法与完成标准

- 运行：

```bash
pnpm --filter jsoncrack-react build
node --test packages/jsoncrack-react/test/diff-graph.test.mjs
pnpm --filter jsoncrack-react lint
```

- 必须核对：
  - `whole-container` 映射保留所有 removed 路径/旧值，以及所有 added 路径/新值；`/keep` 不产生差异元数据；摘要差异总数只按最外层容器计，共 4 处。
  - `edge-state` 映射中父节点自身无直接变化，但指向 `/child` 的连线状态为 changed。
  - `same.json`/`key-order-after.json` 的模型映射结果不含任何 added/removed/changed/typeChanged 元数据（键序忽略在映射层不被破坏）。
  - `node-limit-under-*` 完整合并图节点数为 1999，`node-limit-over-*` 为 2001；合成 2000 节点边界允许通过；先筛选再统计不能绕过上限。
  - 可见路径筛选保留差异路径和必要祖先（例如 `nested` 的 `/user`），隐藏未变化的 `/user/name`；关闭筛选返回完整路径。
  - 原 `parseGraph` 的默认输出和无 Diff 参数的 `JSONCrack` 调用不需要改变，`GraphView` 和 VS Code 现有调用仍可编译。
- 完成标准：映射、筛选、连线状态和节点上限测试全部通过；`GraphData` 新增字段仅可选；默认 `json` 渲染路径无行为变化。

---

### TASK-03 双输入、运行时与错误状态

#### 输入

- TASK-02 已确认的合并图映射、共享画布适配和节点上限判断。
- SPEC 中关于两份输入、格式范围、错误/超时、隐私、无持久化和无重试/中断的规则：REQ-001、REQ-002、REQ-003、REQ-015、REQ-016、REQ-017、REQ-018、REQ-019、REQ-028、REQ-030、REQ-032、REQ-033。
- `nested-*`、`unsupported.*`、`invalid-*`、`duplicate-keys-*`、`privacy-sentinel-*` 和节点上限素材。

#### 允许改动范围

- 计划新增 `apps/www/src/pages/diff.tsx` 和 `apps/www/src/features/diff/` 下的输入、运行状态、Worker 适配和页面外壳。
- 计划在 `apps/www/src/layout/PageLayout/Navbar.tsx`、`apps/www/src/features/editor/Toolbar/ToolsMenu.tsx` 各增加一个普通 `/diff` 导航链接（不接入编辑器状态或图回调）。
- 计划在共享 `packages/jsoncrack-react/src/diff/` 中补充可注入时钟/调度器的超时控制辅助，并新增 `packages/jsoncrack-react/test/diff-runtime.test.mjs`。
- **不修改** `apps/www/src/pages/editor.tsx`、`TextEditor`、`useFile`、`useJson`、`GraphView`、`LiveEditor`、`TreeView`、`ViewMenu` 或 `apps/vscode/src/App.tsx`。

#### 依赖

- TASK-02。

#### 对应 REQ-* 与 AC-*

- 直接对应：REQ-001、REQ-002、REQ-003、REQ-015（Diff 失败隐藏结果）、REQ-016、REQ-017、REQ-018、REQ-019、REQ-028（双输入区）、REQ-030（用户可见解析错误）、REQ-032、REQ-033。
- 直接对应 AC：AC-001、AC-002、AC-003、AC-010、AC-018（超限失败部分）、AC-019、AC-020、AC-021、AC-022。

#### 实现要点

1. **独立入口与状态隔离**：`/diff` 使用自己的页面与局部 React 状态；不调用 `useFile`、`useJson`、`useSessionStorage`，不写 `localStorage`/`sessionStorage`；刷新后输入、结果、开关和视图选择不恢复。
2. **双输入区**：Before/After 两侧均支持粘贴文本和选择本地 JSON 文件；文件通过 `File.text()` 本地读取；非 JSON 扩展名和严格解析失败均拒绝执行 Diff，不调用 `contentToJson`。
3. **比较触发与结果生命周期**：提供明确的比较触发；解析/计算过程不提供中断、重试或部分结果按钮（REQ-033）。首次即出错显示空状态和侧别错误；已有有效结果后任一侧解析出错时保留上次有效结果并显示该侧错误；改回合法输入并触发比较后替换为新的有效结果。
4. **本地 Worker 与超时**：Worker 顺序执行 Before 解析、After 解析、Diff 模型计算，并向主线程发送阶段/结果/错误；主线程对每侧解析和 Diff 计算分别启动 10,000ms 看门狗。达到阈值时终止 Worker，标记对应侧解析超时或 Diff 耗时过长；终止后的迟到消息必须忽略，不展示部分结果。
5. **超限失败**：完整合并图超过节点上限时直接失败，隐藏 Diff 画布和树形视图，复用 `NotSupported` 回退界面；不能通过关闭/开启筛选绕过。
6. **隐私与本地处理**：Worker 是本地静态资源，不把 Before/After 文本发送到服务端；Diff 流程不调用 `fetch` 或携带 JSON 内容/哨兵值的分析事件，不用现有 `useFile` 的 `sessionStorage` 路径。
7. **入口导航**：导航链接只做路由跳转；不向 `/editor` 注入 Diff 开关、第二编辑器或新的图解析路径。

#### 验证方法与完成标准

- 运行纯逻辑/运行时验证：

```bash
pnpm --filter jsoncrack-react build
node --test packages/jsoncrack-react/test/diff-runtime.test.mjs
```

  - 使用虚拟时钟和受控 Promise/Worker 验证：9,999ms 不报超时，10,000ms 分别产生 Before 解析超时、After 解析超时和 Diff 超时；超时后终止任务并忽略迟到结果；错误不带部分结果。
  - 验证运行状态转换：首次解析错误为空状态、已有有效结果时解析错误保留上次结果、恢复合法输入后可重新成功；节点超限时不保留可见结果。

- 运行浏览器验证：

```bash
pnpm dev:www
```

  在 `/diff` 中用 Playwright MCP 或人工操作核对：
  - 两侧分别粘贴和选择本地 JSON 文件得到相同比较结果；YAML/XML/CSV 被拒绝且不执行 Diff。
  - Before 错误、After 错误分别指明侧别；首次错误为空状态；已有有效结果后错误不覆盖上次有效结果；恢复合法输入后正常比较。
  - 超限素材直接失败且画布/树形视图均隐藏，回退界面沿用现有实现。
  - 隐私哨兵素材触发比较、切换视图和开关时，网络请求和分析事件不含哨兵；检查 `localStorage`/`sessionStorage` 无 Diff 状态，刷新后不恢复。
  - 使用受控 Worker/虚拟时钟装置验证浏览器侧超时状态显示与对应侧/阶段一致。

- 运行静态检查：`pnpm turbo run lint`；涉及 Worker 打包时再运行 `pnpm build:www` 或 `pnpm turbo run build`。
- 完成标准：双输入、侧别错误、上次有效结果、首次空状态、超时失败、本地处理和零持久化均通过；现有 `/editor` 单份 JSON 链路未被修改且构建通过。

---

### TASK-04 摘要、筛选、双视图与整体验收

#### 输入

- TASK-03 已确认的输入、Worker、错误状态和本地处理结果。
- 全部 27 条 Approved REQ、24 条 AC、`docs/specs/fixtures/INDEX.md` 中的视觉、边状态、节点上限、键顺序、隐私和单份 JSON 回归素材。
- SPEC §4 中关于视图、上限、错误呈现和交互范围的实现安排。

#### 允许改动范围

- 在 `apps/www/src/features/diff/` 中增加/完善差异摘要、图例、只读树形视图、视图切换、“只看变化”开关、状态文字/符号和响应式样式；在必要时补充 `packages/jsoncrack-react/test/` 中的映射/筛选断言。
- **不修改** `docs/specs/SPEC.md`、`docs/specs/ACCEPTANCE.md`、`docs/specs/BRIEF.md`、`docs/specs/fixtures/`、`apps/www/src/features/editor/` 的既有查看链路或 `apps/vscode/src/App.tsx`。

#### 依赖

- TASK-03。

#### 对应 REQ-* 与 AC-*

- 主要对应：REQ-009、REQ-010、REQ-011、REQ-012、REQ-013、REQ-014、REQ-015、REQ-023、REQ-028、REQ-029。
- 主要对应 AC：AC-011、AC-012、AC-013、AC-014、AC-015、AC-016、AC-017、AC-018、AC-022、AC-024。
- 最终整体验收覆盖全部 27 条 Approved 规则（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033）和全部 24 条 AC（AC-001~AC-024），其中 AC-005 必须再次以 `same.json`/`key-order-after.json` 端到端确认差异数为 0。

#### 实现要点

1. **差异摘要**：从模型直接汇总 added、removed、changed、typeChanged 与总数；整棵 added/removed 子树只按最外层容器计 1 次，其后代不重复计数；派生祖先不计入差异数；摘要与图/树使用同一模型结果。
2. **“只看变化”**：开关默认开启，状态只在当前页面内存；开启时画布与树形视图都只保留差异项及必要祖先，隐藏未变化内容；关闭时两者都展示完整内容；节点上限始终先按完整合并图判断。
3. **视图切换**：默认 Diff 画布；树形视图可选、非默认；树形视图使用独立的只读展示，沿用同一套颜色、旧/新值、旧/新类型和派生祖先规则，不提供点击、悬停、弹窗、复制或定位。
4. **图例与非颜色辨识**：画布提供覆盖新增、删除、修改、类型变化的图例；每个状态除颜色外同时使用文字或符号（如 `+`、`-`、`~`、`Δ`），删除节点保持红色与虚线，类型变化同时标明旧/新类型，修改显示旧值 → 新值。
5. **响应式布局**：`1280×800` 桌面视口中 Before/After 两侧并排；360px 宽视口中纵向排布，输入区、错误提示、摘要、图例、画布和树形视图均可操作/滚动查看，不被裁切或遮挡。
6. **整体验收与回归**：按 ACCEPTANCE 逐条核对；重点回归 REQ-015/AC-024，确保原有单份 JSON 输入、画布、树形视图、原节点交互及原有超限行为保持可用；检查 Diff 状态刷新不恢复、哨兵不进入网络/分析事件。

#### 验证方法与完成标准

- 运行全部纯逻辑/映射/超时测试：

```bash
pnpm --filter jsoncrack-react build
node --test packages/jsoncrack-react/test/diff-model.test.mjs packages/jsoncrack-react/test/diff-graph.test.mjs packages/jsoncrack-react/test/diff-runtime.test.mjs
```

- 运行静态检查与构建：

```bash
pnpm turbo run lint
pnpm turbo run build
```

- 运行浏览器整体验收：

```bash
pnpm dev:www
```

  使用 Playwright MCP 或人工在 `1280×800` 与 360px 宽视口逐项检查 AC-001~AC-024 和补充检查 S-01；S-02 不作为硬性通过/失败条件。至少覆盖：
  - `nested-*`、`visual-states-*`、`edge-state-*`、`whole-container-*`、`array-index-*`、`array-object-*`、`type-null-*`、`scalar-equality-*`、`duplicate-keys-*` 的状态、旧/新值、摘要和筛选。
  - `same.json` 对 `key-order-after.json`：摘要差异数为 0，画布/树不产生任何差异标记（REQ-005 → AC-005 端到端）。
  - `node-limit-under-*`（1999 节点）正常显示并保留 removed `/1997`；`node-limit-over-*`（2001 节点）直接失败，画布和树形均隐藏，开关与筛选均不能绕过。
  - Diff 画布与树形视图不产生点击选中、悬停、弹窗、复制或定位；图例和状态节点有文字/符号，不只依赖颜色。
  - `privacy-sentinel-*` 的网络/分析事件不含哨兵；刷新后 Diff 输入、结果、开关和视图选择回到默认且不写入 storage。
  - `/editor` 载入 `same.json`、`node-limit-under-before.json`、`node-limit-over-before.json` 时原有单份 JSON 输入、画布/树形、节点交互和超限行为仍可用（REQ-015/AC-024）。
- 完成标准：27 条 Approved 规则和 24 条 AC 全部有通过证据；S-01 通过；原有单份 JSON 链路未回归；无 Draft 或 Deferred 规则被纳入。

## 3. 完整追踪表

### 3.1 Approved REQ-* ↔ AC-* ↔ TASK-* 追踪表

下表覆盖原 27 条 Approved 规则；CR-01 新增 `REQ-CR01` 的对应关系见第 5 节；状态列仅为范围核对，规则正文以 `docs/specs/SPEC.md` 为准。

| REQ | 状态 | 直接验证 AC | 任务落点 | 追踪说明 |
| --- | --- | --- | --- | --- |
| REQ-001 | Approved | AC-001 | TASK-03、TASK-04 | TASK-03 接入双输入并触发同一次比较；TASK-04 完成结果与整体验收。 |
| REQ-002 | Approved | AC-002 | TASK-03、TASK-04 | TASK-03 实现 Before/After 粘贴与本地 JSON 文件；TASK-04 复验两种输入得到相同结果。 |
| REQ-003 | Approved | AC-002 | TASK-01、TASK-03、TASK-04 | TASK-01 严格解析拒绝非 JSON；TASK-03 拒绝 YAML/XML/CSV 输入；TASK-04 复验不执行 Diff、不展示部分结果。 |
| REQ-004 | Approved | AC-004 | TASK-01、TASK-04 | TASK-01 按语义值比较并保留字符串内部空白；TASK-04 用固定素材端到端复验。 |
| REQ-005 | Approved | AC-005 | TASK-01、TASK-02、TASK-04 | TASK-01 按对象键集合比较且忽略顺序；TASK-02 只映射模型差异、不为键序变化制造差异元数据；TASK-04 以 `same.json` + `key-order-after.json` 确认摘要为 0。 |
| REQ-006 | Approved | AC-006 | TASK-01、TASK-02、TASK-04 | TASK-01 严格类型比较和类型变化记录；TASK-02 将类型变化与旧/新值映射到图；TASK-04 核对画布/树展示。 |
| REQ-007 | Approved | AC-007 | TASK-01、TASK-04 | TASK-01 按 JavaScript 数值语义比较 `1`/`1.0` 等价；TASK-04 用 `scalar-equality` 素材验收。 |
| REQ-008 | Approved | AC-008 | TASK-01、TASK-02、TASK-04 | TASK-01 按数组索引比较、不做移动对齐；TASK-02 映射数组索引子节点；TASK-04 验收 `array-index`/`array-object`。 |
| REQ-009 | Approved | AC-009、AC-011、AC-012、AC-013 | TASK-02、TASK-04 | TASK-02 生成含四类状态和 removed 旧值的合并图；TASK-04 完成默认画布、树形可选及不修改原 JSON 的验收。 |
| REQ-010 | Approved | AC-006、AC-009、AC-012、AC-013 | TASK-01、TASK-02、TASK-04 | TASK-01 模型保留 removed 旧值；TASK-02 保留 removed 节点/行与祖先；TASK-04 在两种视图核对旧值仍可见。 |
| REQ-011 | Approved | AC-011 | TASK-02、TASK-04 | TASK-02 提供可选预构建图/Diff 模式且保持原画布路径；TASK-04 核对默认 Diff 画布、可选树形视图和不修改原 JSON。 |
| REQ-012 | Approved | AC-015、AC-016、AC-017、AC-018 | TASK-02、TASK-04 | TASK-02 提供筛选路径和完整图上限判断；TASK-04 实现默认开启的“只看变化”并证明不能绕过上限。 |
| REQ-013 | Approved | AC-015、AC-016、AC-017、AC-018 | TASK-01、TASK-02、TASK-04 | TASK-01 计算派生祖先标记；TASK-02 保留必要祖先并过滤未变化内容；TASK-04 在双视图核对开启/关闭行为。 |
| REQ-014 | Approved | AC-016、AC-017、AC-018 | TASK-02、TASK-04 | TASK-02 保证大文件完整图计数和筛选顺序；TASK-04 用节点上限素材验证聚焦变化且不绕过上限。 |
| REQ-015 | Approved | AC-017、AC-018、AC-024 | TASK-02、TASK-04 | TASK-02 复用原上限配置并含 removed 计数、只让显式 Diff 路径受影响；TASK-04 回归单份 JSON 画布及其原超限行为。 |
| REQ-016 | Approved | AC-019 | TASK-03、TASK-04 | TASK-03 实现单次解析 10 秒看门狗和侧别超时错误；TASK-04 验收解析超时提示。 |
| REQ-017 | Approved | AC-020 | TASK-03、TASK-04 | TASK-03 实现 Diff 计算 10 秒超时、终止和丢弃迟到结果；TASK-04 验收耗时过长提示且无部分结果。 |
| REQ-018 | Approved | AC-021 | TASK-03、TASK-04 | TASK-03 使用本地 Worker 和本地文件读取，不委托服务端；TASK-04 用哨兵检查网络请求。 |
| REQ-019 | Approved | AC-021 | TASK-03、TASK-04 | TASK-03 不在 Diff 流程发送带内容/哨兵值的分析事件；TASK-04 检查分析事件不含两份 JSON。 |
| REQ-020 | Approved | AC-023 | TASK-01、TASK-02、TASK-03、TASK-04 | TASK-01 建立无 UI 依赖的共享纯模块；TASK-02/03 在共享包内映射并由网页端消费；TASK-04 完成模块边界整体验收。 |
| REQ-023 | Approved | AC-012、AC-014 | TASK-02、TASK-04 | TASK-02 实现 Diff 画布的颜色/虚线/旧新值/类型/连线状态和只读限制；TASK-04 补齐并验证图例、非颜色辨识和 AC-014。 |
| REQ-028 | Approved | AC-011、AC-013 | TASK-03、TASK-04 | TASK-03 提供左右两个输入区外壳；TASK-04 完成桌面并排、默认画布/可选树形及树形同套视觉编码。 |
| REQ-029 | Approved | AC-014、AC-024 | TASK-02、TASK-04 | TASK-02 在 Diff 模式移除节点/边交互且不改默认画布；TASK-04 验证双 Diff 视图无交互且单份 JSON 画布原交互可用。 |
| REQ-030 | Approved | AC-003、AC-010 | TASK-01、TASK-03、TASK-04 | TASK-01 严格标准 JSON、重复键最后值、语法错误；TASK-03 在 UI 标示侧别错误且不执行 Diff；TASK-04 完成错误恢复验收。 |
| REQ-031 | Approved | AC-007 | TASK-01、TASK-04 | TASK-01 按 `===` 比较标量且无规则开关；TASK-04 用 `scalar-equality` 素材确认不归一化。 |
| REQ-032 | Approved | AC-022 | TASK-03、TASK-04 | TASK-03 使用页面局部状态且不接现有 storage 路径；TASK-04 检查 storage 无 Diff 状态、刷新回默认。 |
| REQ-033 | Approved | AC-010、AC-019、AC-020 | TASK-03、TASK-04 | TASK-03 实现直接失败、无中断/重试/部分结果和超时终止；TASK-04 在错误与超时验收中确认。 |

### 3.2 AC-* ↔ REQ-* ↔ TASK-* 追踪表

下表覆盖原 24 条 AC；CR-01 新增 `AC-CR01-1`~`AC-CR01-4` 见第 5 节；补充检查 S-01 在第 4 节说明，不计入 Approved 覆盖。

| AC | 直接对应 REQ | 任务落点 | 主要验证内容 |
| --- | --- | --- | --- |
| AC-001 | REQ-001 | TASK-03、TASK-04 | 双输入同次比较；`nested` 素材直接差异 3 处且 `/user` 不计入。 |
| AC-002 | REQ-002、REQ-003 | TASK-01、TASK-03、TASK-04 | 两侧粘贴与本地 JSON 文件；YAML/XML/CSV 拒绝且不执行 Diff。 |
| AC-003 | REQ-030 | TASK-01、TASK-03、TASK-04 | 重复键取最后值；注释/尾随逗号提示解析错误、不执行 Diff。 |
| AC-004 | REQ-004 | TASK-01、TASK-04 | 排版空白不计差异；字符串内部空白保留。 |
| AC-005 | REQ-005 | TASK-01、TASK-02、TASK-04 | 根对象和嵌套对象的键序变化差异数为 0，映射与界面均不产生差异标记。 |
| AC-006 | REQ-006、REQ-010 | TASK-01、TASK-02、TASK-04 | `/id` 类型变化；`/optional` removed 保留 `null` 旧值。 |
| AC-007 | REQ-007、REQ-031 | TASK-01、TASK-04 | 数值等价/`-0`/大整数/高精度按 JS 行为；字符串边界不归一化；无规则切换开关。 |
| AC-008 | REQ-008 | TASK-01、TASK-02、TASK-04 | 数组按索引比较；数组对象内部继续比较；不报告移动。 |
| AC-009 | REQ-009、REQ-010 | TASK-01、TASK-02、TASK-04 | 整棵容器及内部路径 added/removed 状态和旧/新值均保留；差异总数只按最外层容器计，共 4 处。 |
| AC-010 | REQ-030、REQ-033 | TASK-03、TASK-04 | 单侧错误指明 Before/After；首次错误空状态；已有有效结果时保留上次结果；恢复比较；无重试/中断/部分结果。 |
| AC-011 | REQ-009、REQ-011、REQ-028 | TASK-02、TASK-04 | 桌面双输入并排；默认合并差异画布；树形可选非默认；不修改原始 JSON。 |
| AC-012 | REQ-009、REQ-023、REQ-010 | TASK-02、TASK-04 | 新增/删除/修改/类型变化视觉编码、旧新值、连线随子节点状态、图例和不支持点击。 |
| AC-013 | REQ-009、REQ-028、REQ-010 | TASK-04 | 树形视图沿用颜色与旧/新值展示，removed 节点保留旧值，不修改原 JSON。 |
| AC-014 | REQ-023、REQ-029 | TASK-02、TASK-04 | Diff 画布/树形视图无悬停、点击、弹窗、复制、定位；不影响原单份 JSON 画布。 |
| AC-015 | REQ-012、REQ-013 | TASK-01、TASK-02、TASK-04 | “只看变化”默认开启、双视图生效、保留 `/user` 并隐藏 `/user/name`、差异数仍为 3。 |
| AC-016 | REQ-014、REQ-012、REQ-013 | TASK-02、TASK-04 | 大数组仅变化时只保留根与 `/1997`，关闭后恢复完整内容。 |
| AC-017 | REQ-015、REQ-014、REQ-012、REQ-013 | TASK-02、TASK-04 | 1999 节点低于上限正常渲染，removed `/1997` 保留，双视图与筛选一致。 |
| AC-018 | REQ-015、REQ-012、REQ-013、REQ-014 | TASK-02、TASK-04 | 2001 节点含 removed `/1999` 超限直接失败，双视图隐藏、不可绕过、单份 JSON 不受影响。 |
| AC-019 | REQ-016、REQ-033 | TASK-03、TASK-04 | 可控装置推进到 10 秒使解析超时，提示解析超时、不执行 Diff、无部分结果或重试。 |
| AC-020 | REQ-017、REQ-033 | TASK-03、TASK-04 | 可控装置使 Diff 超过 10 秒，提示耗时过长、不展示部分结果、无中断或重试。 |
| AC-021 | REQ-018、REQ-019 | TASK-03、TASK-04 | Diff 本地计算；网络请求与分析事件不含哨兵和 JSON 内容。 |
| AC-022 | REQ-032 | TASK-03、TASK-04 | Diff 输入/结果/开关/视图不写入 localStorage/sessionStorage；刷新回默认画布和默认开启筛选。 |
| AC-023 | REQ-020 | TASK-01、TASK-02、TASK-03、TASK-04 | 纯算法与数据模型在独立共享 TypeScript 模块，无网页端 UI/页面状态依赖；网页端消费该模块。 |
| AC-024 | REQ-015、REQ-029 | TASK-02、TASK-04 | 原有单份 JSON 输入、画布交互、树形与节点上限行为保持可用。 |

### 3.3 重点串通：REQ-005 → AC-005

- **规则层（TASK-01）**：对象按自身键集合比较，迭代顺序不参与相等判断；`same.json` 对 `key-order-after.json` 必须得到差异总数 0、无 added/removed/changed/typeChanged 节点、无派生 `hasChanges`。
- **映射层（TASK-02）**：合并图只消费模型给出的直接状态与旧/新值，不根据对象键的枚举顺序重新引入差异；映射结果的节点/行/边均不携带 added/removed/changed/typeChanged 元数据（如需保留状态，仅为 unchanged）。
- **展示与验收层（TASK-04）**：`/diff` 端到端载入两份素材后，摘要差异数为 0，画布和树形视图均不出现差异标记；该检查纳入 AC-005 的最终验收记录。

## 4. Draft、Deferred 与补充检查

- **Draft：0 条**。本次不为任何未决规则新增或修改 AC。
- **Deferred：6 条**，均不进入 TASK-01~TASK-04，也不要求通过或失败验收：
  - REQ-021（纯字段顺序变化检测）
  - REQ-022（按元素对齐与移动检测）
  - REQ-024（Diff URL 抓取）
  - REQ-025（YAML/XML/CSV 转换纳入 Diff）
  - REQ-026（VS Code 接入）
  - REQ-027（严格离线等扩展隐私边界）
- **S-01**（360px 窄屏与非颜色辨识）作为 TASK-04 的补充检查执行，但不计入 Approved 覆盖。
- **S-02**（超限时外部升级链接）已确认沿用当前行为并保留现有外部升级链接，以最小改动为准；不作为新增硬性通过/失败条件，TASK-02/TASK-04 只要求沿用现有超限行为。

## 5. 需求变更 CR-01：需求、验收与后续任务对应关系（新增）

> 说明：原 TASK-01~TASK-04、原 27 条 Approved 规则及原 24 条 AC 保持不变；以下仅记录 CR-01 的新增需求、验收案例与后续 GSD 规划的任务落点，不新建或重写历史任务。原 TASK-04 的整体验收范围保持为历史范围，CR-01 的 `REQ-CR01` 与 `AC-CR01-1`~`AC-CR01-4` 在其后追加验收。

### 5.1 需求 ↔ 验收 ↔ 后续任务

| 需求 | 状态 | 直接验收 | 后续任务（待 GSD 规划） | 说明 |
| --- | --- | --- | --- | --- |
| REQ-CR01 | Approved | AC-CR01-1、AC-CR01-2、AC-CR01-3、AC-CR01-4 | 待规划（Diff 错误状态、Worker 逐侧解析反馈与旧结果提示） | 沿用 TASK-03 的双输入/运行时/错误状态范围并扩展为逐侧错误与明确旧结果提示；验收方式沿用 TASK-04，但不改写原任务文本。 |

### 5.2 AC-CR01 追踪

| AC | 直接对应 REQ | 后续任务（待 GSD 规划） | 主要验证内容 |
| --- | --- | --- | --- |
| AC-CR01-1 | REQ-CR01 | 待规划 | 已有有效结果时将 After 改为非法 JSON 并点击“Compare”（比较）：保留旧图和原摘要，显示 After 错误及 `Last valid result (current input is invalid)`。 |
| AC-CR01-2 | REQ-CR01 | 待规划 | 两侧同时非法时两侧分别报错；仅恢复 After 后，Before 错误、旧图、原摘要与旧结果提示继续保留。 |
| AC-CR01-3 | REQ-CR01 | 待规划 | 恢复 Before 并重新比较后差异归零，错误和旧结果提示消失。 |
| AC-CR01-4 | REQ-CR01 | 待规划 | 全新页面首次非法输入显示 After 错误和空状态，不显示旧图及旧结果提示。 |

### 5.3 后续 GSD 规划的验证与范围约束

- **自动化测试**：使用 Node.js 24+ 内置 `node --test` 与 `node:assert` 补充测试，允许新增必要测试文件，不引入第三方依赖。计划覆盖非法输入时保留已有结果、双侧错误及逐侧恢复、旧结果提示的显示与消失条件；具体测试文件名与任务拆分留给后续 GSD 规划。
- **交互触发与文案**：在输入框中编辑只更新文本，不自动解析或校验；点击“Compare”（比较）按钮后才解析、校验并执行比较；旧结果提示使用英文 `Last valid result (current input is invalid)`，仅在“已有有效结果且当前输入非法”时显示，两侧恢复合法并重新比较成功后清除。
- **保留已有验证**：保留 `packages/jsoncrack-react/test/diff-model.test.mjs`、`packages/jsoncrack-react/scripts/check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build`；同时安排浏览器回归和人工验收（按 `docs/specs/ACCEPTANCE.md` 的 `AC-CR01-1`~`AC-CR01-4` 连续操作前三步、独立执行第四步）。
- **范围约束**：不改比较算法、计数、筛选、节点上限及隐私要求；不回归原 AC-001~AC-024；新增的旧结果提示与双侧错误只存在于当前页面内存，不写入 storage。
- **与历史任务的关系（仅记录，不改写）**：TASK-03（双输入、运行时与错误状态）是 CR-01 的主要相关历史任务；TASK-04（摘要、筛选、双视图与整体验收）是原整体验收落点；CR-01 的后续任务由 GSD 规划在其基础上补充，不覆盖原任务及编号。
- **Draft / Deferred**：CR-01 不新增 Draft 或 Deferred 规则。
