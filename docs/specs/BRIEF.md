# JSON Crack 网页版 JSON Diff 开发简报

## 来源

- 需求笔记链接：<https://my.feishu.cn/wiki/TMvww5IMRiiP63kd3QFc6lvhnfh>
- 文档标题：`ch04-02 JSON 对比功能需求（草稿）`（`docs/specs/sources/requirement-note.md:1`）
- 本地原文快照：[`docs/specs/sources/requirement-note.md`](sources/requirement-note.md)
- 读取方式：从飞书知识库链接取得原文并原样保存为本地 Markdown 快照；本简报直接读取该本地快照逐项核对。
- 读取时间：2026-12-16 05:41:04（Asia/Shanghai，UTC+8，本次核对读取）；原文快照文件的保存时间为 2026-12-16 05:00:41（Asia/Shanghai，UTC+8）。

## 使用者与场景

- 提出人与主要使用者：数据接口组·小林，以及需要核对 JSON 改动的组内开发与联调人员（`docs/specs/sources/requirement-note.md:3`、`docs/specs/sources/requirement-note.md:13`、`docs/specs/sources/requirement-note.md:41`）。
- 场景一：对比接口改动前后的返回结果（`docs/specs/sources/requirement-note.md:13`）。
- 场景二：对比配置文件改动前后的内容（`docs/specs/sources/requirement-note.md:13`）。
- 当前痛点：两份 JSON 只能来回切换查看，容易漏掉改动；大文件中未变化内容过多，查找差异很费力（`docs/specs/sources/requirement-note.md:13`、`docs/specs/sources/requirement-note.md:23`）。
- 典型使用时机：联调阶段快速定位数据变化，减少来回翻查（`docs/specs/sources/requirement-note.md:41`）。

## 目标

- 在 JSON Crack 网页版中同时放入改前、改后两份 JSON，对两份数据进行比较并高亮差异位置（`docs/specs/sources/requirement-note.md:21`、`docs/specs/sources/requirement-note.md:28`）。
- 支持数组中的差异比较，覆盖商品列表、用户列表等数组场景（`docs/specs/sources/requirement-note.md:22`）。
- 支持展示被删除的字段，不能只显示修改后的结果（`docs/specs/sources/requirement-note.md:24`）。
- 能识别值类型变化，例如数字 `1` 变为字符串 `"1"`（`docs/specs/sources/requirement-note.md:25`）。
- 为一千至数千行规模的数据提供聚焦变化部分的查看能力，降低定位差异的成本（`docs/specs/sources/requirement-note.md:23`、`docs/specs/sources/requirement-note.md:27`）。

## 非目标

- 本期范围仅为网页版 JSON Diff；不把 VS Code 插件接入作为本期交付或验收项，原文仅将其描述为后续可能需求并明确“这次先做网页版”（`docs/specs/sources/requirement-note.md:28`）。

## 已核实约束

- 原文约束——隐私：数据可能包含内部配置，“最好不要上传到别的地方”（`docs/specs/sources/requirement-note.md:26`）。
- 原文约束——数据规模：文件可能较大，需求方给出的量级是“几千行”（`docs/specs/sources/requirement-note.md:27`）。
- 原文约束——先做网页版：VS Code 插件复用是以后的事情，本期只做网页版（`docs/specs/sources/requirement-note.md:28`）。
- 仓库事实——网页端输入入口：编辑器文本由 Monaco 绑定到 `useFile.contents`，输入变化通过 `setContents` 写回（`apps/www/src/features/editor/TextEditor.tsx:25`、`apps/www/src/features/editor/TextEditor.tsx:86`、`apps/www/src/features/editor/TextEditor.tsx:90`）；此外还有初始化会话、文件拖拽、导入弹窗和嵌入组件等入口（`apps/www/src/pages/editor.tsx:74`、`apps/www/src/features/editor/FullscreenDropzone.tsx:22`、`apps/www/src/features/modals/ImportModal/index.tsx:28`、`apps/www/src/pages/widget.tsx:62`）。
- 仓库事实——格式转换与图输入：`setContents` 调用 `contentToJson`（`apps/www/src/store/useFile.ts:100`、`apps/www/src/store/useFile.ts:110`），目前支持 JSON、YAML、XML、CSV（`apps/www/src/lib/utils/jsonAdapter.ts:9`、`apps/www/src/lib/utils/jsonAdapter.ts:17`、`apps/www/src/lib/utils/jsonAdapter.ts:22`、`apps/www/src/lib/utils/jsonAdapter.ts:35`）；转换结果经 400ms 防抖后通过 `JSON.stringify` 写入 `useJson`（`apps/www/src/store/useFile.ts:67`、`apps/www/src/store/useFile.ts:68`），因此进入图组件的不是用户原始文本。
- 仓库事实——图数据生成：`GraphView` 读取 `useJson` 并传给共享 `JSONCrack`（`apps/www/src/features/editor/views/GraphView/index.tsx:38`、`apps/www/src/features/editor/views/GraphView/index.tsx:81`、`apps/www/src/features/editor/views/GraphView/index.tsx:83`）；`JSONCrack` 调用共享 `parseGraph`（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:182`），后者用 `jsonc-parser` 的 `parseTree` 生成 `nodes`、`edges` 和解析错误（`packages/jsoncrack-react/src/parser.ts:11`、`packages/jsoncrack-react/src/parser.ts:21`、`packages/jsoncrack-react/src/parser.ts:22`、`packages/jsoncrack-react/src/parser.ts:215`）。
- 仓库事实——当前图数据模型没有 Diff 信息：`GraphData` 只包含 `nodes` 和 `edges`（`packages/jsoncrack-react/src/types.ts:28`、`packages/jsoncrack-react/src/types.ts:29`、`packages/jsoncrack-react/src/types.ts:30`），`NodeData` 也没有新增、删除、修改或类型变化等差异标记（`packages/jsoncrack-react/src/types.ts:11`）。
- 仓库事实——图渲染：`JSONCrack` 最终通过 Reaflow 的 `Canvas` 渲染（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:346`），节点和边分别使用 `CustomNode` 与 `CustomEdge`（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:349`、`packages/jsoncrack-react/src/JSONCrackComponent.tsx:350`）。
- 仓库事实——节点上限配置：仓库中有两套值，`apps/www/.env:1` 为 `800`，`apps/www/.env.development:1` 为 `2000`；`apps/www/src/constants/graph.ts:6` 读取 `NEXT_PUBLIC_NODE_LIMIT`，网页端在非有限值时回退为 `1500`（`apps/www/src/features/editor/views/GraphView/index.tsx:68`），共享组件自身默认值也是 `1500`（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:75`）。
- 仓库事实——节点上限执行时机：共享组件在 `parseGraph` 之后才以 `graph.nodes.length > maxRenderableNodes` 判断超限（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:182`、`packages/jsoncrack-react/src/JSONCrackComponent.tsx:192`）；超限时清空节点和边并显示回退界面（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:194`、`apps/www/src/features/editor/views/GraphView/index.tsx:93`、`apps/www/src/features/editor/views/GraphView/NotSupported.tsx:59`）。VS Code 调用未覆盖该属性，因此使用共享默认 `1500`（`apps/vscode/src/App.tsx:47`）。
- 仓库事实——共享代码边界：网页版和 VS Code 扩展都依赖 `jsoncrack-react`（`apps/www/package.json:16`、`apps/vscode/package.json:121`），共享包导出 `JSONCrack`、`parseGraph` 和图数据类型（`packages/jsoncrack-react/src/index.ts:1`、`packages/jsoncrack-react/src/index.ts:2`、`packages/jsoncrack-react/src/index.ts:5`）；网页端编辑器状态与格式转换属于 `apps/www` 私有代码（`apps/www/src/store/useFile.ts:100`、`apps/www/src/lib/utils/jsonAdapter.ts:4`）。
- 仓库事实——隐私相关的现有行为：核心格式转换与图解析在浏览器端执行（`apps/www/src/lib/utils/jsonAdapter.ts:10`、`packages/jsoncrack-react/src/JSONCrackComponent.tsx:182`），但网页端也从 CDN 加载 Monaco（`apps/www/src/features/editor/TextEditor.tsx:8`、`apps/www/src/features/editor/TextEditor.tsx:10`）、记录分析事件（`apps/www/src/store/useFile.ts:81`）、支持按 URL 抓取（`apps/www/src/store/useFile.ts:129`、`apps/www/src/store/useFile.ts:131`），并在内容小于 80,000 字符时写入 `sessionStorage`（`apps/www/src/store/useFile.ts:114`、`apps/www/src/store/useFile.ts:115`）。因此不能仅凭现有实现断言整个过程完全不产生网络请求或本地持久化。
- 仓库事实——现有检查能力：PR 工作流执行 `pnpm turbo run lint` 和 `pnpm turbo run build`（`.github/workflows/pull-request.yml:53`、`.github/workflows/pull-request.yml:56`），仓库未发现自动化测试脚本或测试框架配置，贡献指南要求手动测试（`CONTRIBUTING.md:90`）。

## 成功信号

- 总体验收目标：联调时能一眼看出改了哪里，减少来回翻查两份 JSON（`docs/specs/sources/requirement-note.md:41`）。
- 用户能同时提供改前、改后两份 JSON，并在对比后看到不同位置被高亮（`docs/specs/sources/requirement-note.md:21`）。
- 数组差异、被删除的字段以及 `1` 与 `"1"` 这类类型变化都能被识别并展示（`docs/specs/sources/requirement-note.md:22`、`docs/specs/sources/requirement-note.md:24`、`docs/specs/sources/requirement-note.md:25`）。
- 在大文件中可以聚焦变化部分；原文将其表述为“最好能”，是否为硬性验收项仍需确认（`docs/specs/sources/requirement-note.md:23`）。

## Open 问题

- **字段顺序变化是否算差异？** 原文明确未决定：“后端返回的字段顺序有时会变，这算不算改动，组里意见不太一致”（`docs/specs/sources/requirement-note.md:34`）。建议（待确认）：提供“忽略字段顺序 / 检测字段顺序变化”的明确策略或开关，默认策略由需求方决定，不要静默处理。
- **数组如何对齐？** 原文明确未决定：“列表中间插入一条之后，后面的元素怎么对上，我们也说不好”（`docs/specs/sources/requirement-note.md:35`）。需要确认插入、删除、移动和重复元素的对齐规则，以及数组中的对象是否有可用的稳定主键。建议（待确认）：先采用序列对齐算法（如 LCS/Myers），对象数组再结合稳定键做匹配；具体算法与移动判定由需求方确认。
- **“同时放两份 JSON”和“高亮”在界面上的具体形态是什么？** 原文只要求同时放入两份 JSON 并高亮不同处（`docs/specs/sources/requirement-note.md:21`），同时要求删除字段仍然可见（`docs/specs/sources/requirement-note.md:24`）；尚未明确是双编辑区、合并视图还是图视图叠加，也未明确在文本、图节点或两者上展示差异，以及新增/删除/修改/类型变化/无差异状态的视觉编码。建议（待确认）：保留两个 JSON 输入区，在图视图用不同标记区分新增、删除、修改和类型变化，并在删除项上保留改前内容；具体布局由需求方选择。
- **“只看变化的部分”是否为必做项，交互方式是什么？** 原文使用“最好能”，且只说明未变化内容过多（`docs/specs/sources/requirement-note.md:23`）。需要确认它是独立功能、默认开启的开关还是可选筛选，以及隐藏未变化内容时是否保留必要父级上下文。建议（待确认）：提供可切换的“仅看变化”，默认保留必要的父级路径，避免丢失结构上下文。
- **比较的是原始文本还是解析后的 JSON 语义值？** 原文要求比较 JSON 并关心字段顺序（`docs/specs/sources/requirement-note.md:21`、`docs/specs/sources/requirement-note.md:34`），但未明确空白、缩进、注释、尾随逗号和重复键是否算改动；当前网页端会先把输入解析为对象再 `JSON.stringify`（`apps/www/src/lib/utils/jsonAdapter.ts:10`、`apps/www/src/store/useFile.ts:67`、`apps/www/src/store/useFile.ts:68`），因此格式化与注释信息在图输入中已丢失。建议（待确认）：以 JSON 语义值和类型比较为主，空白与格式变化不计为语义差异；若需求包含文本格式差异，则需单独保留原始输入进行比较。字段顺序按上一条单独决策。
- **值相等的具体规则是什么？** 原文只给出 `1` 变为 `"1"` 这一类型变化示例（`docs/specs/sources/requirement-note.md:25`），未明确 `1` 与 `1.0`、不同数字写法、字符串内部空格或大小写等是否视为变化。建议（待确认）：按 JSON 类型严格比较并报告类型变化；数值等价格式（如 `1` 与 `1.0`）是否忽略需单独确认。
- **隐私要求的边界和强度是什么？** 原文说内部配置“最好不要上传到别的地方”（`docs/specs/sources/requirement-note.md:26`），但没有说明是否禁止所有网络请求，还是仅禁止发送 JSON 内容；现有网页端存在 Monaco CDN 加载、分析事件、URL 抓取和 `sessionStorage` 写入（`apps/www/src/features/editor/TextEditor.tsx:8`、`apps/www/src/store/useFile.ts:81`、`apps/www/src/store/useFile.ts:129`、`apps/www/src/store/useFile.ts:114`）。需要确认这些行为是否在隐私约束范围内，以及“最好”是否升级为强制要求。建议（待确认）：Diff 计算全程在浏览器本地完成，不把 JSON 内容写入分析事件或上传服务端；若要求严格离线，则禁用 URL 抓取、关闭涉及内容的外发行为并评估自托管外部资源。
- **大文件的具体验收规模和节点上限如何处理？** 原文只给出“几千行”的模糊量级（`docs/specs/sources/requirement-note.md:27`），没有明确行数、字节数、节点数或耗时目标；仓库现有节点上限为网页 `.env` 的 `800`、开发 `.env.development` 的 `2000`，并有 `1500` 回退值（`apps/www/.env:1`、`apps/www/.env.development:1`、`apps/www/src/features/editor/views/GraphView/index.tsx:68`），且是在完整解析成图之后才判断超限（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:182`、`packages/jsoncrack-react/src/JSONCrackComponent.tsx:192`）。需要确认目标文件的最大行数/字节数、可接受延迟，以及 Diff 视图是否沿用该上限、超限时是否仍允许文本对比或仅看变化。建议（待确认）：需求方先给出具体规模与耗时预算，再决定 Diff 结果按“差异节点数”还是两侧节点总数执行上限，并为超限场景定义可用的降级路径。
- **两份输入的入口与格式范围是什么？** 原文要求同时放两份 JSON（`docs/specs/sources/requirement-note.md:21`），但未明确是否支持粘贴、文件导入和 URL 抓取，也未说明是否沿用编辑器现有 YAML/XML/CSV 支持（`apps/www/src/lib/utils/jsonAdapter.ts:17`、`apps/www/src/lib/utils/jsonAdapter.ts:22`、`apps/www/src/lib/utils/jsonAdapter.ts:35`）。需要确认本期是否严格限定 JSON 以及两份输入各自的来源方式。建议（待确认）：本期限定 JSON，至少支持粘贴与本地文件；URL 抓取需先通过隐私问题确认。
- **是否为未来 VS Code 复用预留共享实现？** 原文表示以后希望在 VS Code 插件中使用，但本期只做网页版（`docs/specs/sources/requirement-note.md:28`）；仓库中网页版和 VS Code 已共享 `jsoncrack-react`（`apps/www/package.json:16`、`apps/vscode/package.json:121`）。需要确认 Diff 算法应只放在网页端，还是放在共享包供未来复用，以及共享接口是否应保持与网页端编辑器解耦。建议（待确认）：把纯 Diff 算法放在共享包或独立的纯 TypeScript 模块中，网页端交互和 UI 留在 `apps/www`，为后续 VS Code 接入保留可能而不扩大本期交付范围。

## 需求变更记录

### CR-01 非法输入时的旧结果提示与逐侧错误反馈（2026-12-26）

- **变更原因**：浏览器验证现有 JSON Diff 行为时发现：
  1. 已有有效比较结果后输入非法 JSON，页面虽然保留了上一次有效结果，但没有明确说明这是旧结果；
  2. 两侧同时输入非法 JSON 时，只提示 Before 出错，没有分别反馈两侧错误；
  3. 两侧恢复合法后可以正常重新比较；
  4. 首次输入错误时，页面显示空状态。
- **新增目标**：已有有效比较结果且当前输入非法时，在结果区域明确显示 `Last valid result (current input is invalid)`；每个输入侧分别反馈自己的错误；两侧恢复合法并完成重新比较后，移除旧结果提示。
- **触发方式**：在输入框中编辑只更新文本，不自动解析或校验；点击“Compare”（比较）按钮后才解析、校验并执行比较。
- **范围约束**：仅补充上述非法输入反馈行为；不改变比较算法、计数、筛选、节点上限及隐私要求。
- **对应规范与验收**：`docs/specs/SPEC.md` 的 `REQ-CR01`；`docs/specs/ACCEPTANCE.md` 的 `AC-CR01-1` 至 `AC-CR01-4`；变更范围与验证方案见 `docs/specs/PLAN.md` 第 8 节，任务对应关系见 `docs/specs/TASKS.md` 第 5 节。
