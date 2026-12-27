# Roadmap: JSON Crack JSON Diff

## Overview

JSON Diff 基线已在仓库中实现。本路线图包含一个交付与验证阶段：修复 Web 应用中剩余的 CR-01 非法输入行为，为 CR-01 契约补充 Node 24 `node:test` 覆盖，并确认现有 JSON Diff 基线与 `/editor` 链路不发生回归。全部 28 条已批准（Approved）需求均由 Phase 1 覆盖；6 条已延后（Deferred）需求不在本轮范围内。

## Phases

- [x] **Phase 1: CR-01 行为修复与测试覆盖** - 修复非法输入/保留上次有效结果行为，补充自动化测试，并验证基线回归。 (completed 2026-12-27)

## Phase Details

### Phase 1: CR-01 行为修复与测试覆盖
**Goal**: 用户在进行有效比较后编辑 JSON 输入时不会丢失上次有效结果，可看到各输入侧独立的解析错误，并在重新比较后干净恢复——通过自动化测试与浏览器回归验证。
**Depends on**: Nothing
**Requirements**: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-009, REQ-010, REQ-011, REQ-012, REQ-013, REQ-014, REQ-015, REQ-016, REQ-017, REQ-018, REQ-019, REQ-020, REQ-023, REQ-028, REQ-029, REQ-030, REQ-031, REQ-032, REQ-033, REQ-CR01
**Success Criteria** (what must be TRUE):
  1. 编辑任一 JSON 输入只更新文本；仅当用户点击“Compare”后才执行解析、校验与比较。
  2. 当已有有效比较结果且比较时一方或双方输入非法，保留之前的差异图与摘要，结果区域显示 `Last valid result (current input is invalid)`，每个非法侧分别显示自身的解析错误（两侧同时非法时同时显示两侧错误）。
  3. 首次比较即输入非法时，结果区域显示空状态和出错侧的解析错误，且不显示旧结果提示；两侧均恢复合法并再次触发 Compare 后，两侧错误与旧结果提示消失且结果更新（包括差异数为零）；超时或节点上限失败沿用现有失败提示，不显示旧结果提示。
  4. CR-01 `node:test` 自动化测试通过，现有 `diff-model.test.mjs`、`check-diff.ts`、`pnpm turbo run lint` 与 `pnpm turbo run build` 通过且无回归。
  5. 浏览器验证通过 AC-CR01-1~AC-CR01-4，以及 AC-010 与 S-01 回归；现有 Diff 基线行为（比较语义、视图/过滤、节点上限、本地计算、零持久化）保持不变。
**Plans**: 2/2 plans complete
**Wave 1**
- [x] 01-01-PLAN.md — CR-01 core state/worker/runtime and UI vertical slice

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 01-02-PLAN.md — CR-01 runtime/worker tests, responsive CSS, full regression and browser acceptance
**UI hint**: yes

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. CR-01 行为修复与测试覆盖 | 2/2 | Complete    | 2026-12-27 |
