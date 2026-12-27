# JSON Crack 网页版 JSON Diff 验收标准

## 1. 文档说明

- 依据：`docs/specs/SPEC.md`。
- 本轮验收范围为原 27 条 Approved 规则（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033）及 CR-01 新增的 1 条 Approved 规则 `REQ-CR01`（共 28 条）；对应原 24 条 AC（AC-001~AC-024）及 CR-01 新增的 4 条验收案例（AC-CR01-1~AC-CR01-4）。
- 固定素材位于 `docs/specs/fixtures/`，素材索引见 `docs/specs/fixtures/INDEX.md`。
- 本文件只规定用户可观察或可检查的行为，不规定 Diff 入口位置、组件选型、具体文件结构或其他 Plan 实现安排。
- JSON 路径统一使用斜杠形式，根路径写作 `/`，例如 `/user/age`、`/active`、`/role`、`/0`；不使用点号写法。
- 第 2 节全部是直接验证 Approved REQ 的 AC；第 5 节是补充检查项，不新增 REQ，也不计入 Approved 规则的覆盖数。
- 除特别说明外，桌面布局检查使用 `1280×800` 视口；颜色只规定语义颜色，不规定具体色值。
- 10 秒超时须使用 Plan 指定的可复现验证装置（例如可控时钟或等效测试控制）推进到阈值，不以偶发的机器快慢作为判定标准。

### 1.1 节点数核算口径

- `pnpm dev:www` 使用当前开发环境配置 `apps/www/.env.development` 的 `NEXT_PUBLIC_NODE_LIMIT=2000`，本验收按 2000 核算（对应 REQ-015）。
- 节点数按合并差异图中实际渲染的逻辑节点统计：根数组计 1 个节点，每个数组索引计 1 个节点；同一索引的 changed 只计 1 个；removed 节点仍保留在合并图中并计数；added 节点也计数。不得把改前、改后节点数相加，也不得把文本行数直接当作节点数。
- `node-limit-under-before.json`：1998 个元素的根数组，1 个根数组节点 + 1998 个元素节点 = 1999 个节点（2000 行）。
- `node-limit-under-after.json`：1997 个元素的根数组；与 Before 合并后保留 removed 的 `/1997`，合并差异图仍为 1 + 1998 = 1999 个节点。
- `node-limit-over-before.json`：2000 个元素的根数组，1 + 2000 = 2001 个节点（2002 行）。
- `node-limit-over-after.json`：1999 个元素的根数组，单独看为 1 + 1999 = 2000 个节点；与 Before 合并后保留 removed 的 `/1999`，合并差异图为 1 + 2000 = 2001 个节点，超过 2000。
- 超限提示文案沿用现有实现，并保留现有外部升级链接；详见 S-02（已确认沿用当前行为，不作为新增硬性验收规则）。

## 2. 直接验证 Approved 规则的验收案例

### 2.1 输入与比较

#### AC-001 同时提供两份 JSON 并查看比较结果

- **对应需求**：REQ-001。
- **固定素材**：`nested-before.json`、`nested-after.json`。
- **Given**：Diff 页面处于可用状态，Before 与 After 输入区分别载入上述两份素材。
- **When**：触发比较。
- **Then**：
  - 两份输入被同一次比较同时接受，并展示比较结果。
  - 结果中可核算出 `/user/age` 为 changed、`/active` 为 removed、`/role` 为 added；直接差异共 3 处，`/user` 本身无直接变化，不计入差异数。

#### AC-002 两侧均支持粘贴与本地 JSON 文件，并拒绝非 JSON 输入

- **对应需求**：REQ-002、REQ-003。
- **固定素材**：`nested-before.json`、`nested-after.json`、`unsupported.yaml`、`unsupported.xml`、`unsupported.csv`。
- **Given**：Diff 页面的 Before、After 两个输入区均可操作。
- **When**：
  1. 分别在两输入区粘贴上述两份 JSON 文本并比较；
  2. 分别在两输入区选择上述两份本地 JSON 文件并比较；
  3. 分别在两输入区选择或粘贴 YAML、XML、CSV 文件内容并尝试比较。
- **Then**：
  - 第 1、2 步中，两侧均接受 JSON，并得到相同的比较结果。
  - 第 3 步中，YAML、XML、CSV 不被接受为 Diff 输入，显示格式错误或仅支持 JSON 的提示，不执行 Diff，也不展示部分结果。

#### AC-003 标准 JSON、重复键与语法错误

- **对应需求**：REQ-030。
- **固定素材**：`duplicate-keys-before.json`、`duplicate-keys-after.json`、`invalid-comment.json`、`invalid-trailing-comma.json`、`valid-after.json`。
- **Given**：Diff 页面可接收两份输入。
- **When**：依次用“`duplicate-keys-before.json` + `duplicate-keys-after.json`”“`invalid-comment.json` + `valid-after.json`”“`invalid-trailing-comma.json` + `valid-after.json`”触发比较。
- **Then**：
  - 重复键 Before 按“后出现的同名键覆盖前面的值”解析为 `{"dup":2}`，与 After 相同，差异数为 0。
  - 含注释或尾随逗号的输入被视为非法 JSON，直接提示解析错误，不执行 Diff，不展示部分结果。

#### AC-004 JSON 格式化空白不计差异，字符串内部空白保留

- **对应需求**：REQ-004。
- **固定素材**：`same.json`、`whitespace-after.json`、`scalar-equality-before.json`、`scalar-equality-after.json`。
- **Given**：先用 `same.json` 同时载入 Before、After 作为相同输入对照；再用 `same.json` 与 `whitespace-after.json` 作为仅排版空白不同的对照；最后准备 `scalar-equality` 两份素材。
- **When**：分别触发比较。
- **Then**：
  - 相同输入对照的差异数为 0；`same.json` 与 `whitespace-after.json` 的差异数也为 0，缩进、换行和结构空白不产生差异。
  - `scalar-equality` 对照中 `/spaces` 从 `"a b"` 变为 `"ab"`，报告为 changed；字符串值内部空白属于实际内容，不按格式空白忽略。

#### AC-005 任意嵌套层级的对象键顺序不计差异

- **对应需求**：REQ-005。
- **固定素材**：`same.json`、`key-order-after.json`。
- **Given**：两份输入语义相同，仅根对象及嵌套对象 `user` 的键顺序不同。
- **When**：触发比较。
- **Then**：差异数为 0，不产生 added、removed、changed 或类型变化项；对象按键及其语义值比较。

#### AC-006 严格类型比较：类型变化与 `null` 值

- **对应需求**：REQ-006、REQ-010。
- **固定素材**：`type-null-before.json`、`type-null-after.json`。
- **Given**：Before 为 `{"id":1,"optional":null}`，After 为 `{"id":"1"}`。
- **When**：触发比较。
- **Then**：
  - `/id` 报告为类型变化：旧类型 number、新类型 string，旧值 `1`、新值 `"1"`，不能判为相等。
  - `/optional` 报告为 removed，并保留旧值 `null`；`null` 是普通 JSON 值，不等同于路径不存在。

#### AC-007 数值等价写法与 JavaScript `===` 标量边界

- **对应需求**：REQ-007、REQ-031。
- **固定素材**：`scalar-equality-before.json`、`scalar-equality-after.json`。
- **Given**：两份素材按 JavaScript `JSON.parse` 后使用 `===` 比较。
- **When**：触发比较并检查结果与界面选项。
- **Then**：
  - 以下路径不报告差异：`/sameNumber`（`1` 与 `1.0` 数值相等）、`/negativeZero`（`-0 === 0`）、`/largeInteger`（`9007199254740992` 与 `9007199254740993` 按 JavaScript 原生数值解析为同一数值）、`/highPrecision`（`1.0000000000000001` 与 `1` 按 JavaScript 原生解析为同一数值）。
  - 以下路径报告差异：`/case`（`"A"` 与 `"a"`，不忽略大小写）、`/spaces`（`"a b"` 与 `"ab"`，不忽略内部空白）、`/unicode`（`"é"` 与 `"e\u0301"`，不做 Unicode 归一化）、`/tinyChange`（`0.3` 与 `0.30000000000000004` 数值不同）。
  - 界面不提供切换比较规则的开关。

#### AC-008 数组按索引比较，不报告移动

- **对应需求**：REQ-008。
- **固定素材**：`array-index-before.json`、`array-index-after.json`、`array-object-before.json`、`array-object-after.json`。
- **Given**：先准备 `[10,20]` 与 `[5,10,20]`；再准备数组对象素材。
- **When**：分别触发比较。
- **Then**：
  - 第一组中 `/0` 为 changed（`10` → `5`），`/1` 为 changed（`20` → `10`），`/2` 为 added（`20`）；直接差异共 3 处，不报告元素移动；根数组 `/` 本身不计入差异数。
  - 第二组中 `/0/name` 为 changed（`"A"` → `"A2"`），`/1` 不变，`/2` 为 added（`{"id":3,"name":"C"}`）；元素内部对象字段继续按同一规则比较，不报告移动。

#### AC-009 整棵对象或数组增删的节点状态

- **对应需求**：REQ-009、REQ-010。
- **固定素材**：`whole-container-before.json`、`whole-container-after.json`。
- **Given**：Before 含 `removedObject` 与 `removedArray`，After 含 `addedObject` 与 `addedArray`。
- **When**：触发比较并在结果中检查这些容器及其内部节点。
- **Then**：
  - 删除侧：`/removedObject`、`/removedObject/label`、`/removedObject/items`、`/removedObject/items/0`、`/removedObject/items/1`、`/removedArray`、`/removedArray/0`、`/removedArray/1` 均显示 removed，并保留各节点旧值。
  - 新增侧：`/addedObject`、`/addedObject/label`、`/addedObject/items`、`/addedObject/items/0`、`/addedObject/items/1`、`/addedArray`、`/addedArray/0`、`/addedArray/1` 均显示 added，并展示新值。
  - `/keep` 为 unchanged；差异总数只按最外层容器计，`/removedObject`、`/removedArray`、`/addedObject`、`/addedArray` 各计 1 处，共 4 处。内部子节点仍逐一显示 added/removed 状态和值，但不重复计入差异总数。

#### AC-010 非法输入、保留上次有效结果与恢复比较

- **对应需求**：REQ-030、REQ-033。
- **固定素材**：`valid-before.json`、`valid-after.json`、`invalid-before.json`、`invalid-after.json`。
- **Given**：场景 A 为首次比较前的结果空状态；场景 B 已先用两份合法素材得到一次有效结果。
- **When**：
  1. 场景 A：用非法 Before + 合法 After 比较，再用合法 Before + 非法 After 比较，最后改回两份合法素材；
  2. 场景 B：在已有有效结果后，依次把 Before、After 改为非法并触发比较，最后改回合法输入。
- **Then**：
  - 场景 A 中，首次比较即出错时显示空状态和对应输入的解析错误提示，不执行 Diff，不显示部分结果；改回合法输入后恢复正常比较。
  - 场景 B 中，Before 或 After 出错时显示对应输入的错误提示，并保留上次有效结果；出错时不会覆盖成部分结果或新错误结果；改回合法输入后恢复正常比较。
  - 上述错误与失败状态均不提供中断操作、部分结果或重试按钮。

### 2.1.1 变更需求 CR-01 验收（新增）

> 说明：以下为 CR-01 新增的四条验收案例，独立于原 AC-001~AC-024。`AC-CR01-1` → `AC-CR01-2` → `AC-CR01-3` 为同一页面内的连续操作；`AC-CR01-4` 独立执行。在输入框中编辑只更新文本，不自动解析或校验；以下各步骤修改输入后，均需点击“Compare”（比较）按钮触发解析、校验与比较。

#### AC-CR01-1 已有有效结果时将 After 改为非法 JSON

- **对应需求**：REQ-CR01。
- **固定素材**：无新增固定素材；使用内联输入 `{"n":1}`、`{"n":2}`、`{`。
- **Given**：打开 Diff 页面，Before 输入 `{"n":1}`、After 输入 `{"n":2}`，先触发比较并得到有效结果（`/n` 为 changed：`1` → `2`，差异总数为 1）。
- **When**：将 After 输入改为 `{` 并触发比较。
- **Then**：
  - After 输入侧显示解析错误提示；Before 侧不显示错误。
  - 保留上一次有效结果的差异图与原摘要（`/n` 仍显示 `1 → 2`，差异总数仍为 1）。
  - 结果区域明确显示 `Last valid result (current input is invalid)`。

#### AC-CR01-2 两侧同时非法后再恢复 After

- **对应需求**：REQ-CR01。
- **固定素材**：无新增固定素材；沿用 AC-CR01-1 的页面和内联输入。
- **Given**：接续 AC-CR01-1：After 为 `{`，页面保留旧图和原摘要，并显示 After 错误与 `Last valid result (current input is invalid)`。
- **When**：
  1. 将 Before 输入也改为 `{` 并触发比较；
  2. 仅将 After 恢复为 `{"n":2}` 并触发比较。
- **Then**：
  - 第 1 步：Before、After 两侧分别显示各自的解析错误，不得只提示其中一侧；旧图、原摘要与 `Last valid result (current input is invalid)` 继续保留。
  - 第 2 步：After 侧错误消失，Before 侧错误继续显示；旧图、原摘要与 `Last valid result (current input is invalid)` 继续保留。

#### AC-CR01-3 两侧恢复合法并重新比较后清除旧结果提示

- **对应需求**：REQ-CR01。
- **固定素材**：无新增固定素材；沿用 AC-CR01-2 的页面和内联输入。
- **Given**：接续 AC-CR01-2：Before 为 `{`、After 为 `{"n":2}`，页面显示 Before 错误、旧图、原摘要与 `Last valid result (current input is invalid)`。
- **When**：将 Before 恢复为 `{"n":2}` 并触发比较。
- **Then**：
  - 重新比较成功，差异归零（差异总数为 0）。
  - 两侧错误提示与 `Last valid result (current input is invalid)` 均消失，结果区展示新的比较结果，不再显示旧结果提示。

#### AC-CR01-4 全新页面首次输入错误时显示空状态

- **对应需求**：REQ-CR01。
- **固定素材**：无新增固定素材；使用内联输入 `{"n":1}`、`{`。
- **Given**：打开全新 Diff 页面，此前没有有效比较结果（独立于 AC-CR01-1~AC-CR01-3 执行）。
- **When**：Before 输入 `{"n":1}`，After 输入 `{`，触发比较。
- **Then**：
  - 显示 After 输入侧解析错误提示，Before 侧不显示错误。
  - 结果区显示空状态，不显示旧图及 `Last valid result (current input is invalid)` 提示。

### 2.2 展示、视图与交互

#### AC-011 默认合并差异图、树形视图可选、双输入区并排且不修改原 JSON

- **对应需求**：REQ-009、REQ-011、REQ-028。
- **固定素材**：`visual-states-before.json`、`visual-states-after.json`。
- **Given**：在 `1280×800` 视口中，Before、After 分别载入上述素材。
- **When**：触发比较；检查默认视图；切换到树形视图后再切回画布。
- **Then**：
  - 双输入区在常规桌面视口中左右并排。
  - 默认在 Diff 画布上展示一张合并后的差异图，并高亮差异位置；树形视图是可选、非默认视图。
  - 切换画布与树形视图后，Before、After 的原始 JSON 文本均未被修改。

#### AC-012 Diff 画布的视觉编码、连线状态与图例

- **对应需求**：REQ-009、REQ-023、REQ-010。
- **固定素材**：`visual-states-before.json`、`visual-states-after.json`、`edge-state-before.json`、`edge-state-after.json`。
- **Given**：先比较 `visual-states` 素材，再比较 `edge-state` 素材，均停留在 Diff 画布。
- **When**：检查各状态节点、相关连线与图例。
- **Then**：
  - `/added` 为绿色并展示新值 `"new"`；`/removed` 为红色加虚线并保留旧值 `"old"`；`/changed` 为黄色并显示 `1 → 2`；`/typeChange` 为橙色并标注旧类型 number、新类型 string，同时显示旧值 `1` 和新值 `"1"`。
  - 相关连线随状态标记；`edge-state` 中父节点自身无直接差异、子节点 `/child` 有修改时，连接它们的连线默认跟随子节点状态，标记为 changed。
  - 提供图例，覆盖新增、删除、修改、类型变化四类及其视觉编码；不规定具体色值。

#### AC-013 树形视图沿用颜色和新旧值展示，删除节点保留旧值

- **对应需求**：REQ-009、REQ-028、REQ-010。
- **固定素材**：`visual-states-before.json`、`visual-states-after.json`。
- **Given**：比较完成后切换到树形视图。
- **When**：检查树形视图中的新增、删除、修改和类型变化项。
- **Then**：
  - `/added` 为绿色并展示新值；`/removed` 为红色并保留旧值 `"old"`，不能从树中消失；`/changed` 为黄色并显示旧值与新值；`/typeChange` 为橙色并显示旧值、新值及旧/新类型。
  - 树形视图不规定具体色值，且切换与查看过程不修改原始 JSON。

#### AC-014 Diff 画布与树形视图不提供交互操作

- **对应需求**：REQ-023、REQ-029。
- **固定素材**：`visual-states-before.json`、`visual-states-after.json`。
- **Given**：Diff 结果分别处于画布视图和树形视图。
- **When**：在两种视图的节点上尝试悬停、单击、双击、右键、复制以及定位操作。
- **Then**：
  - 两种视图均不产生悬停交互、点击选中、弹窗、复制或定位跳转。
  - 这些限制只作用于 Diff 画布和 Diff 树形视图，不改变原有单份 JSON 画布的行为。

### 2.3 仅看变化、节点上限与性能

#### AC-015 “仅看变化”默认开启、双视图生效并保留必要父节点

- **对应需求**：REQ-012、REQ-013。
- **固定素材**：`nested-before.json`、`nested-after.json`。
- **Given**：使用指定嵌套素材完成比较，初始界面为默认状态。
- **When**：分别检查画布和树形视图；关闭“仅看变化”后再次检查；随后重新开启。
- **Then**：
  - 开关默认开启，且对 Diff 画布和树形视图均生效。
  - 开启时，两种视图均显示 `/user/age`、`/active`、`/role` 及必要的父节点 `/user`，隐藏未变化的 `/user/name`；差异数仍为 3，`/user` 不计入差异数。
  - 关闭时，两种视图均显示完整内容（包含未变化的 `/user/name`）；重新开启后恢复聚焦状态。

#### AC-016 大文件通过“仅看变化”聚焦差异

- **对应需求**：REQ-014、REQ-012、REQ-013。
- **固定素材**：`node-limit-under-before.json`、`node-limit-under-after.json`。
- **Given**：Before 为 1998 个元素的数组，After 为 1997 个元素的数组，按索引比较仅 `/1997` 为 removed；合并差异图为 1999 个节点。
- **When**：在画布和树形视图中分别开启“仅看变化”，随后关闭再看一次。
- **Then**：
  - 开启时，两种视图只保留根 `/` 与 removed 的 `/1997`，隐藏其余 1997 个未变化元素。
  - 关闭时，两种视图展示完整内容；大文件场景下的聚焦结果与开关状态一致。

#### AC-017 节点上限以下：合并差异图正常渲染

- **对应需求**：REQ-015、REQ-014、REQ-012、REQ-013。
- **固定素材**：`node-limit-under-before.json`、`node-limit-under-after.json`。
- **Given**：按 2000 节点上限，合并差异图节点数为 1999（低于上限），差异为 `/1997` 被 removed。
- **When**：触发比较，并检查画布、树形视图及“仅看变化”开关。
- **Then**：
  - Diff 正常渲染，不触发超限失败；removed 的 `/1997` 保留在结果中。
  - 开启“仅看变化”后隐藏未变化元素，关闭后显示完整结果；两种视图行为一致。

#### AC-018 节点上限以上：removed 计入上限、双视图隐藏且不影响单份 JSON 画布

- **对应需求**：REQ-015、REQ-012、REQ-013、REQ-014。
- **固定素材**：`node-limit-over-before.json`、`node-limit-over-after.json`、`node-limit-under-before.json`、`same.json`。
- **Given**：Before 为 2000 个元素（2001 个节点），After 为 1999 个元素（单独为 2000 个节点）；合并后保留 removed 的 `/1999`，合并差异图为 2001 个节点，超过 2000 上限。
- **When**：比较超限素材；尝试切换“仅看变化”和树形视图；再分别检查单份 JSON 画布。
- **Then**：
  - Diff 直接失败，Diff 画布和树形视图均不显示结果，不展示部分结果；超限提示沿用现有实现，不写死具体文案。
  - “仅看变化”开启或关闭均不能绕过节点上限。
  - 单份 JSON 画布不受本次 Diff 超限影响：载入 `same.json` 和 `node-limit-under-before.json`（1999 个节点）时正常显示；其原有节点上限和超限行为保持不变。

#### AC-019 解析达到 10 秒仍未完成时失败

- **对应需求**：REQ-016、REQ-033。
- **固定素材**：`valid-before.json`、`valid-after.json`。
- **Given**：使用可控验证装置使一次 JSON 解析达到 10 秒仍未完成。
- **When**：达到 10 秒阈值。
- **Then**：解析直接报失败并向用户提示解析超时；不执行 Diff，不展示部分结果，不提供中断操作或重试按钮。

#### AC-020 Diff 计算超过 10 秒时失败

- **对应需求**：REQ-017、REQ-033。
- **固定素材**：`valid-before.json`、`valid-after.json`。
- **Given**：使用可控验证装置使 Diff 计算耗时超过 10 秒。
- **When**：超过 10 秒阈值。
- **Then**：Diff 直接报失败并显示耗时过长的提示；不展示部分结果，不提供中断操作或重试按钮。

### 2.4 隐私、持久化、复用与兼容

#### AC-021 Diff 本地计算，不上传 JSON 内容且不写入分析事件

- **对应需求**：REQ-018、REQ-019。
- **固定素材**：`privacy-sentinel-before.json`、`privacy-sentinel-after.json`。
- **Given**：打开浏览器网络面板与现有分析事件记录，输入包含哨兵字符串 `DIFF_PRIVACY_SENTINEL_BEFORE`、`DIFF_PRIVACY_SENTINEL_AFTER` 的两份 JSON。
- **When**：依次触发比较、切换“仅看变化”开关、切换画布与树形视图。
- **Then**：
  - Diff 计算在浏览器本地完成，不出现把两份 JSON 内容和哨兵值发送给服务端或委托服务端计算的请求；页面上其他无关请求不视为违反。
  - 分析事件内容中不包含两份 JSON 的内容或上述哨兵值。

#### AC-022 Diff 状态不写入浏览器 storage，刷新后回到默认

- **对应需求**：REQ-032。
- **固定素材**：`nested-before.json`、`nested-after.json`。
- **Given**：已输入两份 JSON、完成比较、关闭“仅看变化”并切换到树形视图。
- **When**：检查 `localStorage`、`sessionStorage`，然后刷新页面。
- **Then**：
  - 改前/改后输入内容、差异结果、“仅看变化”开关状态和视图选择均未写入 `localStorage` 或 `sessionStorage`。
  - 刷新后这些 Diff 状态不恢复；视图选择回到默认的 Diff 画布，“仅看变化”回到默认开启状态。
  - 仅检查 Diff 模块新增状态；页面既有非 Diff 存储不作为本项违反。

#### AC-023 Diff 纯算法与数据模型位于独立共享模块

- **对应需求**：REQ-020。
- **固定素材**：无新增素材，检查实现后的代码模块边界。
- **Given**：Diff 功能实现已完成。
- **When**：检查 Diff 纯算法与数据模型的模块位置、导出方式及依赖方向。
- **Then**：
  - 纯 Diff 算法与数据模型位于独立、可复用的 TypeScript 共享模块，不依赖网页端专属交互、UI 组件或页面状态。
  - 网页端负责用户交互与展示，并消费该共享模块，为后续复用保留能力。

#### AC-024 原有单份 JSON 输入与可视化链路保持可用

- **对应需求**：REQ-015、REQ-029。
- **固定素材**：`same.json`、`node-limit-under-before.json`、`node-limit-over-before.json`。
- **Given**：新增 JSON Diff 功能后，用户不进入 Diff 流程，只使用原有单份 JSON 输入。
- **When**：载入单份 JSON 并查看可视化；尝试原有画布交互；分别载入低于和超过节点上限的素材。
- **Then**：
  - 原有单份 JSON 输入与可视化查看保持可用，不要求先提供第二份 JSON。
  - 单份 JSON 画布原有的节点交互能力不受 Diff 交互限制影响，既有行为保持可用。
  - 低于上限的素材正常展示；超过上限的素材沿用原有超限行为。

## 3. REQ-* 与 AC-* 覆盖对应表

下表统计直接验证原 27 条 Approved 规则的 AC；CR-01 新增 `REQ-CR01` 的覆盖另列于表后；第 5 节补充检查项不计入覆盖数。

| REQ | 状态 | 直接验证 AC | 实际核对点 |
| --- | --- | --- | --- |
| REQ-001 | Approved | AC-001 | 同一 Diff 过程同时提供两份 JSON 并查看比较结果 |
| REQ-002 | Approved | AC-002 | 两侧均支持粘贴 JSON 文本和选择本地 JSON 文件 |
| REQ-003 | Approved | AC-002 | Diff 仅接受 JSON；YAML、XML、CSV 不作为 Diff 输入 |
| REQ-004 | Approved | AC-004 | 结构排版空白不计差异；字符串内部空白保留 |
| REQ-005 | Approved | AC-005 | 任意嵌套对象忽略键顺序 |
| REQ-006 | Approved | AC-006 | 严格区分 JSON 类型；类型变化必须报告 |
| REQ-007 | Approved | AC-007 | `1` 与 `1.0` 等数值等价写法不报告差异 |
| REQ-008 | Approved | AC-008 | 数组按索引比较，不进行元素对齐和移动检测 |
| REQ-009 | Approved | AC-009、AC-011、AC-012、AC-013 | 默认合并差异图、高亮差异、四类变化进入结果、树形可选、不修改原 JSON |
| REQ-010 | Approved | AC-006、AC-009、AC-012、AC-013 | 删除节点保留旧值，并在画布和树形视图生效 |
| REQ-011 | Approved | AC-011 | 默认画布、树形视图可选且非默认、两种视图不修改原 JSON |
| REQ-012 | Approved | AC-015、AC-016、AC-017、AC-018 | 仅看变化默认开启、可切换、对双视图生效、不能绕过上限 |
| REQ-013 | Approved | AC-015、AC-016、AC-017、AC-018 | 开启时保留差异项及必要父节点，关闭时显示完整内容 |
| REQ-014 | Approved | AC-016、AC-017、AC-018 | 大文件通过仅看变化聚焦，且不能绕过节点上限 |
| REQ-015 | Approved | AC-017、AC-018、AC-024 | 合并差异图节点上限、Diff 超限失败、单份 JSON 画布不受影响 |
| REQ-016 | Approved | AC-019 | 单次 JSON 解析达到 10 秒未完成时直接报失败 |
| REQ-017 | Approved | AC-020 | Diff 计算超过 10 秒时直接报失败，不展示部分结果 |
| REQ-018 | Approved | AC-021 | Diff 计算在浏览器本地完成，不委托服务端 |
| REQ-019 | Approved | AC-021 | 两份 JSON 内容不写入分析事件、不上传服务端 |
| REQ-020 | Approved | AC-023 | 纯算法与数据模型位于独立可复用 TypeScript 共享模块 |
| REQ-023 | Approved | AC-012、AC-014 | Diff 画布颜色、新旧值、类型变化、连线状态、图例及不支持点击 |
| REQ-028 | Approved | AC-011、AC-013 | 双输入区并排、默认画布、树形视图可选且沿用同一视觉编码 |
| REQ-029 | Approved | AC-014、AC-024 | Diff 画布和树形视图不提供点击等交互；不影响单份 JSON 画布 |
| REQ-030 | Approved | AC-003、AC-010 | 仅支持标准 JSON、重复键取最后值、解析失败提示且不执行 Diff |
| REQ-031 | Approved | AC-007 | 标量按 JavaScript `===` 比较，不做归一化，不提供规则切换 |
| REQ-032 | Approved | AC-022 | Diff 状态不写入浏览器 storage，刷新后回到默认视角 |
| REQ-033 | Approved | AC-010、AC-019、AC-020 | 不提供中断、部分结果或重试；错误和超时直接失败 |

CR-01 新增规则的覆盖（不改变上方原有 27 条）：

| REQ | 状态 | 直接验证 AC | 实际核对点 |
| --- | --- | --- | --- |
| REQ-CR01 | Approved | AC-CR01-1、AC-CR01-2、AC-CR01-3、AC-CR01-4 | 非法输入时保留旧图和原摘要并显示 `Last valid result (current input is invalid)`；双侧错误分别反馈与逐侧恢复；重新比较成功后错误和旧结果提示消失；首次错误显示空状态且无旧结果提示 |

## 4. Draft 与 Deferred 规则

以下规则不纳入本验收的通过/失败标准，不改动 `SPEC.md` 中的状态，也不为其补写 AC，留待人工决定。

- **Draft**：0 条。
- **Deferred**：6 条（REQ-021~REQ-022、REQ-024~REQ-027），状态保持 `Deferred`。

| REQ | 状态 | 议题 | 本验收处理方式 |
| --- | --- | --- | --- |
| REQ-021 | Deferred | 不检测、不报告纯字段顺序变化 | 留待人工决定，不设 AC |
| REQ-022 | Deferred | 不做按元素对齐与移动检测 | 留待人工决定，不设 AC |
| REQ-024 | Deferred | 不支持 URL 抓取 | 留待人工决定，不设 AC |
| REQ-025 | Deferred | 不将 YAML、XML、CSV 等格式转换纳入 Diff | 留待人工决定，不设 AC |
| REQ-026 | Deferred | 本期不交付 VS Code 接入 | 留待人工决定，不设 AC |
| REQ-027 | Deferred | 不要求严格离线，不扩展其他隐私边界 | 留待人工决定，不设 AC |

## 5. 补充检查项（不计入 Approved 覆盖）

以下检查属于补充口径，不新增 REQ，不能用来替代或补足第 3 节的 Approved 规则覆盖。

### S-01 窄屏可操作性与非颜色辨识（补充检查）

- **对应需求**：无（补充检查，不新增 REQ，不计入 Approved 覆盖）。
- **固定素材**：`nested-before.json`、`nested-after.json`、`invalid-before.json`、`valid-after.json`。
- **Given**：在 `360px` 宽视口中打开 Diff 页面。
- **When**：依次用 `nested-before.json` + `nested-after.json` 触发比较，用 `invalid-before.json` + `valid-after.json` 触发错误，再查看两侧输入区、错误提示和 Diff 结果。
- **Then**：
  - 两侧输入区、错误提示和结果均可操作与查看，不被裁切或遮挡到无法使用。
  - 每种状态除颜色外还有文字或符号说明，不能只依赖颜色区分。
  - 本项为补充检查，不新增 REQ，也不计入 Approved 覆盖；键盘操作未在 SPEC 批准，不列为必做验收组。

### S-02 超限时外部升级链接（已确认：沿用当前行为）

- `SPEC.md` 的 REQ-015 沿用原有超限行为；已确认保留现有超限界面及其外部升级链接，以最小改动为准。
- 当前仓库原有超限界面存在指向外部产品的升级链接；本项不作为新增硬性通过/失败条件，验收时按现有超限界面行为检查。
