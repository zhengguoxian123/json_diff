使用 manifest 重新导入。

本次导入以下四份文档：

- SPEC.md，类型 SPEC，优先级最高
- ACCEPTANCE.md，类型 SPEC
- BRIEF.md，类型 PRD
- PLAN.md，类型 DOC

TASKS.md、fixtures/INDEX.md 和
sources/requirement-note.md 保留为后续规划时的参考资料，
本次不参与文档合成。

请先创建 manifest，并检查上述输入范围是否仍存在循环引用。
妥善隔离上一次失败产生的分类结果，避免影响重新合成。

不要修改 docs/specs/ 下的原始文档，
不要修改已有 codebase/ 调查结果，
不要直接删除 cross_refs 来绕过冲突检查。

先展示 manifest 内容及重新执行的命令，
等待我确认。