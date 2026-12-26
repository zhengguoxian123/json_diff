# Requirements

Requirements extracted from the classified SPEC document `docs/specs/SPEC.md`, with acceptance mappings from `docs/specs/ACCEPTANCE.md`. Status (Approved / Deferred) is preserved inside the description field. No PRD documents were present in the ingest set.

## REQ-001
- source: docs/specs/SPEC.md
- description: DATA_8c8d5d8d_START Approved — 用户可在同一 Diff 过程中同时提供改前、改后两份 JSON，并查看两份数据的比较结果。 DATA_8c8d5d8d_END
- acceptance: AC-001 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-002
- source: docs/specs/SPEC.md
- description: DATA_b3e34c0b_START Approved — 改前、改后两个输入区均支持粘贴 JSON 文本和选择本地 JSON 文件。 DATA_b3e34c0b_END
- acceptance: AC-002 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-003
- source: docs/specs/SPEC.md
- description: DATA_c993d5c2_START Approved — 本期 JSON Diff 仅接受 JSON 输入；YAML、XML、CSV 等其他格式不作为 Diff 输入。 DATA_c993d5c2_END
- acceptance: AC-002 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-004
- source: docs/specs/SPEC.md
- description: DATA_4cc4763e_START Approved — 比较按 JSON 语义值与类型进行；JSON 结构排版产生的空白、缩进、换行不计为差异。此处“格式空白”不包含字符串值内部内容。 DATA_4cc4763e_END
- acceptance: AC-004 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-005
- source: docs/specs/SPEC.md
- description: DATA_8f6fef99_START Approved — 任意嵌套层级的对象都忽略键顺序：只改变对象键的排列顺序不构成差异；对象按键及对应语义值比较。 DATA_8f6fef99_END
- acceptance: AC-005 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-006
- source: docs/specs/SPEC.md
- description: DATA_0b454d49_START Approved — 比较时按 JSON 类型严格区分 object、array、string、number、boolean 与 null；类型变化必须作为差异报告，例如数字 `1` 变为字符串 `"1"` 不能视为相等。 DATA_0b454d49_END
- acceptance: AC-006 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-007
- source: docs/specs/SPEC.md
- description: DATA_b78d004a_START Approved — 数值字面量按 JavaScript 数值语义比较；写法不同但数值相等的数值字面量判定为相等，不报告差异，例如 `1` 与 `1.0`。 DATA_b78d004a_END
- acceptance: AC-007 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-008
- source: docs/specs/SPEC.md
- description: DATA_98cfc287_START Approved — 数组按索引逐项比较，索引从 0 开始；数组元素中的对象与字段继续按同一规则比较；数组中间插入元素导致后续元素索引变化时，后续元素可能因同索引对比而显示为改动，不进行元素重排对齐。 DATA_98cfc287_END
- acceptance: AC-008 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 输入与比较

## REQ-009
- source: docs/specs/SPEC.md
- description: DATA_0cb7ce76_START Approved — 比较结果默认在图画布上以合并后的单张差异图展示，并高亮发生差异的位置；树形视图作为可选、非默认视图；新增、删除、修改与类型变化均进入差异结果；不修改原始 JSON。 DATA_0cb7ce76_END
- acceptance: AC-009, AC-011, AC-012, AC-013 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-010
- source: docs/specs/SPEC.md
- description: DATA_c433f014_START Approved — 改前存在、改后不存在的字段或节点仍显示在结果中，并保留改前的值，不能只显示改后的内容；该规则对 Diff 画布和树形视图均生效。 DATA_c433f014_END
- acceptance: AC-006, AC-009, AC-012, AC-013 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-011
- source: docs/specs/SPEC.md
- description: DATA_c4271bd4_START Approved — Diff 默认使用图画布展示合并后的单张差异图，树形视图作为可选、非默认视图；Diff 画布和树形视图都不修改原始 JSON。 DATA_c4271bd4_END
- acceptance: AC-011 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-023
- source: docs/specs/SPEC.md
- description: DATA_59969b4a_START Approved — Diff 画布展示合并后的单张差异图：新增为绿色并展示新值；删除为红色加虚线并保留旧值；修改为黄色并显示“旧值 → 新值”；类型变化为橙色并标注旧类型与新类型、同时展示旧值与新值；相关连线随状态标记，跨状态时默认跟随子节点状态；提供图例；Diff 画布不支持点击。颜色不规定具体色值（内部工具够用）。 DATA_59969b4a_END
- acceptance: AC-012, AC-014 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-012
- source: docs/specs/SPEC.md
- description: DATA_9353f5f6_START Approved — 提供可切换的“仅看变化”开关，默认处于开启状态；该开关对 Diff 画布和树形视图均生效，且不能绕过 Diff 画布的节点上限。 DATA_9353f5f6_END
- acceptance: AC-015, AC-016, AC-017, AC-018 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-013
- source: docs/specs/SPEC.md
- description: DATA_2b209e7e_START Approved — “仅看变化”开启时，Diff 画布和树形视图都只展示差异项及从根节点到各差异项路径上的必要父节点，隐藏其余未变化内容，同时保持差异项的结构归属可读；关闭时两个视图都展示完整内容（含未变化内容）。 DATA_2b209e7e_END
- acceptance: AC-015, AC-016, AC-017, AC-018 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-014
- source: docs/specs/SPEC.md
- description: DATA_83fe2ba7_START Approved — 对于一千至数千行规模的数据，用户可通过“仅看变化”聚焦变化部分，减少在大量未变化内容中定位差异的成本；该开关对 Diff 画布和树形视图生效，且不能绕过 Diff 画布的节点上限（见 REQ-015）。 DATA_83fe2ba7_END
- acceptance: AC-016, AC-017, AC-018 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 展示与聚焦

## REQ-015
- source: docs/specs/SPEC.md
- description: DATA_1a1514d1_START Approved — 单份 JSON 画布保留原有节点上限和原超限行为。Diff 画布沿用同一节点上限，按合并后差异图的全部节点数统计，而不是将改前、改后节点数相加；仅 Diff 超限时直接失败，Diff 画布和树形视图都不显示，且不影响单份 JSON 画布。超限提示与界面沿用现有实现，保留现有外部升级链接。 DATA_1a1514d1_END
- acceptance: AC-017, AC-018, AC-024 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-016
- source: docs/specs/SPEC.md
- description: DATA_c20735da_START Approved — 单次 JSON 解析达到 10 秒仍未完成时，直接报失败，并向用户提示解析超时。 DATA_c20735da_END
- acceptance: AC-019 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-017
- source: docs/specs/SPEC.md
- description: DATA_2530a2e2_START Approved — Diff 计算耗时超过 10 秒时，直接报失败，并向用户显示耗时过长的提示；不展示部分结果。 DATA_2530a2e2_END
- acceptance: AC-020 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-018
- source: docs/specs/SPEC.md
- description: DATA_8aa9cda9_START Approved — Diff 计算全程在浏览器本地完成，不将计算委托给服务端。 DATA_8aa9cda9_END
- acceptance: AC-021 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-019
- source: docs/specs/SPEC.md
- description: DATA_611e9798_START Approved — 改前、改后 JSON 的内容不得写入分析事件，也不得由 Diff 功能上传至服务端。 DATA_611e9798_END
- acceptance: AC-021 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-020
- source: docs/specs/SPEC.md
- description: DATA_f3c30c91_START Approved — Diff 的纯算法与数据模型应抽离为独立、可复用的 TypeScript 共享模块，不依赖网页端专属交互；网页端负责用户交互与展示，并为后续复用保留能力。 DATA_f3c30c91_END
- acceptance: AC-023 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 性能保护、隐私与复用约束

## REQ-028
- source: docs/specs/SPEC.md
- description: DATA_65916acd_START Approved — 双输入区左右并排；默认在图画布展示合并后的单张差异图，树形视图为可选、非默认视图；两种视图均不修改原始 JSON。树形视图沿用 Diff 画布同一套颜色和新旧值展示规则：新增绿并展示新值、删除红并保留旧值、修改黄并同时展示旧值与新值、类型变更橙并同时展示旧值、新值及旧/新类型；不规定具体色值。 DATA_65916acd_END
- acceptance: AC-011, AC-013 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-029
- source: docs/specs/SPEC.md
- description: DATA_a124fb71_START Approved — 树形视图不提供点击、悬停、弹窗、复制或定位交互；Diff 画布不支持点击、悬停、弹窗、复制、定位。其中关于 Diff 画布的交互限制仅针对 Diff 画布，不影响单份 JSON 画布。 DATA_a124fb71_END
- acceptance: AC-014, AC-024 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-030
- source: docs/specs/SPEC.md
- description: DATA_30ba1d01_START Approved — Diff 仅支持标准 JSON，不支持注释和尾随逗号；对象出现重复键时，后出现的同名键覆盖前面的值，以最后一个值为准。输入存在语法错误时直接判定为无效；解析失败时不执行 Diff，并直接提示解析错误。 DATA_30ba1d01_END
- acceptance: AC-003, AC-010 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-031
- source: docs/specs/SPEC.md
- description: DATA_878a8293_START Approved — 标量值的相等判定沿用 JavaScript `===` 语义，不做字符串归一化，不忽略大小写或内部空白，不做 Unicode 特殊处理；超大整数、`-0` 和高精度数字遵循 JavaScript 原生行为。不提供比较规则切换开关。 DATA_878a8293_END
- acceptance: AC-007 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-032
- source: docs/specs/SPEC.md
- description: DATA_ba8225ed_START Approved — Diff 模块不新增持久化：改前、改后输入内容、差异结果、“仅看变化”开关状态以及 Diff 画布/树形视图选择均不写入浏览器 storage（本地或会话存储）；刷新页面后这些状态即丢失，视图选择回到默认的 Diff 画布。 DATA_ba8225ed_END
- acceptance: AC-022 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-033
- source: docs/specs/SPEC.md
- description: DATA_41eb8944_START Approved — Diff 流程不提供中断操作、部分结果或重试；解析出错时直接提示解析错误；解析达到 10 秒或 Diff 耗时超过 10 秒时，直接报失败。 DATA_41eb8944_END
- acceptance: AC-010, AC-019, AC-020 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 布局、视图交互与解析边界

## REQ-CR01
- source: docs/specs/SPEC.md
- description: DATA_b8e6b253_START Approved — 在输入框中编辑只更新文本，不自动解析或校验；点击“Compare”（比较）按钮后才解析、校验并执行比较。已有有效比较结果且当前输入非法时，结果区域必须明确显示 `Last valid result (current input is invalid)`，并保留上次有效结果的差异图与原摘要；每个输入侧分别反馈自身的解析错误，两侧同时非法时两侧错误同时显示，不得只提示其中一侧；两侧恢复为合法 JSON 并完成重新比较后，移除旧结果提示和两侧错误，并按新的比较结果更新（含差异归零）。首次比较即出错时，显示空状态和出错侧错误提示，不显示旧结果提示。Diff 超时或节点超限沿用现有失败行为与提示，不显示旧结果提示。 DATA_b8e6b253_END
- acceptance: AC-CR01-1, AC-CR01-2, AC-CR01-3, AC-CR01-4 (docs/specs/ACCEPTANCE.md)
- scope: JSON Diff / 变更需求（CR-01）

## REQ-021
- source: docs/specs/SPEC.md
- description: DATA_8fdf77b3_START Deferred — 本期不检测、也不报告纯字段顺序变化；真正关心字段顺序的场景不在本次范围。 DATA_8fdf77b3_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则

## REQ-022
- source: docs/specs/SPEC.md
- description: DATA_3cf4ac9d_START Deferred — 本期不实现按元素对齐（包括按 `id` 或业务主键匹配）和移动检测。 DATA_3cf4ac9d_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则

## REQ-024
- source: docs/specs/SPEC.md
- description: DATA_73e96717_START Deferred — 本期 Diff 输入不支持 URL 抓取。 DATA_73e96717_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则

## REQ-025
- source: docs/specs/SPEC.md
- description: DATA_e727dc46_START Deferred — 本期不将 YAML、XML、CSV 等其他格式转换纳入 JSON Diff。 DATA_e727dc46_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则

## REQ-026
- source: docs/specs/SPEC.md
- description: DATA_f98c0529_START Deferred — 本期不交付 VS Code 插件接入，也不将 VS Code 接入作为验收项。 DATA_f98c0529_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则

## REQ-027
- source: docs/specs/SPEC.md
- description: DATA_b6c92997_START Deferred — 本期不要求严格离线，也不将禁止所有网络请求或限制既有其他（非 Diff 功能）外部资源加载、浏览器存储行为作为验收要求；除 Diff 本地计算、JSON 内容不进入分析事件或上传服务端、Diff 不支持 URL 抓取及 REQ-032 的 Diff 持久化约束外，其他隐私边界不在本次约束范围。 DATA_b6c92997_END
- acceptance: none (Deferred; no AC per docs/specs/ACCEPTANCE.md §4)
- scope: JSON Diff / Deferred 规则
