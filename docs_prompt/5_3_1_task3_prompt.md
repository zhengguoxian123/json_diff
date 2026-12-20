请阅读 docs/specs/TASKS.md 的 §2「TASK-03」、§4（Draft/Deferred 边界），以及 docs/specs/PLAN.md §5.3(明确保持不动)，并按 TASK-03「输入」查阅 docs/specs/SPEC.md、docs/specs/ACCEPTANCE.md、docs/specs/PLAN.md、docs/specs/fixtures/INDEX.md 和相关固定素材。

只完成 TASK-03 （双输入、运行时与错误状态），把已有差异模型和 DiffGraph 接到网页版：
1. 允许改动范围：仅新增 apps/www/src/pages/diff.tsx、apps/www/src/features/diff/**、apps/www/src/store/useDiff.ts，并在 apps/www/src/layout/PageLayout/Navbar.tsx 增加 /diff 入口；接入 DiffGraph 时，按现有 GraphView 的规则计算并传入 maxRenderableNodes：Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500，不要直接原样传 SUPPORTED_LIMIT（SUPPORTED_LIMIT 来自 apps/www/src/constants/graph.ts）。以本提示范围为准。
2. 严禁触碰单输入 6 个禁区文件（editor.tsx、features/editor/**、useFile.ts、useJson.ts、parser.ts、JSONCrackComponent.tsx）；严禁复用带外链的 NotSupported.tsx，超限提示自建且不得含外部产品升级链接（本条覆盖 TASKS.md、PLAN.md 中“沿用 NotSupported”的表述）；不引入新依赖。
3. 本次不做清单：不写 localStorage/sessionStorage（REQ-032）、不做节点点击详情（REQ-029）、不抢做差异摘要与「只看变化」开关。
4. 边界反例：用 docs/specs/fixtures/nested-before.json 与 nested-after.json 作为有效基线；invalid-before.json + valid-after.json 与 valid-before.json + invalid-after.json 出错时必须指明出错侧且保留上次合并图不清空；invalid-before.json + valid-after.json 首次即错显示空状态与出错侧提示；node-limit-over-before.json 与 node-limit-over-after.json 超限不画图且无外链。

运行 lint/build；按 TASK-03 做浏览器验收；最后输出 git diff --stat 和 git status --short --untracked-files=all。
