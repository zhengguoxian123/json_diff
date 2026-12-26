# JSON Crack 网页版 JSON Diff 实施计划

## 1. 范围与前提

- 本计划覆盖 `docs/specs/SPEC.md` 中的原 27 条 Approved 规则（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033）和 `docs/specs/ACCEPTANCE.md` 中的原 24 条 AC（AC-001~AC-024）；CR-01 新增的 `REQ-CR01` 与 `AC-CR01-1`~`AC-CR01-4` 的变更范围与验证方案见第 8 节。
- 当前 Draft 为 0 条；6 条 Deferred（REQ-021~REQ-022、REQ-024~REQ-027）不纳入本次实施和验收。
- 本计划只确定实现位置、模块边界、数据流、验证与回退安排，不改变已批准的产品行为；产品规则仍以 SPEC 编号为准，验收仍以 ACCEPTANCE 编号和 `docs/specs/fixtures/INDEX.md` 为准。

## 2. 薄影响面核对（源码依据）

本轮只核对与入口、状态隔离、图数据接入、节点上限和验证直接相关的位置，不重新展开完整源码导览。

- **现有单份 JSON 入口与状态耦合**：`/editor` 由 `apps/www/src/pages/editor.tsx:66-117` 组合 `TextEditor`、`LiveEditor` 和 `Allotment` 分栏；输入内容经 `apps/www/src/store/useFile.ts:100-120` 的 `setContents` 写回，`contentToJson` 支持 JSON、YAML、XML、CSV（`apps/www/src/lib/utils/jsonAdapter.ts:4-45`），还会在满足条件时写入 `sessionStorage`（`apps/www/src/store/useFile.ts:114-118`）。因此 Diff 若直接复用这条链路，会把多格式转换、会话持久化和单输入状态一起带入。
- **现有视图选择会持久化**：`LiveEditor` 和 `ViewMenu` 都使用 `sessionStorage` 保存 `viewMode`（`apps/www/src/features/editor/LiveEditor.tsx:30-37`、`apps/www/src/features/editor/Toolbar/ViewMenu.tsx:9-12`）。Diff 的视图选择和“只看变化”状态按 REQ-032 必须只存在于当前页面内存中，不能直接复用这两个视图入口。
- **现有图数据与渲染入口**：`GraphView` 读取 `useJson` 后把 `json` 传给共享 `JSONCrack`（`apps/www/src/features/editor/views/GraphView/index.tsx:38,81-94`）；`JSONCrack` 在内部调用 `parseGraph` 生成 `nodes`/`edges`，再以 `graph.nodes.length > maxRenderableNodes` 判断超限（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:167-227`）。当前 `GraphData` 只有 `nodes` 和 `edges`，`NodeData`/`NodeRow` 没有差异状态、旧值/新值或类型变化字段（`packages/jsoncrack-react/src/types.ts:11-31`）。
- **共享包与复用边界**：网页端和 VS Code 都依赖 `jsoncrack-react`（`apps/www/package.json:16`、`apps/vscode/package.json:121`），共享包已有构建和 lint 脚本（`packages/jsoncrack-react/package.json:37-41`）。网页端采用静态导出（`apps/www/next.config.js:8-10`），没有服务端 Diff 计算入口；纯 Diff 逻辑放入共享包并保持无 React/UI 依赖，符合 REQ-020/AC-023，也不会扩大 VS Code 范围。
- **节点上限与超限界面**：开发环境上限为 `2000`（`apps/www/.env.development:1`），生产配置为 `800`（`apps/www/.env:1`）；网页端通过 `apps/www/src/constants/graph.ts:6` 读取，并在非有限值时回退 `1500`（`apps/www/src/features/editor/views/GraphView/index.tsx:68`），共享组件默认值也是 `1500`（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:75`）。超限界面由 `NotSupported` 提供（`apps/www/src/features/editor/views/GraphView/NotSupported.tsx:59-105`）。
- **现有验证能力**：根脚本提供 `dev:www`、`build`、`lint`（`package.json:13-26`），CI 执行 `pnpm turbo run lint` 和 `pnpm turbo run build`（`.github/workflows/pull-request.yml:52-56`），仓库没有自动化测试框架，贡献指南要求手动验证（`CONTRIBUTING.md:89-92`）。根 `package.json:31-35` 声明 Node `>=24`，可使用 Node 24 内置的 `node --test` 运行新增的纯逻辑测试，无需引入测试框架依赖。

结论：

1. Diff 应使用独立入口和局部内存状态，避免触碰 `useFile`、`useJson`、`sessionStorage` 与现有单份 JSON 交互链路。
2. 现有 `JSONCrack` 只接受 JSON 输入（文本或对象/数组）并在内部重新序列化、解析，无法直接承载“合并图 + removed 节点 + 旧值/新值 + 差异状态”。需要在共享包中增加**向后兼容的**预构建图和 Diff 渲染适配，而不是改变原有 `json` 分支。
3. 现有对象的图结构会把对象属性放在节点行中，数组元素形成子节点；合并图映射应沿用这一形态，节点上限按映射后的完整图节点数统计，removed 节点不能丢弃。

## 3. 两种改法比较与选择

| 维度 | 改法 A：界面里直接比较两份 JSON 并生成展示 | 改法 B：先生成独立差异模型，再映射到现有图数据 |
| --- | --- | --- |
| REQ-020 / AC-023 | 比较规则与页面状态、渲染逻辑混在一起，难以形成独立共享模块。 | 纯比较、状态和计数位于无 UI 依赖的 TypeScript 模块，网页端只消费结果，直接满足共享与复用要求。 |
| 规则正确性与固定素材核对 | 需通过页面或组件驱动才能核对键序、数组索引、类型、`null`、计数等规则，定位失败成本高。 | 可直接用固定素材跑纯逻辑测试，逐路径核对状态、旧/新值、派生标记与摘要计数。 |
| removed 节点与旧/新值 | 现有 `parseGraph` 只接受 JSON 文本并重建图，无法表达 removed 分支的旧值；若先拼一个伪 JSON，会丢失类型与新旧值语义。 | 差异模型显式保留 added/removed/changed/typeChanged、旧值/新值和路径，映射层再按现有图节点/行结构展开。 |
| 复用现有图画布 | 可以复用 `parseGraph` 的渲染形态，但必须绕开 `JSONCrack` 的内部解析才能保留历史值，改动容易波及现有单份 JSON 链路。 | 给共享 `JSONCrack` 增加可选的预构建图/Diff 模式，默认 `json` 分支保持不变，现有网页端和 VS Code 调用不需要迁移。 |
| 节点上限、筛选与错误状态 | 筛选和上限容易与渲染后的临时结构耦合；开启“只看变化”时可能误用过滤后节点数。 | 合并图先完整生成并统计节点数（含 removed），再按同一模型生成筛选后的可见图，上限与筛选互不绕过。 |
| 隐私与持久化隔离 | 若直接改造 `/editor`，容易继承 `useFile` 的 `sessionStorage`、视图持久化和多格式转换。 | 新建独立 `/diff` 页面和局部状态，不接入编辑器 store 与 storage，便于验证 REQ-018/019/032。 |
| 主要代价 | 表面上少一个中间层，但最终仍需为 removed、旧值、类型变化和图渲染补一层结构。 | 多一层纯数据模型与映射函数，需要维护模型到图数据的字段约定。 |

**选择改法 B：先形成独立差异模型，再映射到现有图数据。** 依据是 `JSONCrack` 当前只接受 JSON 输入并在内部重新序列化、解析（`JSONCrackComponent.tsx:50-63,169-182`）、现有图数据没有 Diff 元数据（`types.ts:11-31`）、编辑器状态会写入存储（`useFile.ts:114-118`、`LiveEditor.tsx:30-37`）。改法 A 在简单同构对象上看似更短，但在 removed 旧值、类型变化、节点计数、共享模块和单份 JSON 回归上都需要额外结构或分支；改法 B 把这些复杂度集中在可测试的纯模型与映射中，并让共享画布只负责新增的可选渲染路径。

## 4. 所选方案与实现落点

### 4.1 总体数据流

```text
Before 文本/文件 ─┐
                  ├─> 严格 JSON 解析（本地 Worker，10 秒超时）
After 文本/文件 ──┘             │
                                ▼
                       独立差异模型（纯逻辑）
                   directStatus / derived / counts
                                │
                   ┌────────────┴────────────┐
                   ▼                         ▼
           合并 GraphData 映射        差异摘要/树形数据
         （含 removed 与祖先）        （同一模型派生）
                   │                         │
         可选预构建图 + Diff 模式       只读树形视图
                   │                         │
                   └────────── 同一“只看变化”筛选 ──────────┘
```

### 4.2 共享纯差异模块

- 位置：计划新增 `packages/jsoncrack-react/src/diff/`，并从 `packages/jsoncrack-react/src/index.ts` 导出公开类型和函数；该目录内不导入 React、Reaflow、styled-components、网页端 store 或页面组件。
- 职责：
  - 严格 JSON 解析：使用 `JSON.parse` 语义，重复键后值覆盖前值，注释和尾随逗号直接报错；不调用 `contentToJson`，因此不会接受或转换 YAML/XML/CSV。
  - 对象按键集合比较，任意嵌套层级忽略键顺序；数组从索引 0 逐项比较，不做元素对齐或移动检测。
  - 严格区分 object、array、string、number、boolean、null；类型不同记录为类型变化并保留旧/新类型与值；数值按 JavaScript 数值语义和 `===` 比较，不做字符串归一化。
  - 节点记录路径、直接状态（unchanged/added/removed/changed/typeChanged）、旧值/新值、旧类型/新类型；派生的 `hasChanges`/`isDerived` 表示“自身无直接变化但有变化后代”；同时保存直接计数与子树计数；摘要统计直接差异节点时，整棵 added/removed 子树只按最外层容器计 1 次，其后代不重复计数。
  - 对 added/removed 容器展开内部路径并让后代保持对应的 added/removed 状态与对应一侧的值，确保整棵新增/删除子树都能被映射和核对。
  - 提供只读的“仅看变化”可见路径计算：保留所有直接差异节点及其到根的祖先，隐藏其余 unchanged 节点；开关关闭时返回完整模型。
  - 提供可注入时钟/调度器的超时控制函数，供网页端 Worker 适配层复用和确定性测试使用。

### 4.3 合并图映射与共享画布适配

- 在共享模块中新增 `mapDiffToGraph`：把差异模型映射为现有 `GraphData` 形态。对象容器继续使用节点行表达直接属性，数组元素继续使用子节点表达索引；每个节点/行携带可选 Diff 元数据（直接状态、派生标记、旧/新值、旧/新类型、路径）。
- removed 的容器节点、数组元素、对象行和其旧值全部保留；added 展示新值；changed 展示“旧值 → 新值”；typeChanged 展示旧/新类型和旧/新值；未变化祖先保留在结构中但不计入直接差异数。
- 连线状态按目标子节点的有效状态生成：子节点直接差异沿用其状态；子节点自身无直接差异但存在变化后代时，连线按 `changed` 标记（覆盖 `edge-state` 素材）。跨状态时默认跟随子节点。
- `GraphData`/`NodeData`/`NodeRow`/`EdgeData` 只新增**可选**的 Diff 元数据字段，现有 `parseGraph` 输出和所有未传 Diff 字段的调用保持兼容。
- 共享 `JSONCrack` 增加向后兼容的预构建图与 Diff 渲染模式：
  - 传入预构建图时跳过内部 `parseGraph`，直接使用图数据，并仍按 `maxRenderableNodes` 检查节点数、清空节点边并交由回退界面处理。
  - Diff 模式下使用只读节点/边渲染：颜色与线型表达状态，显示旧/新值、类型变化和连线状态；不绑定节点点击、悬停、弹窗、复制或定位，不渲染可点击链接。默认模式保持原 `CustomNode`/`CustomEdge` 行为。
  - 现有 `GraphView` 和 VS Code 仍只传 `json` 并使用默认模式，因此不改变原节点上限、交互和渲染路径。

### 4.4 独立 `/diff` 入口、双输入与错误状态

- 入口：计划新增独立路由 `apps/www/src/pages/diff.tsx`，页面实现放在 `apps/www/src/features/diff/`。该页面不挂载 `useFile`、`useJson`、`LiveEditor` 或 `ViewMenu`，输入、结果、开关和视图选择全部使用局部内存状态。
- 导航：仅在现有导航的 Tools 菜单增加指向 `/diff` 的普通链接（`apps/www/src/layout/PageLayout/Navbar.tsx:105-153` 和 `apps/www/src/features/editor/Toolbar/ToolsMenu.tsx:13-60`），不向编辑器状态或图组件传参。
- 双输入区：Before/After 各提供粘贴文本框和本地 JSON 文件选择；文件内容通过浏览器本地 `File.text()` 读取。非 JSON 扩展名和严格 JSON 解析失败都不启动 Diff，提示“仅支持标准 JSON”或解析错误，不调用 `contentToJson`。
- 执行与超时：在本地 Web Worker 中依次执行 Before 解析、After 解析、差异模型计算；主线程仅发送文本给本地 Worker，不发起网络请求、不调用带内容参数的分析事件。每侧解析与 Diff 计算分别由 10,000ms 看门狗计时，到期终止 Worker 并报告对应阶段；迟到消息忽略，不产生部分结果。页面不提供中断、重试或部分结果按钮（REQ-033）。
- 错误状态：
  - 解析错误必须带侧别（Before/After）并定位到对应输入区。
  - 首次比较即出错：结果区显示空状态，不显示部分结果。
  - 已有有效结果后，任一侧解析出错：保留上次有效结果，同时显示该侧错误；改回合法输入并再次比较后恢复。
  - Diff 超时或合并图超过节点上限：直接失败，隐藏 Diff 画布和树形视图，不把过滤后节点数当作上限判断依据；节点超限沿用现有 `NotSupported` 回退界面（保留现有外部升级链接，最小改动）。

### 4.5 摘要、筛选、双视图与窄屏

- 摘要从差异模型直接读取：分别显示 added、removed、changed、typeChanged 和总数；派生的 unchanged 祖先不计入差异数。
- “只看变化”默认开启，状态只存在于页面内存；开启时画布和树形视图使用同一套可见路径，保留差异项及必要祖先，关闭时展示完整内容。节点上限始终在完整合并图上先判断，筛选后不再放宽。
- 默认视图为 Diff 画布；树形视图为可选的只读视图，使用同一套状态语义、颜色、旧/新值和类型变化展示，不提供点击、悬停、弹窗、复制或定位。
- 图例和每个状态节点同时使用颜色与文字/符号（例如新增 `+`、删除 `-`、修改 `~`、类型变化 `Δ`），不依赖颜色单独辨识；删除节点使用红色与虚线，修改用黄色，类型变化用橙色，新增用绿色，但不写死具体色值。
- 桌面双输入区左右并排；页面在 360px 宽视口下改为纵向排布，控制区、错误提示、摘要、图例和结果区可滚动且不被裁切。Diff 画布与树形视图遵循响应式容器，不套用 `/editor` 的 `Allotment` 最小分栏宽度。

### 4.6 SPEC §4 留给 Plan 的实现安排逐项回应

1. **Diff 入口位置，改造现有页面还是新增入口**：新增独立 `/diff` 路由和 `features/diff` 页面；现有 `/editor` 保持原入口和单份 JSON 链路。导航只增加 `/diff` 链接。
2. **页面、组件、函数选型与状态/样式组织**：输入、摘要、图例、Diff 画布、只读树形视图、结果状态分别放在 `apps/www/src/features/diff/` 下的页面组件中；使用 React 局部状态、现有 Mantine/styled-components 样式体系，不新增持久化 store。共享纯函数与图映射放在 `packages/jsoncrack-react/src/diff/`。
3. **独立 TypeScript 共享模块的归属、导出、构建与验证**：放在已有共享包 `packages/jsoncrack-react` 的 `src/diff/`，从 `src/index.ts` 导出；沿用该包的 Vite 构建与 `tsc` 类型产出，无 React/网页端依赖；用 Node 24 内置 `node --test` 对构建产物核对纯逻辑和映射，再用包级 build/lint 验证导出。
4. **节点上限配置沿用、合并图计数、10 秒超时与性能验证**：复用 `SUPPORTED_LIMIT`（`apps/www/src/constants/graph.ts:6`）和 GraphView 的 `1500` 回退规则；合并图包含 removed 节点，先按 `graph.nodes.length` 对完整图计数，再执行“只看变化”。解析与 Diff 使用本地 Worker + 10,000ms 看门狗；验证使用可注入时钟/调度器的超时控制函数，以虚拟时钟推进到 9,999ms 和 10,000ms，不依赖机器偶发耗时。
5. **错误、超时文案与呈现**：用带 `stage`/`side`/`reason` 的类型化错误驱动输入区错误、空状态、保留上次有效结果和超限回退；超限沿用 `NotSupported`（保留现有外部升级链接）。文案只描述解析错误、解析超时、Diff 耗时过长和节点超限，不提供重试/中断按钮。
6. **与现有输入、分析和浏览器存储的接入方式**：Diff 不调用 `useFile`/`useJson`/`useSessionStorage`，不把输入、结果、开关或视图写入 storage，不在 Diff 流程中调用包含 JSON 内容的 `gaEvent` 或发送 `fetch`。输入文件仅在浏览器本地读取，Worker 只加载同源静态脚本。
7. **粘贴与本地文件控件**：Before/After 各使用可粘贴的多行文本框和本地文件选择输入，文件选择限定 JSON 并在读取后做严格解析；不使用会静默转换 YAML/XML/CSV 的现有 `contentToJson`。
8. **既有单份 JSON 查看链路保护**：不修改 `apps/www/src/pages/editor.tsx`、`TextEditor`、`useFile`、`useJson`、`GraphView`、`LiveEditor`、`TreeView`、`ViewMenu` 或 `apps/vscode/src/App.tsx` 的行为；共享 `JSONCrack` 的新增参数均为可选，默认模式沿用原 `parseGraph`、节点上限、交互和回退逻辑。

## 5. 文件影响清单

### 5.1 计划新增

- `packages/jsoncrack-react/src/diff/`：严格解析、差异模型、比较器、计数/派生标记、合并图映射、筛选辅助和可注入超时控制。
- `packages/jsoncrack-react/test/`：使用固定素材的 Node 24 纯逻辑/映射/超时测试（`.mjs`，导入共享包构建产物）。
- `apps/www/src/pages/diff.tsx`：独立 Diff 页面入口。
- `apps/www/src/features/diff/`：Before/After 输入区、局部状态、Worker 适配、摘要、图例、Diff 画布容器、只读树形视图和响应式样式。

### 5.2 计划修改（均为增量或可选能力）

- `packages/jsoncrack-react/src/index.ts`：导出 Diff 模型、比较、映射、筛选和超时辅助。
- `packages/jsoncrack-react/src/types.ts`：在 `NodeRow`/`NodeData`/`EdgeData` 上增加可选 Diff 元数据，不改变既有必填字段。
- `packages/jsoncrack-react/src/JSONCrackComponent.tsx`、`packages/jsoncrack-react/src/components/`：增加可选的预构建图/Diff 渲染分支和只读 Diff 节点/边组件；`json` 默认分支保持原样。
- `apps/www/src/layout/PageLayout/Navbar.tsx`、`apps/www/src/features/editor/Toolbar/ToolsMenu.tsx`：各增加一个导航到 `/diff` 的普通链接，不加入 Diff 状态或回调。

### 5.3 明确保持不动

- `apps/www/src/pages/editor.tsx`、`apps/www/src/features/editor/TextEditor.tsx`、`apps/www/src/store/useFile.ts`、`apps/www/src/store/useJson.ts`、`apps/www/src/features/editor/views/GraphView/`、`apps/www/src/features/editor/LiveEditor.tsx`、`apps/www/src/features/editor/views/TreeView/`、`apps/www/src/features/editor/Toolbar/ViewMenu.tsx`。
- `apps/vscode/src/App.tsx`。
- `docs/specs/SPEC.md`、`docs/specs/ACCEPTANCE.md`、`docs/specs/BRIEF.md`、`docs/specs/fixtures/`。

## 6. 验证入口

### 6.1 纯逻辑、映射与超时单元验证

在共享包构建后运行 Node 24 内置测试：

```bash
pnpm --filter jsoncrack-react build
node --test packages/jsoncrack-react/test/diff-model.test.mjs packages/jsoncrack-react/test/diff-graph.test.mjs packages/jsoncrack-react/test/diff-runtime.test.mjs
```

- `diff-model.test.mjs`：直接读取 `docs/specs/fixtures/`，核对键序、数组索引、类型变化、`null`、数值/字符串 `===`、重复键、非法 JSON、直接状态、派生标记和计数。
- `diff-graph.test.mjs`：核对 removed 保留、必要祖先、连线状态、2000 上限（1999/2001 及边界）、筛选不能绕过上限，以及仅键序变化不产生差异元数据。
- `diff-runtime.test.mjs`：用可注入时钟和受控任务验证 9,999ms 未超时、10,000ms 触发对应侧解析超时或 Diff 超时、终止后迟到结果被忽略、错误不携带部分结果。

### 6.2 静态检查与构建

```bash
pnpm turbo run lint
pnpm turbo run build
```

这与 CI 的检查入口一致（`.github/workflows/pull-request.yml:52-56`）；`turbo run build` 同时验证共享包构建、网页端静态导出（`apps/www/next.config.js:9`）和 Worker 资源打包。

### 6.3 浏览器验收

```bash
pnpm dev:www
```

在浏览器打开 `/diff`，使用 Playwright MCP 或人工按 `docs/specs/ACCEPTANCE.md` 逐条验收，并覆盖：

- 桌面 `1280×800`：双输入区并排、默认 Diff 画布、树形视图可选、摘要与图例、`visual-states`/`edge-state` 素材。
- 360px 宽视口：输入区、错误提示、摘要、图例和结果可操作且不被裁切；状态同时有文字/符号，不只靠颜色。
- 两侧粘贴与本地 JSON 文件、YAML/XML/CSV 拒绝、重复键、注释/尾随逗号、单侧错误、保留上次有效结果、首次即错空状态和恢复比较。
- 节点上限素材在 `pnpm dev:www` 的 `2000` 配置下：低于上限 1999 正常显示；高于上限 2001 直接失败且画布/树形均不显示；开关和筛选不能绕过上限。
- 隐私哨兵素材：网络请求和分析事件中不出现 `DIFF_PRIVACY_SENTINEL_BEFORE`/`DIFF_PRIVACY_SENTINEL_AFTER`；刷新后 Diff 输入、结果、开关和视图选择均不恢复。
- 逐项回归 `REQ-015`/`AC-024`：在 `/editor` 使用 `same.json`、`node-limit-under-before.json`、`node-limit-over-before.json` 检查单份 JSON 输入、画布/树形视图、原有节点交互和原有超限行为。

### 6.4 10 秒超时的可复现装置

- 生产路径：本地 Worker + 10,000ms 看门狗，超时后终止 Worker 并将迟到消息丢弃。
- 验证路径：使用带虚拟时钟/调度器的超时控制函数，在 `9,999ms` 断言未失败、在 `10,000ms` 断言对应侧解析超时或 Diff 超时；用不会返回结果的受控任务模拟阻塞，不以真实等待或机器速度为判定依据。
- 浏览器层需要模拟时，使用同一 Worker/时钟适配接口注入受控任务并推进到阈值，确保用户看到的是对应侧解析超时或 Diff 耗时过长提示，而不是部分结果。

## 7. 风险与回退安排

| 风险 | 影响 | 缓解与验证 | 回退安排 |
| --- | --- | --- | --- |
| 共享 `JSONCrack` 改动影响现有单份 JSON 画布 | 可能破坏 REQ-015/AC-024 | 新参数全部可选；预构建图和 Diff 模式只在显式传入时生效；用 `/editor` 原有链路做回归，`pnpm turbo run build` 验证共享包与网页端构建 | 删除新增的预构建图/Diff 分支和可选类型字段，恢复共享组件到仅 `json`/`parseGraph` 路径；Diff 页面不触及 `/editor`，移除 `/diff` 链接即可完全摘除功能 |
| 合并图节点计数口径与现有图不一致 | 可能误判上限或漏算 removed | 映射沿用现有对象行/数组子节点结构；在完整合并图上先计数再筛选；用 1999/2001 素材和 removed 节点断言核对 | 保留原始单份画布不变；若 Diff 节点计数有争议，只回退 Diff 入口与映射，不修改原 `GraphView`/`JSONCrack` 默认计数 |
| 对象属性使用节点行表达，与按路径逐节点统计产生歧义 | 可能影响 removed 路径和筛选 | 以现有图数据形态映射，模型保留每个路径的 Diff 元数据；测试同时核对图行/节点与模型路径 | 若必须改为逐路径节点，只替换 `mapDiffToGraph` 适配层和对应测试，不改差异模型与现有单份 JSON 链路 |
| Worker 在静态导出中打包失败或超时无法覆盖阻塞解析 | 无法满足 REQ-016/REQ-017 | 将 Worker 入口限定为本地静态模块；`pnpm turbo run build` 检查静态导出；超时控制函数与 Worker 适配解耦并做虚拟时钟测试 | 回退到不启用 `/diff` 链接；保留纯模型测试与共享模块，待 Worker 打包问题解决后再接入页面，不影响现有 `/editor` |
| 360px 窄屏或长旧/新值造成裁切 | 影响 S-01 与可用性 | 使用纵向响应式布局、可滚动结果容器和文本换行；在 360px 宽视口中逐项检查输入、错误、摘要、图例和结果 | 只调整 `features/diff` 样式；不影响任何现有单份 JSON 页面样式 |
| 分析、storage 或文件读取泄露 JSON 内容 | 违反 REQ-018/019/032 | Diff 路由使用局部状态、本地文件读取和本地 Worker；不在 Diff 流程调用带内容参数的 `gaEvent`、`fetch` 或 `sessionStorage`；用隐私哨兵和刷新检查验证 | 移除 Diff 页面及入口链接即可完全停止 Diff 路径；全局分析只保留既有页面行为，不需要改动现有分析基础设施 |
| 长时间遗留的空状态或错误状态不一致 | 影响 AC-010/AC-019/AC-020 | 将状态转换集中在一个可测试的运行状态模块；先核对首次错误、保留上次有效、超时/超限、恢复比较四种路径 | 仅回退 `features/diff` 的状态/UI 层，保留已通过测试的共享模型与映射 |

## 8. 需求变更 CR-01：变更范围与验证方案（新增）

本节只补充 CR-01 的变更范围和验证方案；具体开发任务留待后续 GSD 规划，不重写原有 TASK 或已批准规则。

### 8.1 变更范围

- **新增行为**：
  - 在输入框中编辑只更新文本，不自动解析或校验；点击“Compare”（比较）按钮后才解析、校验并执行比较；
  - 已有有效比较结果且当前输入非法时，在结果区域明确显示 `Last valid result (current input is invalid)`，并继续展示旧差异图与原摘要；
  - 每个输入侧分别反馈自身的解析错误，两侧同时非法时两侧错误同时显示，不得只提示其中一侧；
  - 两侧恢复合法并完成重新比较后，移除旧结果提示与错误提示，按新的比较结果更新（含差异归零）；
  - 首次比较即出错时仍显示空状态和出错侧错误提示，不显示旧结果提示；
  - Diff 超时或节点超限沿用现有失败行为与提示，不显示旧结果提示。
- **保持不变**：比较算法、差异计数、可见性筛选、节点上限、隐私与持久化要求，以及原有 `/editor` 单份 JSON 查看链路。
- **范围边界**：本轮只修改规范文档，不修改生产代码、测试代码、依赖或 `.planning/`；CR-01 的实现任务由后续 GSD 规划确定，不新增或重写原 TASK-01~TASK-04。

### 8.2 当前实现与预期落点（供后续 GSD 规划）

- 现有实现已在解析错误时保留 `state.model`，并在结果区显示旧结果提示（`apps/www/src/features/diff/state.ts:120-126`、`apps/www/src/features/diff/DiffResult.tsx:99-107`）；重新比较成功后 `succeeded` 会替换模型并清理错误（`apps/www/src/features/diff/state.ts:148-156`）。
- 与 CR-01 的差距：
  - Worker 在 Before 解析失败时提前返回，只上报 Before 错误（`apps/www/src/features/diff/diff.worker.ts:18-32`），两侧同时非法时无法同时反馈 After 错误；
  - 状态模型当前只保存单一 `DiffError`（`apps/www/src/features/diff/types.ts:18-22`、`apps/www/src/features/diff/types.ts:39`、`apps/www/src/features/diff/state.ts:120-126`），需要同时表达两侧解析错误并保留旧结果；
  - 当前旧结果提示为通用英文文案，且只要存在旧模型和任意错误就会显示（`apps/www/src/features/diff/DiffResult.tsx:99-107`、`apps/www/src/features/diff/messages.ts:28-31`）；CR-01 已确认：仅在“已有有效结果且当前输入非法”时显示精确文案 `Last valid result (current input is invalid)`，Diff 错误、超时与节点超限沿用现有失败行为与提示，不显示该旧结果提示；
  - 当前 `text-changed` 在两侧错误均被编辑清除后会令状态回到 `success` 并隐藏旧结果提示（`apps/www/src/features/diff/state.ts:29-41`、`apps/www/src/features/diff/state.ts:43-51`、`apps/www/src/features/diff/state.ts:58-78`）；CR-01 已确认：输入编辑只更新文本、不自动校验，旧结果提示与错误保持到两侧恢复合法并点击“Compare”重新比较成功后清除；
- 上述为范围与现状说明，不限定具体组件拆分、状态结构或测试文件名；由后续 GSD 规划决定。

### 8.3 验证方案

- **自动化测试**：后续实施阶段使用 Node.js 24+ 内置 `node:test` 与 `node:assert` 补充自动化测试，允许新增必要的测试文件，不引入第三方依赖（沿用 `package.json:31-35` 的 Node 版本要求与现有测试风格）。计划覆盖：
  - 非法输入时保留已有结果：已有 `model` 时解析失败不丢失旧结果；
  - 双侧错误及逐侧恢复：Before、After 同时非法时两侧错误并存；仅恢复一侧时只清除该侧错误；
  - 旧结果提示的显示与消失条件：仅在“已有有效结果且当前输入非法”时显示 `Last valid result (current input is invalid)`；输入编辑期间不自动校验或隐藏提示；首次即错不显示；两侧恢复合法并重新比较成功后消失；节点超限仍按原规则不保留可见结果。
- **保留已有验证**：保留现有 `packages/jsoncrack-react/test/diff-model.test.mjs`、`packages/jsoncrack-react/scripts/check-diff.ts`，以及 `pnpm --filter jsoncrack-react build`、`pnpm turbo run lint`、`pnpm turbo run build` 验证入口；不因 CR-01 放宽或替换原有检查。
- **浏览器回归与人工验收**：使用 `pnpm dev:www` 在 `/diff` 按 `docs/specs/ACCEPTANCE.md` 的 `AC-CR01-1`~`AC-CR01-4` 执行，其中前三条为同一页面连续操作、第四条为全新页面独立执行；同时回归原 AC-010 与 S-01 的窄屏/非颜色辨识检查，确认新增提示可见且不被裁切。
- **边界回归**：继续验证 REQ-032 的零持久化与 REQ-018/019 的本地计算、不泄露哨兵；CR-01 新增的旧结果提示与双侧错误只存在于当前页面内存，不写入 storage。
- **测试文件命名说明**：§6.1 中的 `diff-graph.test.mjs`、`diff-runtime.test.mjs` 为原计划的测试文件命名；当前仓库实际已有 `packages/jsoncrack-react/test/diff-model.test.mjs` 与 `packages/jsoncrack-react/scripts/check-diff.ts`，CR-01 新增测试的文件名由后续 GSD 规划确定。
