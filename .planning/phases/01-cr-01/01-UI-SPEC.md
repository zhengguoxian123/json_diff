---
phase: "1"
slug: "cr-01"
status: approved
shadcn_initialized: false
preset: none
created: "2026-12-27"
reviewed_at: "2026-12-27"
---

# Phase 1 — CR-01 行为修复与测试覆盖 — UI 设计契约

> 本文件是 `/diff` CR-01 行为的视觉与交互契约。由 gsd-ui-researcher 生成，并由 gsd-ui-checker 验证。
>
> 来源：`.planning/phases/01-cr-01/01-CONTEXT.md`、`.planning/REQUIREMENTS.md`、`.planning/ROADMAP.md`、`docs/specs/SPEC.md`、`docs/specs/ACCEPTANCE.md`，以及直接检查 `apps/www/src/features/diff`。

---

## 设计系统（Design System）

| 属性 | 值 |
|----------|-------|
| 工具 | none（保留现有 Mantine + styled-components；未初始化 shadcn） |
| 预设 | 不适用 |
| 组件库 | Mantine 8.3.14（`@mantine/core`）；diff 局部组合使用 styled-components 6.3.8 |
| 图标库 | react-icons 5.5.0（`react-icons/lu`：`LuFileJson`、`LuTriangleAlert`） |
| 字体 | 页面 UI 使用 `next/font` 加载 Inter；JSON 文本域和树使用 `ui-monospace` 字体栈 |

shadcn 门禁：`components.json` 不存在，但本仓库已安装 Mantine 设计系统。Phase 1 是锁定最小改动的行为修复阶段；不要初始化 shadcn、引入 Tailwind 或迁移现有基础组件。

### 视觉层级（Visual Hierarchy）

- 主视觉锚点：Comparison result 区域，包括其状态徽标以及图、树或空状态。
- 次视觉锚点：Compare 主操作按钮及其相邻状态文本。
- 辅助界面：Before 与 After 输入面板，其后是结果区域内的结果摘要和图例。
- 错误优先级：各侧错误直接位于受影响输入框下方；旧结果提示位于结果正文顶部、结果标题下方、结果工具栏上方。

---

## 组件清单（Component Inventory）

Enumerated by `find apps/www/node_modules/@mantine/core/esm/components -mindepth 1 -maxdepth 1 -type d | wc -l` — 102 component modules — `@mantine/core@8.3.14` — 2026-12-27.

以上溯源行表明，此表仍是一份**非穷尽**的已知可用组件清单，绝不是封闭白名单——执行器可以使用设计系统导出的任意组件。检查表外组件是预期路径，不是例外。

| 组件 | 导入路径 | 说明 |
|-----------|-------------|-------|
| Button | `@mantine/core` | Compare 主操作按钮；保留 `color="brightBlue"`、`size="md"`、`radius="md"` 和加载状态。 |
| Loader | `@mantine/core` | 结果加载行中的进行中指示器。 |
| Textarea | `@mantine/core` | 可用基础组件；本阶段保留现有 `JsonTextarea` 样式组件。 |
| VisuallyHidden | `@mantine/core` | 可用基础组件；保留现有视觉隐藏文件输入模式。 |
| Badge | `@mantine/core` | 可用基础组件；保留现有 `StatusBadge`，确保状态色调和测试钩子稳定。 |
| Alert | `@mantine/core` | 可用基础组件；CR-01 保留现有 `FieldError` 和 `StaleNotice` 样式组件。 |
| SegmentedControl | `@mantine/core` | 可用基础组件；保留现有 Canvas/Tree `ViewSwitch` 及按下状态语义。 |
| Switch | `@mantine/core` | 可用基础组件；保留现有带 `role="switch"` 的 `OnlyChangesButton`。 |
| Stack, Group, Flex, Grid, SimpleGrid | `@mantine/core` | 可用于后续工作的布局基础组件；Phase 1 不迁移布局。 |
| ScrollArea | `@mantine/core` | 可用于可滚动界面；现有树保留原生溢出滚动。 |

需要修改或复用的现有 diff 局部模块：`DiffPage`、`DiffInputPanel`、`DiffResult`、`DiffSummary`、`DiffLegend`、`DiffTreeView`、`DiffLimitExceeded`、`useDiffComparison`、`state`、`messages`、`types`、`runtime` 和 `styles`。Phase 1 在原位修改这些模块；无需新增设计系统组件。

---

## 间距尺度（Spacing Scale）

声明值（必须为 4 的倍数）：

| Token | 值 | 用途 |
|-------|-------|-------|
| xs | 4px | 图标间距、行内偏移、紧凑标签间距 |
| sm | 8px | 紧凑元素间距、标签与控件间距 |
| md | 16px | 默认堆叠间距、结果正文内边距、移动端页面内边距 |
| lg | 24px | 页面区块间距、页头与表单间距 |
| xl | 32px | 桌面端页面上下内边距 |
| 2xl | 48px | 需要时用于主要区块分隔 |
| 3xl | 64px | 需要时用于页面级间距 |

例外：CR-01 新增或修改的间距无例外。未触及的基线样式保留当前紧凑几何尺寸以最小化差异；修改某个区域时，不要重新调整无关元素的间距。

---

## 字体排版（Typography）

| 角色 | 字号 | 字重 | 行高 |
|------|------|--------|-------------|
| 标签 | 12px | 700 | 1.4 |
| 正文 | 14px | 400 | 1.5 |
| 标题 | 18px | 700 | 1.2 |
| 展示 | 32px | 700 | 1.2 |

声明的字重：仅 400（常规）与 700（粗体）。CR-01 新增或修改的文案和状态使用这四种字号与两种字重。未触及的基线排版保持不变，避免无关的视觉变动。

---

## 颜色（Color）

| 角色 | 色值 | 用途 |
|------|-------|-------|
| 主色（60%） | `#FFFFFF` | 页面背景、输入面板、结果面板、结果正文 |
| 辅色（30%） | `#F8FAFC` | 输入框底、画布和空状态底、工具栏控件、摘要与图例表面 |
| 强调色（10%） | `#004ACC` | 仅用于 Compare 主操作按钮填充 |
| 破坏性色 | `#DC2626` | 错误图标和边框强调；Phase 1 无破坏性操作 |

强调色保留范围：仅 Compare 主操作按钮。蓝色焦点轮廓 `#3B82F6` 是固定无障碍令牌，仅用于键盘焦点环，不作为装饰性强调色。绝不要将强调色用于差异状态编码或错误文本。

差异语义调色板沿用 `apps/www/src/features/diff/palette.ts`，不计入 60/30/10 强调色预算：

| 差异状态 | 颜色 | 非颜色线索 |
|------------|-------|---------------|
| 新增 | `#22C55E` | `+` 符号与 `Added` 标签 |
| 删除 | `#EF4444` | `-` 符号、虚线边框与 `Removed` 标签 |
| 修改 | `#EAB308` | `~` 符号与 `Changed` 标签 |
| 类型变更 | `#F97316` | `Δ` 符号与 `Type changed` 标签 |

现有语义底色保持不变：单侧错误使用 `#FFF5F5` 背景、`#FECACA` 边框与 `#991B1B` 文本；旧结果提示使用 `#FFFBEB` 背景、`#FDE68A` 边框与 `#92400E` 文本；状态徽标空闲 `#EEF2F7`/`#374151`、运行中 `#E0F2FE`/`#075985`、成功 `#DCFCE7`/`#166534`、错误 `#FEE2E2`/`#991B1B`。

---

## 文案契约（Copywriting Contract）

| 元素 | 文案 |
|---------|------|
| 主操作按钮 | `Compare`；运行中：`Comparing...` |
| 空状态标题 | 首次比较解析/文件失败：`No comparison result`。初始空闲：`Compare two JSON documents`。Only changes 为 On 且零差异：`No differences found`。 |
| 空状态正文 | 首次比较解析/文件失败时完全省略正文。初始空闲：`Paste JSON into both fields or choose local .json files, then select Compare.` 零差异：`Before and After JSON are semantically equal. Turn off "Only changes" to inspect the full content.` |
| 错误状态 | 单侧：`<Before\|After> input error` 标题、原始解析器或文件错误消息，以及恢复提示 `Fix this input and select Compare again.`；文件消息可保留现有可操作句子，不必重复提示。全局：`Comparison error` 标题、运行时消息，以及 `Check the inputs and select Compare again.` 节点超限：保留现有 `Diff result exceeds the node limit` 标题、节点数消息与升级引导。不提供重试或中断控制。 |
| 旧结果提示 | `Last valid result (current input is invalid)` — 精确文案，单实例，直接位于结果标题下方、结果工具栏上方。 |
| 状态徽标 | `Idle`、`Comparing`、`Ready`、`No differences`、`Invalid JSON`、`Failed` 或 `Node limit exceeded`，按下方状态矩阵选择。 |
| 状态文本 | 运行阶段：`Parsing Before JSON...`、`Parsing After JSON...`、`Calculating differences...`。现有完成与错误状态文案保持不变。 |
| 文件输入错误 | `Only .json files are supported. Choose a local JSON file.` 与 `The selected file could not be read. Please choose the file again.` |
| 破坏性确认 | 无 — Phase 1 无破坏性操作。 |

解析器错误详情默认值：在单侧标题下方显示来自 `parseStrictJson` 的原始解析器消息（例如 `Unexpected end of JSON input`）。不要添加额外前缀，也不要改写解析器文本。

---

## 交互契约（Interaction Contract）

### 编辑与文件选择

- 输入或粘贴只更新该侧文本。不会解析、校验、比较、替换模型或改变状态徽标。
- 现有单侧错误、全局错误和旧结果提示在编辑期间保持可见，直到 Compare 启动。
- 选择合法 `.json` 文件只加载文本和文件名；不会自动比较，也不会在 Compare 启动前清除现有单侧错误或旧结果提示。
- 选择非 `.json` 文件会清空该侧文本和文件名，记录该侧文件错误，并进入错误状态。若存在有效模型，则保留模型和摘要并显示旧结果提示；否则显示空状态。
- 单侧错误彼此独立，可同时存在。Before 解析错误和 After 文件错误会同时显示在各自输入框下方。

### Compare 启动

- 立即清除所有先前的单侧错误、全局错误和旧结果提示。
- 若存在先前模型、摘要和图，则保持可见。将徽标设为 `Comparing`，状态文本设为当前阶段标签。
- 运行期间禁用两个文本域、两个文件选择器和 Compare 按钮。
- 运行期间保持 Canvas/Tree、Only changes 以及画布平移或缩放可交互。用户最新的选择会带入新结果。
- 在 Compare 启动时将结果视图重置为 Canvas、将 Only changes 设为 On，并将画布居中适配一次。即使随后比较失败并继续显示旧图，也应用此重置。
- 运行期间不要添加上次结果标签、覆盖层、变暗层或遮罩；由 `Comparing` 徽标和阶段文本表达状态。
- 新结果到达时，不要再次重置视图、过滤或视口。

### 结果状态矩阵

| 状态 | 徽标 | 结果区域 | 输入与控制项 |
|-------|-------|-------------|---------------------|
| 空闲，无模型 | `Idle` | 空状态 `Compare two JSON documents` 与空闲引导 | 启用 |
| 运行中，无先前模型 | `Comparing` | 现有加载行，包含 `Loader` 和阶段文本 | 输入、文件选择器和 Compare 禁用 |
| 运行中，有先前模型 | `Comparing` | 先前图与摘要保持不变；无旧结果提示、覆盖层或变暗 | 输入和 Compare 禁用；视图、过滤与视口可交互 |
| 成功，总数 0 | `No differences` | 零差异摘要、图例，Only changes 为 On 时显示 `No differences found`；Off 时显示完整内容 | 启用 |
| 成功，总数 > 0 | `Ready` | 新模型、摘要、图例，以及选中的 Canvas 或 Tree 视图 | 启用 |
| 解析/文件错误，有先前模型 | `Invalid JSON` | 保留先前图和摘要，并显示精确旧结果提示；无新图或部分图；错误显示在受影响输入框下方 | 启用 |
| 解析/文件错误，无先前模型 | `Invalid JSON` | 仅显示 `No comparison result` 标题；无旧结果提示；错误显示在受影响输入框下方 | 启用 |
| 全局差异或 Worker 错误，有先前模型 | `Failed` | 保留先前图和摘要，并显示 `Comparison error` 提示；无旧结果提示 | 启用 |
| 全局差异或 Worker 错误，无先前模型 | `Failed` | `Comparison error` 提示，加上现有空状态与恢复引导 | 启用 |
| 解析超时或差异超时 | `Failed` | 沿用现有超时提示与失败行为；无旧结果提示；无重试或中断控制 | 完成后启用 |
| 节点数超限 | `Node limit exceeded` | 现有 `DiffLimitExceeded` UI；无图或树，也无旧结果提示 | 启用 |

### 恢复与持久化

- 出错后，修复输入并选择 Compare，会在 Compare 启动时清除现有错误和旧结果提示，然后在成功时原子替换结果，包括零差异。
- 失败绝不暴露部分比较输出。
- 所有 Diff 状态都保留在组件内存中。不要将输入、结果、视图选择或 Only changes 状态写入 local storage 或 session storage。刷新后回到空闲、Canvas 和 Only changes On。

### 无障碍

- 每个受影响输入保留自己的错误元素，带 `role="alert"`，并使用 `before-error` 或 `after-error` 等 id。
- 对应文本域在该侧有错误时设置 `aria-invalid="true"`，并将 `aria-describedby` 指向该侧错误 id。不要把两侧错误合并为单一全局播报。
- 旧结果提示使用 `role="status"`。状态文本保留 `aria-live="polite"`。状态徽标和差异状态始终同时包含文本与颜色；差异状态还包含符号。
- 保留原生按钮、文本域和文件输入语义、可见的 focus-visible 轮廓，以及 `Before JSON input`、`After JSON input`、`Choose Before JSON file`、`Choose After JSON file` 等无障碍标签。
- 错误和失败时不要自动聚焦或捕获焦点。不引入重试或中断操作。

### 响应式

- 现有断点保持不变：低于 820px 时输入堆叠；低于 768px 时页面内边距和摘要网格收紧；低于 480px 时树缩进减少。
- 360px 宽度下不得出现页面水平溢出：结果标题和徽标换行，错误和提示文本换行，长文件名以省略号截断并带 title 工具提示，文本域高度至少 160px，画布高度保持 440px，树和摘要保持可滚动或堆叠。
- 错误、状态和差异状态必须始终完全可读，绝不能仅依赖颜色（`S-01`）。

---

## UI Considerations

> UI 状态考量：以下内容由 UI 探针生成并由用户确认。

适用状态考量已解析：21/21 个探针项为 explicit，0 个 backstop，0 个 unresolved。

| 类别 | 元素 | 状态 | 解析 / 原因 |
|----------|------------|--------|---------------------|
| empty | form, media, list-collection | ✅ covered | 空的 Before/After 文本域显示 `Paste Before JSON here...` 和 `Paste After JSON here...`；无模型解析/文件失败仅渲染 `No comparison result`；空闲渲染 `Compare two JSON documents`；Only changes 为 On 的零差异渲染 `No differences found`，且无树行或图项。 |
| loading | form, interactive-control, media, list-collection | ✅ covered | 比较期间文本域、文件选择器和 Compare 被禁用；Compare 显示 `Comparing...`，状态文本显示当前阶段；有先前模型时旧图保持可见且不变暗、无额外标签，徽标显示 `Comparing`；无模型时由 Loader 行表示加载，且不显示旧列表。 |
| error | form, interactive-control, media, list-collection | ✅ covered | 每个无效侧独立渲染带标题和原始错误消息的 `role="alert"`；全局失败显示 `Comparison error`；节点超限使用现有 `DiffLimitExceeded`；超时沿用现有提示；均不显示旧结果提示，也不显示部分摘要、树行或图项；Compare 重新启用以便重试。 |
| populated | media, list-collection | ✅ covered | 有效结果显示摘要、图例，以及默认 Canvas 或选中的 Tree 视图；当前输入无效时先前有效结果保持不变。 |
| partial | form, list-collection | ✅ covered | 单侧无效时只显示该侧错误；两侧均无效时同时显示两侧错误；另一侧保持无错误；先前有效摘要、树和图保持不变，不渲染部分或新解析项。 |
| overflow | list-collection, static-content | ✅ covered | 360px 下错误、提示和徽标换行且不裁切；文件名省略；结果摘要和树行滚动或换行且不产生水平裁切；页面无水平溢出。 |
| zero-one-many | list-collection | ✅ covered | Only changes 为 On 时零差异显示 `No differences found`；一个和多个差异保留计数、图例及过滤后的树或画布行为不变。 |
| long-text | form, interactive-control, static-content | ✅ covered | 解析器消息和提示使用 `word-break: break-word` 或 `overflow-wrap: anywhere`；文件名以省略号截断并带 title 工具提示；JSON 文本域垂直滚动；Compare 主按钮保持固定尺寸，相邻状态文案不会裁切控件。 |

---

## 注册表安全（Registry Safety）

| 注册表 | 使用的区块 | 安全门禁 |
|----------|-------------|-------------|
| 无 — 通过 pnpm 安装的 Mantine 8.3.14；无 shadcn 注册表区块 | 无 | 不适用 |
| shadcn official | 无 | 不适用 — 未初始化 shadcn |

未声明任何第三方注册表区块，因此无需执行 `npx shadcn view` 审查。

---

## 检查器签署（Checker Sign-Off）

- [x] 维度 1 文案（Copywriting）: PASS
- [x] 维度 2 视觉（Visuals）: PASS
- [x] 维度 3 颜色（Color）: PASS
- [x] 维度 4 字体排版（Typography）: PASS
- [x] 维度 5 间距（Spacing）: PASS
- [x] 维度 6 注册表安全（Registry Safety）: PASS
- [x] 维度 7 清单溯源（Inventory Provenance）: PASS

**批准（Approval）：** approved — 2026-12-27
