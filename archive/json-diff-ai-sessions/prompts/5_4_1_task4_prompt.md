请阅读 docs/specs/TASKS.md 的 §2「TASK-04」、§4（Draft/Deferred 边界），以及 docs/specs/PLAN.md §5.3(明确保持不动)，并按 TASK-04「输入」查阅 docs/specs/SPEC.md、docs/specs/ACCEPTANCE.md、docs/specs/PLAN.md、docs/specs/fixtures/INDEX.md 和相关固定素材。完成 TASK-04（差异摘要、只看变化、视图切换、图例与非颜色辨识、响应式布局和整体验收与回归）。

1. 改动范围：仅限 apps/www/src/features/diff/**、apps/www/src/pages/diff.tsx，以及 packages/jsoncrack-react/src/components/{CustomNode,ObjectNode,TextNode}.tsx、Node.module.css 和 packages/jsoncrack-react/src/diff/graph.ts（仅用于为状态符号留宽或修映射缺陷）。
2. 禁止与不做：严禁修改单输入 6 项禁区：apps/www/src/pages/editor.tsx、apps/www/src/features/editor/**、apps/www/src/store/useFile.ts、apps/www/src/store/useJson.ts、packages/jsoncrack-react/src/parser.ts、packages/jsoncrack-react/src/JSONCrackComponent.tsx；也不得修改 apps/www/src/features/editor/views/GraphView/NotSupported.tsx。不引入新依赖；diffStatus 为 undefined 时单输入 /editor 与 VS Code 渲染零变化；不要自行 git commit。
3. 两个实现细节注意：节点加状态符号后留足宽度避免文字截断；0 差异且开启「只看变化」时给出友好空态，不要空白或卡 loading。

完成后依次运行：
pnpm --filter jsoncrack-react lint && pnpm --filter jsoncrack-react build && node packages/jsoncrack-react/scripts/check-diff.ts && pnpm --filter www lint && pnpm --filter www build && pnpm --filter vscode lint && pnpm --filter vscode build；
再按 TASK-04 完成 1280×800 与 360px 浏览器验收；
最后输出 git diff --stat 与 git status --short --untracked-files=all。