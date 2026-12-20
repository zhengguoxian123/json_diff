请先阅读已经审过的 docs/specs/SPEC.md，根据其中已批准（Approved）的 27 条规则（REQ-001~REQ-020、REQ-023、REQ-028~REQ-033），起草 docs/specs/ACCEPTANCE.md，并在 docs/specs/fixtures/ 下保存固定素材与素材索引。同时建立实际存在的 REQ-* 与 AC-* 的对应关系。

这一步只新建 docs/specs/ACCEPTANCE.md 和 docs/specs/fixtures/ 下的文件，不要修改生产代码，也不要修改 docs/specs/BRIEF.md、docs/specs/SPEC.md 或 docs/specs/sources/requirement-note.md。

要求：
1. 每条验收案例使用 Given–When–Then 写清固定输入、操作步骤和可核算的预期；JSON 路径统一用斜杠形式（例如 /user/age、/active、/role，根路径写成 /），不要混用点号写法。
2. 每条案例关联 SPEC.md 中实际存在的 REQ-*，不要编造编号。一个案例可以同时核对多条规则。
3. 只为 27 条 Approved 规则固定验收标准。0 条 Draft 与 6 条 Deferred（REQ-021~REQ-022、REQ-024~REQ-027）单独列出留给人决定，不要自行补成标准答案，也不要改动状态。
4. 纳入下面这对已经手算过的嵌套案例，并保存对应 fixture：
   Before：{"user":{"name":"Lin","age":20},"active":true}
   After：{"user":{"name":"Lin","age":21},"role":"student"}
   预期按已批准规则核算：/user/age 为 changed、/active 为 removed、/role 为 added；/user 本身无变化，但因为其下有差异子节点，开启“只看变化”时仍需保留；/user 不计入差异数；直接差异共 3 处。开启“只看变化”后隐藏 /user/name，差异数仍为 3。
5. 扩展到一组验收，覆盖全部 27 条 Approved 规则。下面列出的是必须包含的重点场景，不是完整清单；凡未在此展开但已在 SPEC 中批准的规则，也必须逐条补充 AC：
   - 相同输入与只改对象键顺序（差异数都为 0）；JSON 排版空白不计差异。
   - 整棵对象或数组增删时，根节点及内部子节点都能正确显示 added / removed；差异总数不额外限定。
   - 数组按索引比较：[10,20] → [5,10,20]（两处 changed、一处 added，共 3 处，不报告移动）。
   - 类型变化（如 1 变成 "1" 统一记为 changed），字段值为 null 时，null 仍作为普通 JSON 值参与严格类型比较，不等同于路径不存在。例如 {"a":null} 与 {} 比较时，应报告 /a 为 removed，固定对应案例。
   - 非法输入：分别验证 Before 出错、After 出错（保留上次有效结果），以及首次比较即出错（显示空状态和错误提示），改回合法输入后恢复正常比较。
   - 补齐其余 Approved 行为，例如：改前、改后均支持粘贴和本地 JSON 文件；数值等价写法不报差异；重复键取最后一个值；解析或 Diff 超过 10 秒报失败；刷新后不保留 Diff 状态；Diff 操作不提供中断、部分结果或重试；颜色、图例、禁止点击/悬停/弹窗/复制/定位等视觉与交互要求。REQ-020 可用共享模块边界检查验收。
   - 窄屏与可辨认属补充检查口径，不新增 REQ：360px 宽窗口中两侧输入、错误提示和结果都能操作与查看；每种状态除颜色外还有文字或符号。键盘操作未在 SPEC 批准，不写为必做组。
   - 本地处理：只核对本次比较和切换“只看变化”时，两份 JSON 内容没有因比较功能被发送到网络（页面上其他无关请求不视为违反）。
   - 原有单输入链路兼容：核对新增 JSON Diff 功能后，原有单份 JSON 输入与可视化查看保持可用。
6. 节点上限案例按 pnpm dev:www 环境的现有 2000 上限核算（对应 REQ-015，来源为当前开发环境配置）；合并差异图中的 removed 节点也计入节点数，写清估算口径，不把行数当节点数，并准备低于上限和超过上限的可重现素材。超限时沿用现有超限行为：直接失败，不显示 Diff 画布和树形视图，原有单份 JSON 画布不受影响；提示文案沿用现有实现，不写死“图太大”。如果 SPEC 未明确规定“不得出现外部升级链接”，请标为补充口径或待确认，不要写成硬性规则。
7. 在 ACCEPTANCE.md 中附上 REQ-* 与 AC-* 的覆盖对应表，区分“直接验证 Approved REQ 的 AC”和“补充检查项”：检查全部 27 条 Approved 规则至少各有 1 条对应 AC，且每条 AC 都能指回需求并真正核对那条行为；补充检查项不能用来充数。完成后运行 git status --short --untracked-files=all 给我看。