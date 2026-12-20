# JSON Diff 固定素材索引

- 本目录保存 `docs/specs/ACCEPTANCE.md` 引用的固定输入素材；验收时不要修改素材内容。
- JSON 路径统一使用斜杠形式（如 `/user/age`、`/0`），根路径写作 `/`。
- 节点上限按 `pnpm dev:www` 当前开发环境 `apps/www/.env.development` 的 `NEXT_PUBLIC_NODE_LIMIT=2000` 核算。节点数按合并差异图逻辑节点统计，不按行数或改前改后节点相加；removed 节点保留并计数。

| 素材组 | 文件 | 用途与关键预期 | 对应 AC |
| --- | --- | --- | --- |
| 手算嵌套案例 | `nested-before.json`、`nested-after.json` | Before 为 `{"user":{"name":"Lin","age":20},"active":true}`，After 为 `{"user":{"name":"Lin","age":21},"role":"student"}`；预期 `/user/age` changed、`/active` removed、`/role` added；`/user` 本身无变化但不计入差异数；直接差异 3 处；仅看变化时保留 `/user`、隐藏 `/user/name`。 | AC-001、AC-015、AC-022 |
| 相同输入、空白与键顺序 | `same.json`、`whitespace-after.json`、`key-order-after.json` | 三份文件语义相同；`whitespace-after.json` 仅改变缩进/换行/空白；`key-order-after.json` 改变根对象和 `user` 对象键顺序。两两比较差异数均为 0。 | AC-004、AC-005、AC-024 |
| 整棵对象/数组增删 | `whole-container-before.json`、`whole-container-after.json` | Before 含 `removedObject`、`removedArray`，After 含 `addedObject`、`addedArray`；核对容器根节点及内部子节点的 added/removed 与旧/新值；差异总数只按最外层容器计，4 个容器各 1 处，共 4 处。 | AC-009 |
| 数组按索引比较 | `array-index-before.json`、`array-index-after.json` | `[10,20]` 与 `[5,10,20]`；预期 `/0` changed（10→5）、`/1` changed（20→10）、`/2` added（20），直接差异 3 处，不报告移动。 | AC-008 |
| 数组对象元素 | `array-object-before.json`、`array-object-after.json` | 数组元素内对象按同一规则比较；预期 `/0/name` changed（A→A2）、`/1` 不变、`/2` added（id 3, name C），不报告移动。 | AC-008 |
| 类型变化与 null | `type-null-before.json`、`type-null-after.json` | Before `{"id":1,"optional":null}`，After `{"id":"1"}`；预期 `/id` 类型变化（number→string），`/optional` removed 并保留旧值 `null`；`null` 不等同于路径不存在。 | AC-006、AC-010 |
| 标量相等边界 | `scalar-equality-before.json`、`scalar-equality-after.json` | 覆盖数值等价、`-0`、超大整数、高精度数、字符串大小写/内部空白/Unicode 不归一化；按 JavaScript `JSON.parse` 与 `===` 核算，详见 AC-007。 | AC-004、AC-007 |
| 重复键取最后值 | `duplicate-keys-before.json`、`duplicate-keys-after.json` | Before `{"dup":1,"dup":2}` 解析为 `{"dup":2}`，与 After 相同；差异数 0。 | AC-003 |
| 合法基线 | `valid-before.json`、`valid-after.json` | `{"value":1}` 与 `{"value":2}`，用于错误恢复和超时验证的合法对照输入。 | AC-010、AC-019、AC-020 |
| 非法语法输入 | `invalid-before.json`、`invalid-after.json` | 故意保存无效 JSON，分别用于验证 Before 出错、After 出错和首次比较即出错；文件本身不要求可解析。 | AC-010 |
| 非标准 JSON | `invalid-comment.json`、`invalid-trailing-comma.json` | 故意包含注释或尾随逗号，用于验证仅支持标准 JSON、解析失败不执行 Diff。 | AC-003 |
| 非 JSON 格式 | `unsupported.yaml`、`unsupported.xml`、`unsupported.csv` | 用于验证 YAML、XML、CSV 不被接受为 Diff 输入。 | AC-002 |
| 四类变化视觉素材 | `visual-states-before.json`、`visual-states-after.json` | 同时包含 unchanged、changed、removed、added、type change 以及嵌套未变化字段；用于画布/树形视觉编码、图例、仅看变化和交互限制。 | AC-011、AC-012、AC-013、AC-014 |
| 跨状态连线素材 | `edge-state-before.json`、`edge-state-after.json` | 父节点自身无直接差异、子节点 `/child` 有修改，用于验证相关连线默认跟随子节点状态。 | AC-012 |
| 隐私哨兵素材 | `privacy-sentinel-before.json`、`privacy-sentinel-after.json` | 含唯一哨兵字符串 `DIFF_PRIVACY_SENTINEL_BEFORE`、`DIFF_PRIVACY_SENTINEL_AFTER`；用于检查网络请求和分析事件不携带 JSON 内容。 | AC-021 |
| 节点上限以下 | `node-limit-under-before.json`、`node-limit-under-after.json` | Before 为 1998 个 `0` 的根数组（2000 行，1999 个节点）；After 为 1997 个 `0`（1999 行，1998 个节点）；合并保留 removed 的 `/1997`，合并差异图 1999 个节点，低于 2000。 | AC-016、AC-017、AC-018、AC-024 |
| 节点上限以上 | `node-limit-over-before.json`、`node-limit-over-after.json` | Before 为 2000 个 `0` 的根数组（2002 行，2001 个节点）；After 为 1999 个 `0`（2001 行，2000 个节点）；合并保留 removed 的 `/1999`，合并差异图 2001 个节点，超过 2000。 | AC-018 |

## 节点数核算备注

- 上限素材都是“Before 比 After 多末尾一个 `0`”的根数组。按数组索引比较时，前 1997 或 1999 个索引均不变，末尾索引被 removed。
- 合并差异图包含根数组节点和所有保留的索引节点（含 removed），因此：
  - `node-limit-under-*`：1 个根节点 + 1998 个索引节点 = 1999 个节点。
  - `node-limit-over-*`：1 个根节点 + 2000 个索引节点 = 2001 个节点。
- 行数只作为“约一千至两千行规模”的说明，不作为节点数；例如 `node-limit-under-before.json` 有 2000 行，但只有 1999 个节点。
