# Phase 1: CR-01 行为修复与测试覆盖 - 模式映射（Pattern Map）

**映射日期：** 2026-12-27
**分析文件数：** 13（10 个原地源代码/样式触点 + 3 个新测试文件）
**找到类似实现：** 13 / 13

> 范围说明：由于 UI 契约要求在 360px 下让标题和徽标换行，因此 `apps/www/src/features/diff/styles.ts` 被列为条件性的原地修改触点；其余计划中的生产代码改动都限定在现有 diff 功能内，不会修改共享 diff 包、图渲染器或 `/editor`。

## 文件分类（File Classification）

| 新增/修改文件 | 角色 | 数据流 | 最接近的类似实现 | 匹配质量 |
|---|---|---|---|---|
| `apps/www/src/features/diff/types.ts` | 模型 | 请求-响应 | `apps/www/src/features/diff/types.ts:6-41` | 精确（原地修改） |
| `apps/www/src/features/diff/state.ts` | 存储 | 事件驱动 | `apps/www/src/features/diff/state.ts:4-195` | 精确（原地修改） |
| `apps/www/src/features/diff/messages.ts` | 工具 | 转换 | `apps/www/src/features/diff/messages.ts:3-39` | 精确（原地修改） |
| `apps/www/src/features/diff/diff.worker.ts` | 服务 | 请求-响应 | `apps/www/src/features/diff/diff.worker.ts:11-45` | 精确（原地修改） |
| `apps/www/src/features/diff/runtime.ts` | 服务 | 事件驱动 | `apps/www/src/features/diff/runtime.ts:13-157` | 精确（原地修改） |
| `apps/www/src/features/diff/useDiffComparison.ts` | Hook | 请求-响应 | `apps/www/src/features/diff/useDiffComparison.ts:10-122` | 精确（原地修改） |
| `apps/www/src/features/diff/DiffPage.tsx` | 组件 | 请求-响应 | `apps/www/src/features/diff/DiffPage.tsx:22-119` | 精确（原地修改） |
| `apps/www/src/features/diff/DiffInputPanel.tsx` | 组件 | 请求-响应 | `apps/www/src/features/diff/DiffInputPanel.tsx:31-95` | 精确（原地修改） |
| `apps/www/src/features/diff/DiffResult.tsx` | 组件 | 请求-响应 | `apps/www/src/features/diff/DiffResult.tsx:49-215`；视口类似实现 `packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136` | 精确 + 角色匹配（视口） |
| `apps/www/src/features/diff/styles.ts` | 配置 | 转换 | `apps/www/src/features/diff/styles.ts:196-295,601-676` | 精确（原地修改，条件性） |
| `apps/www/test/diff-state.test.mjs` | 测试 | 事件驱动 | `packages/jsoncrack-react/test/diff-model.test.mjs:1-55,374-417` | 角色匹配 |
| `apps/www/test/diff-runtime.test.mjs` | 测试 | 事件驱动 | `packages/jsoncrack-react/test/diff-model.test.mjs:1-17`；接缝类似实现 `apps/www/src/features/diff/runtime.ts:13-34,56-157` | 角色匹配 |
| `apps/www/test/diff-worker.test.mjs` | 测试 | 请求-响应 | `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417`；处理器类似实现 `apps/www/src/features/diff/diff.worker.ts:11-45` | 角色匹配 |

## 模式分配（Pattern Assignments）

### `apps/www/src/features/diff/types.ts`（模型，请求-响应）

**类似实现：** `apps/www/src/features/diff/types.ts`（当前的可辨识联合契约）

**导入模式（第 1-4 行）：**
```typescript
import type { DiffModel } from "jsoncrack-react";

export type DiffSide = "before" | "after";
export type DiffStage = DiffSide | "diff";
```

**核心契约模式（第 6-16、18-22、31-41 行）：**
```typescript
export interface DiffWorkerRequest {
  type: "compare";
  beforeText: string;
  afterText: string;
}

export type DiffWorkerResponse =
  | { type: "stage"; stage: "after" | "diff" }
  | { type: "result"; model: DiffModel }
  | { type: "parse-error"; side: DiffSide; message: string }
  | { type: "diff-error"; message: string };

export type DiffError =
  | { kind: "file"; side: DiffSide; message: string }
  | { kind: "parse"; side: DiffSide; message: string }
  | { kind: "timeout"; stage: DiffStage; message: string }
  | { kind: "diff"; message: string };
```

**需要保持语义的目标形态（研究参考：`01-RESEARCH.md:417-489`）：**
- 把单侧的 `parse-error` Worker 响应替换为多侧解析结果（`errors: Partial<Record<DiffSide, string>>`），使 Before 和 After 可以各自独立报告错误。
- 把单一的 `error: DiffError | null` 状态槽替换为各侧独立的错误，再加一个独立的运行时/全局错误槽。保持 `DiffModel`、`DiffStage`、`DiffNodeLimit` 和 `DiffComparisonStatus` 的命名约定。
- 所有消息和 Action 变体继续通过 `type` 或 `kind` 区分，并与 `state.ts`、`runtime.ts` 中现有的下游分支保持一致。

**错误处理模式：** 所有失败都以联合类型中的数据表示，绝不在模块边界抛出异常。Worker、运行时、Reducer 和 UI 都基于同一组变体名称进行分支判断，并保持这些名称同步。

**验证：** `apps/www/tsconfig.json` 已启用 TypeScript 严格模式；优先在 `state.ts`、`runtime.ts` 和 Worker 中做穷尽式处理，而不是使用临时的错误对象。

---

### `apps/www/src/features/diff/state.ts`（存储，事件驱动）

**类似实现：** `apps/www/src/features/diff/state.ts`（纯 Reducer 与选择器）

**导入与初始状态模式（第 1-27 行）：**
```typescript
import type { DiffModel } from "jsoncrack-react";
import type { DiffComparisonState, DiffError, DiffSide } from "./types";

export const initialDiffComparisonState: DiffComparisonState = {
  beforeText: "",
  afterText: "",
  beforeFileName: null,
  afterFileName: null,
  status: "idle",
  stage: null,
  model: null,
  error: null,
  limit: null,
};

export type DiffComparisonAction =
  | { type: "text-changed"; side: DiffSide; text: string }
  | { type: "file-loaded"; side: DiffSide; name: string; text: string }
  | { type: "file-error"; side: DiffSide; message: string }
  | { type: "started" }
  | { type: "stage-changed"; stage: "after" | "diff" }
  | { type: "parse-error"; side: DiffSide; message: string }
  | { type: "parse-timeout"; side: DiffSide; message: string }
  | { type: "diff-error"; message: string }
  | { type: "diff-timeout"; message: string }
  | { type: "succeeded"; model: DiffModel }
  | { type: "limit-exceeded"; nodeCount: number; limit: number };
```

**Reducer 模式（第 53-114、148-166 行）：**
```typescript
export function diffComparisonReducer(
  state: DiffComparisonState,
  action: DiffComparisonAction
): DiffComparisonState {
  switch (action.type) {
    case "started":
      return {
        ...state,
        status: "running",
        stage: "before",
        error: null,
        limit: null,
      };

    case "succeeded":
      return {
        ...state,
        status: "success",
        stage: null,
        model: action.model,
        error: null,
        limit: null,
      };
  }
}
```

**选择器模式（第 169-195 行）：**
```typescript
export function getSideErrorMessage(error: DiffError | null, side: DiffSide): string | null {
  if (!error) return null;
  if ((error.kind === "file" || error.kind === "parse") && error.side === side) return error.message;
  if (error.kind === "timeout" && error.stage === side) return error.message;
  return null;
}
```

**本文件需要实现的状态转换规则：**
- `text-changed` 和 `file-loaded` 只更新文本/文件名（手动编辑文本时清除该侧文件名）；不要清除单侧错误、运行时错误、状态、阶段、模型或节点上限。
- `started` 清除两侧错误和运行时错误，设置 `status: "running"`、`stage: "before"`，并保留之前的模型。
- `file-error` 只清除该侧的文本/文件名，只设置该侧的文件错误，同时保留另一侧错误和之前的模型。
- 多侧解析结果会原子地设置两侧错误槽，同时保留之前的模型；成功结果会原子地替换模型并清除全部错误。
- `diff-error`、`diff-timeout` 和 `parse-timeout` 不得被判定为触发旧结果提示；`parse-timeout` 归属受影响的一侧，但只有 `parse`/`file` 单侧错误才符合精确旧结果提示条件。
- `limit-exceeded` 清除可见结果和单侧错误，与当前行为保持一致。

**错误处理模式：** 每次事件都返回新的状态对象，绝不修改原 `state`。保持 Reducer 不依赖 React 和 DOM 导入，使 Node 24 可以直接导入测试。

**验证：** 为徽标文案、旧结果提示的可见性/文案、单侧错误查找和全局错误查找导出纯派生选择器，让 JSX 组件保持声明式，并让测试不依赖 DOM。

---

### `apps/www/src/features/diff/messages.ts`（工具，转换）

**类似实现：** `apps/www/src/features/diff/messages.ts`（集中管理文案和阶段标签）

**导入与阶段标签模式（第 1-17 行）：**
```typescript
import type { DiffComparisonState, DiffStage } from "./types";

export const getStageLabel = (stage: DiffStage | null): string => {
  if (stage === "before") return "Parsing Before JSON...";
  if (stage === "after") return "Parsing After JSON...";
  if (stage === "diff") return "Calculating differences...";
  return "Preparing comparison...";
};
```

**当前状态文本模式（第 19-39 行）：**
```typescript
export const getComparisonStatusText = (state: DiffComparisonState): string => {
  if (state.status === "running") return getStageLabel(state.stage);
  if (state.limit) return "Comparison failed: node limit exceeded.";
  if (state.error) {
    return state.model
      ? "Comparison failed. Previous valid result is still shown."
      : "Comparison failed.";
  }
  if (state.model) return "Comparison complete.";
  return "Enter JSON in both fields, then compare.";
};
```

**需要扩展的模式：** 把所有面向用户的文案保留在这里（如果属于逻辑选择器，也可以放在 `state.ts`）。新增以下纯辅助函数：
- 结果徽标文案/色调，按确定性优先级选择：`Node limit exceeded` > `Comparing` > `Invalid JSON` > `Failed` > `Ready`/`No differences` > `Idle`。
- 精确旧结果提示：`Last valid result (current input is invalid)`——仅当已有模型且至少一侧存在 `parse` 或 `file` 错误时显示。
- 无模型解析/文件失败标题：`No comparison result`；该状态下不显示说明正文。
- 保持现有阶段标签以及文件/运行时错误文案不变。

**验证：** 这些辅助函数必须保持为普通函数且不导入 JSX，以便 `apps/www/test/diff-state.test.mjs` 可以直接导入并断言。

---

### `apps/www/src/features/diff/diff.worker.ts`（服务，请求-响应）

**类似实现：** `apps/www/src/features/diff/diff.worker.ts`（Worker 注册与阶段协议）

**导入与作用域模式（第 1-9 行）：**
```typescript
import { compareJsonValues, parseStrictJson } from "jsoncrack-react/diff";
import type { DiffWorkerRequest, DiffWorkerResponse } from "./types";

interface DiffWorkerScope {
  onmessage: ((event: MessageEvent<DiffWorkerRequest>) => void) | null;
  postMessage: (message: DiffWorkerResponse) => void;
}

const scope = self as unknown as DiffWorkerScope;
```

**当前处理器模式（第 11-45 行）：**
```typescript
scope.onmessage = event => {
  const request = event.data;
  if (!request || request.type !== "compare") return;

  const beforeResult = parseStrictJson(request.beforeText);
  if (!beforeResult.ok) {
    scope.postMessage({ type: "parse-error", side: "before", message: beforeResult.error });
    return;
  }

  scope.postMessage({ type: "stage", stage: "after" });
  const afterResult = parseStrictJson(request.afterText);
  if (!afterResult.ok) {
    scope.postMessage({ type: "parse-error", side: "after", message: afterResult.error });
    return;
  }

  scope.postMessage({ type: "stage", stage: "diff" });
  try {
    const model = compareJsonValues(beforeResult.value, afterResult.value);
    scope.postMessage({ type: "result", model });
  } catch (error) {
    scope.postMessage({
      type: "diff-error",
      message: error instanceof Error ? error.message : "Unable to calculate differences.",
    });
  }
};
```

**要求的处理器模式（研究参考：`01-RESEARCH.md:368-416`）：**
- 导出纯请求处理器，例如 `handleDiffWorkerRequest(request, post)`，使 Node 测试无需 Worker 全局对象即可调用。
- 解析 Before，发送 `stage: after`，无论 Before 结果如何都继续解析 After，收集两侧错误，并且只有至少一侧失败时才发送一条多侧解析失败消息。
- 只有两侧解析都成功后才发送 `stage: diff`；在 `try/catch` 中运行 `compareJsonValues`；保留精确回退文案 `Unable to calculate differences.`。
- 用 `if (typeof self !== "undefined")` 保护模块级的 `self` 注册，避免在 Node 中导入时抛错。

**验证：** `jsoncrack-react/diff` 会解析到构建产物 `dist/diff.js`；运行 Worker 测试前先执行 `corepack pnpm --filter jsoncrack-react build`。

---

### `apps/www/src/features/diff/runtime.ts`（服务，事件驱动）

**类似实现：** `apps/www/src/features/diff/runtime.ts`（Worker 生命周期、计时器、取消与注入接缝）

**注入接缝模式（第 13-34 行）：**
```typescript
export interface DiffTimerApi {
  setTimeout: (handler: () => void, timeout: number) => unknown;
  clearTimeout: (handle: unknown) => void;
}

export interface DiffRuntimeOptions {
  createWorker?: () => DiffWorkerLike;
  timers?: DiffTimerApi;
  timeoutMs?: number;
}

export type DiffRuntimeOutcome =
  | { kind: "result"; model: DiffModel }
  | { kind: "parse-error"; side: DiffSide; message: string }
  | { kind: "timeout"; stage: DiffStage; message: string }
  | { kind: "diff-error"; message: string }
  | { kind: "cancelled" };
```

**阶段超时与只结算一次模式（第 44-54、79-131 行）：**
```typescript
const getTimeoutMessage = (stage: DiffStage): string => {
  if (stage === "before") return "Before JSON parsing timed out after 10 seconds.";
  if (stage === "after") return "After JSON parsing timed out after 10 seconds.";
  return "Diff calculation timed out after 10 seconds.";
};

const finish = (outcome: DiffRuntimeOutcome) => {
  if (settled) return;
  settled = true;
  clearTimer();
  worker.onmessage = null;
  worker.onerror = null;
  worker.terminate();
  resolve(outcome);
};

worker.onmessage = event => {
  if (settled) return;
  const response = event.data;
  if (response.type === "stage") {
    armTimeout(response.stage);
    return;
  }
  if (response.type === "result") {
    finish({ kind: "result", model: response.model });
    return;
  }
  if (response.type === "parse-error") {
    finish({ kind: "parse-error", side: response.side, message: response.message });
    return;
  }
  finish({ kind: "diff-error", message: response.message });
};
```

**需要扩展的模式：** 在 `DiffRuntimeOptions` 中增加注入的 `onStage?: (stage: DiffSide | "diff") => void` 回调；收到 `stage` 消息时调用它，并立即重新启动看门狗。扩展解析结果使其携带两侧信息，并把超时/取消/只结算一次的所有权保留在本模块中。

**错误处理模式（第 67-77、133-149 行）：** Worker 创建失败、Worker `onerror` 和 `postMessage` 失败都解析为 `{ kind: "diff-error", message }`，绝不 reject Promise。取消解析为 `{ kind: "cancelled" }`，并且通过 `settled` 保护忽略迟到消息。

**验证：** `runDiffComparison` 接受 `createWorker`、`timers` 和 `timeoutMs`，因此测试必须使用假 Worker 和假时钟，而不是真实 Worker 或真实等待时间。

---

### `apps/www/src/features/diff/useDiffComparison.ts`（Hook，请求-响应）

**类似实现：** `apps/www/src/features/diff/useDiffComparison.ts`（Reducer 分发 + Worker 生命周期）

**导入模式（第 1-6 行）：**
```typescript
import React from "react";
import { mapDiffToGraph } from "jsoncrack-react/diff";
import { runDiffComparison } from "./runtime";
import type { DiffRuntimeRun } from "./runtime";
import { diffComparisonReducer, initialDiffComparisonState } from "./state";
import type { DiffSide } from "./types";
```

**文件校验/读取模式（第 8、29-62 行）：**
```typescript
const isJsonFile = (file: File): boolean => file.name.toLowerCase().endsWith(".json");

if (!isJsonFile(file)) {
  dispatch({
    type: "file-error",
    side,
    message: "Only .json files are supported. Choose a local JSON file.",
  });
  return;
}

try {
  const text = await file.text();
  if (fileReadIdRef.current[side] !== readId) return;
  dispatch({ type: "file-loaded", side, name: file.name, text });
} catch {
  if (fileReadIdRef.current[side] !== readId) return;
  dispatch({
    type: "file-error",
    side,
    message: "The selected file could not be read. Please choose the file again.",
  });
}
```

**Compare 生命周期模式（第 64-114 行）：**
```typescript
const compare = React.useCallback(async () => {
  if (isRunning) return;
  runIdRef.current += 1;
  const runId = runIdRef.current;
  activeRunRef.current?.cancel();
  dispatch({ type: "started" });

  const run = runDiffComparison(state.beforeText, state.afterText);
  activeRunRef.current = run;
  const outcome = await run.promise;
  if (runIdRef.current !== runId) return;
  activeRunRef.current = null;

  // Map outcome to reducer actions; preserve the full-graph node-limit check.
  const fullGraph = mapDiffToGraph(outcome.model);
  if (fullGraph.nodes.length > maxRenderableNodes) {
    dispatch({ type: "limit-exceeded", nodeCount: fullGraph.nodes.length, limit: maxRenderableNodes });
    return;
  }
  dispatch({ type: "succeeded", model: outcome.model });
}, [isRunning, maxRenderableNodes, state.afterText, state.beforeText]);
```

**需要扩展的模式：**
- 把 `onStage` 传入 `runDiffComparison`，并且只在 `runIdRef.current === runId` 时分发 `stage-changed`。
- 用一次 dispatch 处理多侧解析结果；保留当前运行和文件读取的序号保护。
- 保持当前做法：在过滤前先对 `mapDiffToGraph(outcome.model)` 执行节点上限检查。

**验证：** 输入编辑和文件读取绝不调用 `compare`；在 Compare 动作显式调用 `runDiffComparison` 之前，Hook 只分发输入事件。

---

### `apps/www/src/features/diff/DiffPage.tsx`（组件，请求-响应）

**类似实现：** `apps/www/src/features/diff/DiffPage.tsx`（页面组装与表单提交）

**导入模式（第 1-20 行）：**
```typescript
import React from "react";
import Head from "next/head";
import { Button } from "@mantine/core";
import { SUPPORTED_LIMIT } from "../../constants/graph";
import PageLayout from "../../layout/PageLayout";
import { DiffInputPanel } from "./DiffInputPanel";
import { DiffResult } from "./DiffResult";
import { getComparisonStatusText } from "./messages";
import { getSideErrorMessage } from "./state";
import { useDiffComparison } from "./useDiffComparison";
```

**提交与状态接线模式（第 22-29 行）：**
```typescript
export const DiffPage = () => {
  const maxRenderableNodes = Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500;
  const { state, isRunning, setText, selectFile, compare } = useDiffComparison(maxRenderableNodes);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void compare();
  };
```

**单侧输入接线（第 57-82 行）：**
```tsx
<DiffInputPanel
  side="before"
  label="Before"
  hint="Original JSON"
  value={state.beforeText}
  fileName={state.beforeFileName}
  errorMessage={getSideErrorMessage(state.error, "before")}
  disabled={isRunning}
  onChange={value => setText("before", value)}
  onSelectFile={file => void selectFile("before", file)}
/>
```

**结果区域组装（第 108-115 行）：**
```tsx
<DiffResult
  model={state.model}
  status={state.status}
  stage={state.stage}
  error={state.error}
  limit={state.limit}
  maxRenderableNodes={maxRenderableNodes}
/>
```

**需要扩展的模式：**
- 在 `DiffPage`（或比较 Hook）中持有 `viewMode`（`"canvas" | "tree"`）、`onlyChanges`（默认 `true`）和 `resetViewportToken`。
- 在 Compare 处理函数中，同步把视图重置为 Canvas、把 Only changes 重置为 On，并在开始比较之前/同时递增视口令牌。
- 把受控的视图/过滤值、对应的 setter 和令牌传给 `DiffResult`；分别传入两侧错误，使两个错误都能渲染。
- 保留现有 `Button` 的 loading/disabled 状态和 `StatusText` 实时区域接线。

**验证：** `handleSubmit` 是比较和重置的唯一触发点。不要在 `succeeded`、`parse-errors` 或 `diff-error` 时重置视图/过滤；运行期间用户的选择必须保留到下一次点击 Compare。

---

### `apps/www/src/features/diff/DiffInputPanel.tsx`（组件，请求-响应）

**类似实现：** `apps/www/src/features/diff/DiffInputPanel.tsx`（带单侧错误区域的受控侧面板）

**属性与文件输入模式（第 19-49、58-74 行）：**
```tsx
interface DiffInputPanelProps {
  side: DiffSide;
  label: string;
  hint: string;
  value: string;
  fileName: string | null;
  errorMessage: string | null;
  disabled: boolean;
  onChange: (value: string) => void;
  onSelectFile: (file: File) => void;
}

<VisuallyHiddenFileInput
  type="file"
  accept=".json,application/json"
  aria-label={`Choose ${label} JSON file`}
  data-testid={`${side}-file-input`}
  disabled={disabled}
  onChange={handleFileChange}
/>
```

**当前文本域/错误模式（第 76-92 行）：**
```tsx
<JsonTextarea
  id={`${side}-json`}
  aria-label={`${label} JSON input`}
  data-testid={`${side}-input`}
  value={value}
  placeholder={`Paste ${label} JSON here...`}
  spellCheck={false}
  disabled={disabled}
  onChange={event => onChange(event.currentTarget.value)}
/>

{errorMessage ? (
  <FieldError role="alert" data-testid={`${side}-error`}>
    <ErrorTitle>{label} input error</ErrorTitle>
    <span>{errorMessage}</span>
  </FieldError>
) : null}
```

**要求的 ARIA 关联（研究参考：`01-RESEARCH.md:571-598`）：**
```tsx
const errorId = `${side}-error`;

<JsonTextarea
  aria-invalid={errorMessage ? true : undefined}
  aria-describedby={errorMessage ? errorId : undefined}
  ...
/>

{errorMessage ? (
  <FieldError id={errorId} role="alert" data-testid={`${side}-error`}>
    <ErrorTitle>{label} input error</ErrorTitle>
    <span>{errorMessage}</span>
    {errorKind === "parse" ? <span>Fix this input and select Compare again.</span> : null}
  </FieldError>
) : null}
```

**需要扩展的模式：** 通过 props 接收单侧错误对象或 `errorKind`，让解析错误显示恢复提示，而文件错误只显示其精确、可操作的错误消息。保持两侧各自的 `role="alert"` 和测试 id 相互独立；绝不把 Before/After 错误合并到一个 alert 中。

**验证：** `accept=".json,application/json"` 只用于 UI 引导；Hook 仍必须强制校验 `.json` 扩展名和读取失败行为。保留浏览器检查使用的 `data-testid` 钩子。

---

### `apps/www/src/features/diff/DiffResult.tsx`（组件，请求-响应）

**类似实现：** `apps/www/src/features/diff/DiffResult.tsx`（结果状态矩阵与视图/过滤 UI）

**导入模式（第 1-38 行）：**
```tsx
import React from "react";
import dynamic from "next/dynamic";
import { Loader } from "@mantine/core";
import type { DiffModel } from "jsoncrack-react";
import { DiffLegend } from "./DiffLegend";
import { DiffLimitExceeded } from "./DiffLimitExceeded";
import { DiffSummary } from "./DiffSummary";
import { DiffTreeView } from "./DiffTreeView";
import { getStageLabel } from "./messages";
import { getGlobalErrorMessage, getSideErrorMessage } from "./state";
...
const DiffGraph = dynamic(() => import("./DiffGraphClient"), {
  ssr: false,
  loading: () => <CanvasPlaceholder>Loading diff graph...</CanvasPlaceholder>,
});
```

**当前徽标与本地状态模式（第 49-85 行）：**
```tsx
const getBadge = (model, status, error, limit) => {
  if (limit) return { label: "Node limit exceeded", tone: "error" };
  if (status === "running") return { label: "Comparing", tone: "running" };
  if (error) return { label: "Failed", tone: "error" };
  if (model) {
    return {
      label: model.summary.total === 0 ? "No differences" : "Ready",
      tone: "success",
    };
  }
  return { label: "Idle", tone: "idle" };
};

const [viewMode, setViewMode] = React.useState<"canvas" | "tree">("canvas");
const [onlyChanges, setOnlyChanges] = React.useState(true);
```

**当前模型/旧结果/错误渲染模式（第 99-115、154-180 行）：**
```tsx
{limit ? (
  <DiffLimitExceeded nodeCount={limit.nodeCount} limit={limit.limit} />
) : model ? (
  <>
    {error ? (
      <StaleNotice role="status" data-testid="stale-result-notice">
        {sideError
          ? `${sideError.side} input has an error. Showing the previous valid comparison.`
          : "The latest comparison failed. Showing the previous valid comparison."}
      </StaleNotice>
    ) : null}
    {globalError ? (
      <FieldError role="alert" data-testid="diff-error">
        <strong>Comparison error</strong>
        <span>{globalError}</span>
      </FieldError>
    ) : null}
    <ResultToolbar>...</ResultToolbar>
    <DiffSummary summary={model.summary} />
    <DiffLegend />
    ...
  </>
) : ...}
```

**要求的展示模式：**
- 移除组件内部的 `viewMode`/`onlyChanges`；从 `DiffPage` 接收受控值和 setter。
- 导入/扩展纯徽标和旧结果提示选择器；解析/文件失败显示 `Invalid JSON`，运行时/超时失败显示 `Failed`。仅在已有模型且某侧存在 parse/file 错误时显示精确旧结果提示。
- 运行时/全局错误保持可见，但不显示旧结果提示；超时和节点上限行为按规格保留。
- 没有模型且当前失败是单侧 parse/file 错误时，只渲染 `No comparison result` 标题，不显示说明正文。
- 通过 `CanvasFrame`/`DiffGraph` props 重置/居中画布视口：持有 `onViewportCreate` 返回的 `ViewPort`，查询 `.jsoncrack-canvas`，并在 Compare 重置令牌变化时调用 `viewport.updateContainerSize()` 和 `viewport.camera?.centerFitElementIntoView(canvas)`。不要在 `next/dynamic` 组件上挂 ref，也不要重新挂载 `DiffGraph`。

**视口类似实现**（`packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136`、`DiffGraph.tsx:24-26,73-75`）：
```tsx
const centerView = React.useCallback(() => {
  const nextViewPort = viewPort;
  nextViewPort?.updateContainerSize();
  const canvas = containerRef.current?.querySelector(".jsoncrack-canvas") as HTMLElement | null;
  if (canvas) nextViewPort?.camera?.centerFitElementIntoView(canvas);
}, [viewPort]);

// DiffGraph already accepts and forwards onViewportCreate.
<JSONCrack onViewportCreate={onViewportCreate} ... />
```

**验证：** 为浏览器回归保留现有 `data-testid` 值（`diff-result-badge`、`stale-result-notice`、`diff-error`、`diff-graph`、`diff-view-canvas`、`diff-view-tree`、`only-changes-toggle` 等）不变。

---

### `apps/www/src/features/diff/styles.ts`（配置，转换——条件性）

**类似实现：** `apps/www/src/features/diff/styles.ts`（现有 diff 视觉基础组件）

**现有错误/头部样式（第 196-212、238-278 行）：**
```typescript
export const FieldError = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 12px;
  border: 1px solid #fecaca;
  border-radius: 9px;
  background: #fff5f5;
  color: #991b1b;
  font-size: 13px;
  line-height: 1.45;
  word-break: break-word;
`;

export const ResultHeader = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #edf0f3;
  background: #fbfcfd;
`;

export const StatusBadge = styled.span`
  padding: 4px 10px;
  border-radius: 999px;
  background: #eef2f7;
  color: #374151;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
`;
```

**现有旧结果/布局样式（第 288-295、601-634 行）：**
```typescript
export const ResultToolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
`;

export const CanvasFrame = styled.div`
  width: 100%;
  height: clamp(420px, 62vh, 720px);
  min-height: 420px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f7f7f7;
  @media only screen and (max-width: 768px) {
    height: 440px;
    min-height: 440px;
  }
`;

export const StaleNotice = styled.div`
  padding: 10px 12px;
  border: 1px solid #fde68a;
  border-radius: 9px;
  background: #fffbeb;
  color: #92400e;
  font-size: 13px;
  line-height: 1.45;
`;
```

**条件性修改模式：** 复用现有 `FieldError`、`StaleNotice`、`ResultToolbar`、`CanvasFrame` 和颜色 token；不要引入新的设计系统组件。如果 360px 回归中长徽标/标题发生碰撞，就为 `ResultHeader`/`StatusBadge` 增加响应式换行（例如 `flex-wrap: wrap`，并在移动端断点允许徽标文字换行），同时保留当前 4px 间距体系和 440px 移动端画布高度。

**验证：** UI 契约要求错误/状态语义不能只依赖颜色；保持文本标签和符号不变。使用 `nested-*` 和非法/合法夹具验证 360px 下没有横向溢出。

---

### `apps/www/test/diff-state.test.mjs`（测试，事件驱动）

**类似实现：** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,31-54,374-417`

**导入与夹具辅助函数模式（第 1-17 行）：**
```js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const fixturesDir = fileURLToPath(new URL("../../../docs/specs/fixtures/", import.meta.url));

function readFixture(name) {
  return readFileSync(`${fixturesDir}${name}`, "utf8");
}
```

**测试风格（第 31-54 行）：**
```js
test("same, whitespace-only, and key-order-only inputs produce zero differences", () => {
  for (const afterName of ["same.json", "whitespace-after.json", "key-order-after.json"]) {
    const { model } = diffFixtures("same.json", afterName);
    assert.deepEqual(model.summary, { added: 0, removed: 0, changed: 0, typeChanged: 0, total: 0 });
  }
});
```

**失败断言风格（第 396-417 行）：** 断言 `ok === false`、错误种类/所属侧，以及没有部分输出。对于状态测试，断言可辨识的单侧错误、保留的模型，以及派生出的提示/徽标值。

**需遵循的模式：**
- 直接从 `../src/features/diff/state.ts` 导入 `diffComparisonReducer`、`initialDiffComparisonState` 和纯选择器（Node 24 类型剥离；不使用 JSX）。
- 只使用 `node:test` + `node:assert/strict`；不引入第三方测试依赖。
- 覆盖输入编辑时保留错误/模型、`started` 清除错误但保留模型、双侧解析错误、独立文件错误、恢复、旧结果提示可见性条件、徽标/文案条件、节点上限清除，以及超时/diff-error 不显示旧结果提示的行为。

---

### `apps/www/test/diff-runtime.test.mjs`（测试，事件驱动）

**类似实现：** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17` + `apps/www/src/features/diff/runtime.ts:13-34,56-157`

**需要使用的注入接缝：**
```typescript
export interface DiffRuntimeOptions {
  createWorker?: () => DiffWorkerLike;
  timers?: DiffTimerApi;
  timeoutMs?: number;
}
```

**需遵循的模式：**
- 从 `../src/features/diff/runtime.ts` 导入 `runDiffComparison`，并使用假 `DiffWorkerLike` 加测试局部的假 `DiffTimerApi`；绝不创建真实 Worker 或等待真实时间。
- 断言阶段回调和消息按顺序转发，并断言每个阶段都会重新启动 10 秒看门狗。
- 对 Before、After 和 Diff 阶段，把假时间推进到 `9_999`（仍处于等待状态）和 `10_000`（精确超时变体/文案）。
- 覆盖多侧解析结果、Worker 启动失败、`postMessage` 失败、`onerror`、取消，以及结算后忽略迟到消息。
- 断言 `runtime.ts:44-54` 中的精确超时文案：`Before JSON parsing timed out after 10 seconds.`、`After JSON parsing timed out after 10 seconds.` 和 `Diff calculation timed out after 10 seconds.`。

---

### `apps/www/test/diff-worker.test.mjs`（测试，请求-响应）

**类似实现：** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417` + `apps/www/src/features/diff/diff.worker.ts:11-45`

**需遵循的模式：**
- 从 `../src/features/diff/diff.worker.ts` 导入导出的纯处理器；导入时该处理器不得依赖 `self` 全局对象。
- 提供假的 `post` 收集器，并断言 Before/After 各自独立的解析错误、阶段顺序（解析都合法时为 `after` 然后 `diff`）、成功的模型输出，以及 `diff-error` 回退。
- 使用严格 JSON 夹具，断言两侧都非法时产生两个错误、只有一侧非法时只产生该侧错误、失败时不发送部分模型。
- 由于 Worker 导入 `jsoncrack-react/diff`，运行该测试前先执行 `corepack pnpm --filter jsoncrack-react build`。

---

## 共享模式（Shared Patterns）

### 状态/错误契约

**来源：** `apps/www/src/features/diff/types.ts:6-41`、`state.ts:53-195`、`runtime.ts:24-34`、`diff.worker.ts:18-43`

**适用于：** Worker、运行时、Reducer、Hook 和 UI。

- Worker 消息、运行时结果、单侧错误和运行时/全局错误都使用可辨识联合。
- 所有模块共享同一份阶段名称（`before`、`after`、`diff`）和错误变体的事实来源。
- 解析/文件/运行时失败时保留之前的 `model`，但节点上限例外，它清除可见结果。

### 编辑与 Compare 的时机边界

**来源：** `apps/www/src/features/diff/state.ts:58-106`、`useDiffComparison.ts:25-62`、`DiffPage.tsx:26-29`

**适用于：** 输入处理函数、文件选择、Reducer 和 Compare 控件。

- 编辑文本或选择合法的 `.json` 文件只更新文本/文件名；绝不解析、比较或清除已有错误。
- 只有 Compare 开始这一状态转换会清除旧单侧/运行时错误和旧结果提示，同时保留之前的模型。
- `isRunning` 期间，Compare、两个输入框和文件选择器均禁用；视图/过滤控件保持可用。

### 纯展示选择器

**来源：** `apps/www/src/features/diff/messages.ts:3-39`、`state.ts:169-195`

**适用于：** `DiffPage.tsx`、`DiffResult.tsx` 和 `diff-state.test.mjs`。

- 徽标文案/色调、旧结果提示可见性/文案、单侧错误查找和全局错误查找都保持为 JSX 之外的纯函数，以便 Node 24 直接测试。
- 精确文案 `Last valid result (current input is invalid)` 和 `No comparison result` 必须来自单一辅助函数；不要在 JSX 中重复字面量。
- 仅当 `model !== null` 且至少一侧存在 `parse` 或 `file` 错误时才显示旧结果提示；运行时错误、超时和节点上限失败绝不触发该提示。

### 无障碍与文案

**来源：** `apps/www/src/features/diff/DiffInputPanel.tsx:58-92`、`DiffPage.tsx:85-105`、`apps/www/src/features/diff/messages.ts:3-17`

**适用于：** 两个输入面板和结果区域。

- 每侧错误使用稳定 id（`before-error` / `after-error`）、`role="alert"`，并在对应文本域上设置匹配的 `aria-invalid` / `aria-describedby`。
- 状态文本保持 `aria-live="polite"`，旧结果提示保持 `role="status"`。
- 按规格保留精确的阶段标签、文件错误句子、徽标文案和解析恢复提示；解析器消息按纯文本渲染，绝不作为 HTML 渲染。

### 本地 Worker 边界与隐私

**来源：** `apps/www/src/features/diff/runtime.ts:41-42,142-149`、`useDiffComparison.ts:8,45-58`

**适用于：** 所有比较执行和文件选择。

- 继续只在本地 Worker 中解析和比较差异；测试使用注入接缝。
- 在本地使用 `File.text()` 并校验 `.json` 扩展名；不添加网络请求、分析上报、存储或服务端委托。
- 保留 10 秒阶段看门狗和只结算一次的取消行为。

### 不重新挂载的视口重置

**来源：** `packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136,396-400`、`packages/jsoncrack-react/src/components/DiffGraph.tsx:24-26,73-75`

**适用于：** `DiffPage.tsx`、`DiffResult.tsx` 和画布分支。

- 通过 `DiffGraph` 透传 `onViewportCreate` 并保留返回的 `ViewPort`；通过 `updateContainerSize()` + `camera.centerFitElementIntoView(.jsoncrack-canvas)` 重置。
- 绝不依赖 `next/dynamic` 组件的 ref，也绝不在 Compare 开始时重新挂载 `DiffGraph`；运行期间用户的平移/缩放以及视图/过滤变更必须在新结果到达后继续保留。
- 如果浏览器回归发现 `centerOnLayout` 在布局大幅变化后再次自动适配（研究开放问题 1），就增加一个范围很窄的一次性抑制，而不是重新挂载。

### Node 24 测试接缝

**来源：** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417`、`apps/www/src/features/diff/runtime.ts:13-34`

**适用于：** 三个新增的 `apps/www/test/*.test.mjs` 文件。

- 使用内置 `node:test` + `node:assert/strict`、ESM `.mjs`、直接导入 `.ts` 以利用 Node 24 类型剥离，并通过 `jsoncrack-react` 构建产物进行 Worker 导入。
- 优先使用假 Worker/假时钟和返回的可辨识联合；不添加测试框架。
- 把测试放在 `apps/www/test/` 下，位于 Next 源码包含范围和 `apps/www` lint 目标之外（`apps/www/tsconfig.json:26-29`、`apps/www/package.json:11-12`）。

---

## 复用 / 不修改边界

| 路径 | 决定 | 原因 |
|---|---|---|
| `packages/jsoncrack-react/src/diff/*` | 不修改 | 共享解析/比较/图映射已经通过现有模型测试和 `check-diff.ts`。 |
| `apps/www/src/features/diff/DiffGraphClient.tsx` | 不修改 | 现有动态包装（第 1-3 行）已经足够；从 `DiffResult` 传入 `onViewportCreate`，不要依赖动态组件的 ref。 |
| `packages/jsoncrack-react/src/components/DiffGraph.tsx` | 不修改 | 已经暴露并转发 `onViewportCreate`（第 24-26、73-75 行）。 |
| `packages/jsoncrack-react/src/JSONCrackComponent.tsx` | 基线不修改 | 已经实现 `centerView` 和视口创建（第 128-136、396-400 行）；只有浏览器回归证实开放问题 1 时，才考虑增加范围很窄的自动适配调整。 |
| `apps/www/src/features/diff/DiffSummary.tsx`、`DiffLegend.tsx`、`DiffTreeView.tsx`、`DiffLimitExceeded.tsx`、`palette.ts` | 原样复用 | 现有渲染/图例/树/节点上限/调色板基础能力已经符合 UI 契约。 |
| `/editor` 路由和 `useFile`/`useJson` 链路 | 仅回归 | 阶段范围明确要求保持单 JSON 编辑器流程和零存储行为不变。 |

## 未找到类似实现

无。新的 `apps/www/test/` 目录没有应用层测试先例，但其测试语法在 `packages/jsoncrack-react/test/diff-model.test.mjs` 中有直接的角色匹配类似实现；不需要第三方测试框架。

## 元数据（Metadata）

**类似实现搜索范围：** `apps/www/src/features/diff/`、`apps/www/src/features/editor/views/GraphView/`、`packages/jsoncrack-react/src/diff/`、`packages/jsoncrack-react/src/components/`、`packages/jsoncrack-react/test/`、`packages/jsoncrack-react/scripts/`
**扫描文件数：** 23 个源代码/测试文件
**受跟踪源码门禁：** 所有命名的类似实现路径都已通过 `git ls-files` 验证；没有引用被 gitignore 忽略的镜像路径。
**模式提取日期：** 2026-12-27
