请阅读 docs/specs/TASKS.md 的 §2「TASK-01」、§4（Draft/Deferred 边界），以及 docs/specs/PLAN.md §5.3(明确保持不动)，并按 TASK-01「输入」查阅 SPEC.md、ACCEPTANCE.md、PLAN.md、fixtures/INDEX.md 和相关固定素材。

只完成 TASK-01，严格遵守其允许改动范围、禁止改动清单与完成标准，不引入任何新依赖或测试框架。

额外补充两点源码约束，以下内容为对 TASK-01 的补充授权；允许改动范围以 TASK-01 原范围加上以下文件为准，其余要求仍严格遵守：
1. 修改 packages/jsoncrack-react/vite.config.ts 与 package.json（exports）增开无 React 子入口时，注意多入口 fileName 不要互相覆盖，且原 "." 主入口行为不变；check-diff.ts 须直接导入构建后的无 React 子入口产物。
2. scripts/check-diff.ts 仅使用 Node 原生可运行语法（不要用 enum 等非可擦除语法），断言预期直接取自 docs/specs/fixtures/INDEX.md 与 ACCEPTANCE.md，不要调用待测比较逻辑生成期望。

完成后按顺序跑通：pnpm --filter jsoncrack-react lint、pnpm --filter jsoncrack-react build、node packages/jsoncrack-react/scripts/check-diff.ts，并附上 git diff --stat、git status --short --untracked-files=all 和命令实测输出。