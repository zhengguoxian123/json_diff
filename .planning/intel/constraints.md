# Constraints

Constraints extracted from the classified SPEC documents `docs/specs/SPEC.md` and `docs/specs/ACCEPTANCE.md`.

## Strict JSON input boundary
- source: docs/specs/SPEC.md
- type: schema
- content: DATA_76227789_START REQ-003: 本期 JSON Diff 仅接受 JSON 输入；YAML、XML、CSV 等其他格式不作为 Diff 输入。 REQ-030: Diff 仅支持标准 JSON，不支持注释和尾随逗号；重复键以后出现的同名键覆盖前面的值为准；输入存在语法错误时直接判定为无效，解析失败时不执行 Diff 并提示解析错误。 §3 Deferred: REQ-024 本期不支持 URL 抓取；REQ-025 本期不将 YAML、XML、CSV 等其他格式转换纳入 JSON Diff。 DATA_76227789_END

## JSON comparison semantics
- source: docs/specs/SPEC.md
- type: schema
- content: DATA_7bfa0e35_START REQ-004: 按 JSON 语义值与类型比较，结构排版空白/缩进/换行不计差异，字符串值内部空白保留。 REQ-005: 任意嵌套层级忽略对象键顺序，按键及对应语义值比较。 REQ-006: 严格区分 object、array、string、number、boolean、null，类型变化必须报告。 REQ-007: 数值字面量按 JavaScript 数值语义比较，`1` 与 `1.0` 视为相等。 REQ-008: 数组按索引从 0 逐项比较，不做元素对齐或移动检测。 REQ-031: 标量沿用 JavaScript `===`，不做字符串归一化、不忽略大小写或内部空白、不做 Unicode 特殊处理，不提供比较规则切换开关。 DATA_7bfa0e35_END

## Diff visual and interaction contract
- source: docs/specs/SPEC.md
- type: protocol
- content: DATA_a86145aa_START REQ-009/REQ-011: 默认在图画布展示合并后的单张差异图并高亮差异，树形视图为可选、非默认视图，新增/删除/修改/类型变化均进入结果，不修改原始 JSON。 REQ-010: 改前存在、改后不存在的字段或节点仍显示并保留改前值，对 Diff 画布和树形视图均生效。 REQ-023: 新增绿展示新值、删除红加虚线保留旧值、修改黄显示“旧值 → 新值”、类型变化橙标旧/新类型并展示旧值与新值、连线随状态标记且跨状态默认跟随子节点、提供图例、Diff 画布不支持点击，不规定具体色值。 REQ-028: 双输入区左右并排；树形视图沿用同一套颜色与新旧值规则。 REQ-029: 树形视图与 Diff 画布不提供点击、悬停、弹窗、复制或定位交互，且不影响单份 JSON 画布。 DATA_a86145aa_END

## “仅看变化” filter behavior
- source: docs/specs/SPEC.md
- type: protocol
- content: DATA_20f46550_START REQ-012: 提供可切换的“仅看变化”开关，默认开启，对 Diff 画布和树形视图均生效，且不能绕过 Diff 画布节点上限。 REQ-013: 开启时只展示差异项及从根到差异项路径上的必要父节点并隐藏其余未变化内容；关闭时展示完整内容（含未变化内容）。 REQ-014: 面向一千至数千行规模数据聚焦变化部分，对两个视图生效且不能绕过节点上限（见 REQ-015）。 DATA_20f46550_END

## Node limit and 10s timeout constraints
- source: docs/specs/SPEC.md
- type: nfr
- content: DATA_1f877756_START REQ-015: 单份 JSON 画布保留原有节点上限和原超限行为；Diff 画布沿用同一节点上限，按合并后差异图全部节点数统计而非改前改后相加；仅 Diff 超限时直接失败，Diff 画布和树形视图都不显示、不影响单份 JSON 画布；超限提示与界面沿用现有实现并保留现有外部升级链接。 REQ-016: 单次 JSON 解析达到 10 秒未完成直接报失败并提示解析超时。 REQ-017: Diff 计算超过 10 秒直接报失败，提示耗时过长，不展示部分结果。 REQ-033: 不提供中断操作、部分结果或重试；解析错误直接提示；解析或 Diff 超时直接报失败。 DATA_1f877756_END

## Privacy and local computation
- source: docs/specs/SPEC.md
- type: nfr
- content: DATA_ec04e040_START REQ-018: Diff 计算全程在浏览器本地完成，不将计算委托给服务端。 REQ-019: 改前、改后 JSON 内容不得写入分析事件，也不得由 Diff 功能上传至服务端。 REQ-027（Deferred）: 本期不要求严格离线，不将禁止所有网络请求或限制既有非 Diff 外部资源加载/浏览器存储行为作为验收要求；其他隐私边界不在本次约束范围。 DATA_ec04e040_END

## Zero persistence for Diff state
- source: docs/specs/SPEC.md
- type: nfr
- content: DATA_c29d5f26_START REQ-032: Diff 模块不新增持久化；改前/改后输入内容、差异结果、“仅看变化”开关状态以及 Diff 画布/树形视图选择均不写入浏览器 storage（本地或会话存储）；刷新页面后这些状态丢失，视图选择回到默认 Diff 画布。 DATA_c29d5f26_END

## Shared TypeScript module boundary
- source: docs/specs/SPEC.md
- type: api-contract
- content: DATA_b208ed2e_START REQ-020: Diff 纯算法与数据模型抽离为独立、可复用的 TypeScript 共享模块，不依赖网页端专属交互；网页端负责用户交互与展示并为后续复用保留能力。 §3 Deferred REQ-026: 本期不交付 VS Code 插件接入，也不作为验收项。 DATA_b208ed2e_END

## CR-01 invalid-input and last-valid-result contract
- source: docs/specs/SPEC.md
- type: protocol
- content: DATA_fcea076b_START REQ-CR01: 输入框编辑只更新文本，不自动解析或校验；点击“Compare”（比较）按钮后才解析、校验并执行比较。已有有效结果且当前输入非法时，结果区显示 `Last valid result (current input is invalid)` 并保留上次有效结果的差异图与原摘要；每侧分别反馈自身解析错误，两侧同时非法时两侧错误同时显示；两侧恢复合法并重新比较后移除旧结果提示与两侧错误并按新结果更新（含差异归零）；首次比较即出错显示空状态和出错侧错误提示，不显示旧结果提示；Diff 超时或节点超限沿用现有失败行为与提示，不显示旧结果提示。本规则补充 REQ-030、REQ-033 与既有 AC-010，不改变比较算法、差异计数、可见性筛选、节点上限、隐私与持久化要求。 DATA_fcea076b_END

## Acceptance node-count accounting and fixtures
- source: docs/specs/ACCEPTANCE.md
- type: schema
- content: DATA_7971c71c_START §1.1: `pnpm dev:www` 使用 `apps/www/.env.development` 的 `NEXT_PUBLIC_NODE_LIMIT=2000` 核算（对应 REQ-015）。节点数按合并差异图中实际渲染的逻辑节点统计：根数组计 1，每个数组索引计 1，同一索引 changed 只计 1，removed 节点保留并计数，added 节点也计数；不得把改前、改后节点数相加，也不得以文本行数当节点数。`node-limit-under-before.json`=1999 节点（2000 行），与 under-after 合并仍为 1999 节点；`node-limit-over-before.json`=2001 节点，与 over-after 合并为 2001 节点，超过 2000。JSON 路径统一使用斜杠形式（根路径 `/`）；桌面布局检查使用 `1280×800` 视口；10 秒超时须使用 Plan 指定的可复现验证装置（例如可控时钟）推进到阈值，不以偶发机器快慢为判定标准。 DATA_7971c71c_END

## Supplementary acceptance checks (S-01 / S-02)
- source: docs/specs/ACCEPTANCE.md
- type: nfr
- content: DATA_4e78f9d9_START §5 S-01: 在 `360px` 宽视口下，两侧输入区、错误提示和结果均可操作与查看且不被裁切或遮挡到无法使用；每种状态除颜色外还有文字或符号说明，不依赖颜色单独辨识；本项为补充检查，不新增 REQ，也不计入 Approved 覆盖；键盘操作未在 SPEC 批准，不列为必做验收组。 S-02: 已确认沿用现有超限界面及其外部升级链接，以最小改动为准；不作为新增硬性通过/失败条件，验收时按现有超限界面行为检查。 DATA_4e78f9d9_END

