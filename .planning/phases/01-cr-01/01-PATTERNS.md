# Phase 1: CR-01 行为修复与测试覆盖 - Pattern Map

**Mapped:** 2026-12-27
**Files analyzed:** 13 (10 in-place source/style touchpoints + 3 new test files)
**Analogs found:** 13 / 13

> Scope note: `apps/www/src/features/diff/styles.ts` is included as a conditional in-place touchpoint because the UI contract requires 360px title/badge wrapping; all other planned production changes stay inside the existing diff feature and do not change the shared diff package, graph renderer, or `/editor`.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `apps/www/src/features/diff/types.ts` | model | request-response | `apps/www/src/features/diff/types.ts:6-41` | exact (in-place) |
| `apps/www/src/features/diff/state.ts` | store | event-driven | `apps/www/src/features/diff/state.ts:4-195` | exact (in-place) |
| `apps/www/src/features/diff/messages.ts` | utility | transform | `apps/www/src/features/diff/messages.ts:3-39` | exact (in-place) |
| `apps/www/src/features/diff/diff.worker.ts` | service | request-response | `apps/www/src/features/diff/diff.worker.ts:11-45` | exact (in-place) |
| `apps/www/src/features/diff/runtime.ts` | service | event-driven | `apps/www/src/features/diff/runtime.ts:13-157` | exact (in-place) |
| `apps/www/src/features/diff/useDiffComparison.ts` | hook | request-response | `apps/www/src/features/diff/useDiffComparison.ts:10-122` | exact (in-place) |
| `apps/www/src/features/diff/DiffPage.tsx` | component | request-response | `apps/www/src/features/diff/DiffPage.tsx:22-119` | exact (in-place) |
| `apps/www/src/features/diff/DiffInputPanel.tsx` | component | request-response | `apps/www/src/features/diff/DiffInputPanel.tsx:31-95` | exact (in-place) |
| `apps/www/src/features/diff/DiffResult.tsx` | component | request-response | `apps/www/src/features/diff/DiffResult.tsx:49-215`; viewport analog `packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136` | exact + role-match (viewport) |
| `apps/www/src/features/diff/styles.ts` | config | transform | `apps/www/src/features/diff/styles.ts:196-295,601-676` | exact (in-place, conditional) |
| `apps/www/test/diff-state.test.mjs` | test | event-driven | `packages/jsoncrack-react/test/diff-model.test.mjs:1-55,374-417` | role-match |
| `apps/www/test/diff-runtime.test.mjs` | test | event-driven | `packages/jsoncrack-react/test/diff-model.test.mjs:1-17`; seam analog `apps/www/src/features/diff/runtime.ts:13-34,56-157` | role-match |
| `apps/www/test/diff-worker.test.mjs` | test | request-response | `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417`; handler analog `apps/www/src/features/diff/diff.worker.ts:11-45` | role-match |

## Pattern Assignments

### `apps/www/src/features/diff/types.ts` (model, request-response)

**Analog:** `apps/www/src/features/diff/types.ts` (current discriminated-union contracts)

**Imports pattern** (lines 1-4):
```typescript
import type { DiffModel } from "jsoncrack-react";

export type DiffSide = "before" | "after";
export type DiffStage = DiffSide | "diff";
```

**Core contract pattern** (lines 6-16, 18-22, 31-41):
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

**Target shape to preserve semantics** (research reference: `01-RESEARCH.md:417-489`):
- Replace the single-side `parse-error` worker response with a multi-side parse outcome (`errors: Partial<Record<DiffSide, string>>`) so both Before and After can report independently.
- Replace the single `error: DiffError | null` state slot with independent per-side errors plus a separate runtime/global error slot. Keep `DiffModel`, `DiffStage`, `DiffNodeLimit`, and `DiffComparisonStatus` naming conventions.
- Keep all message/action variants discriminated by `type` or `kind`, matching the existing downstream switches in `state.ts` and `runtime.ts`.

**Error handling pattern:** Every failure is represented as data in a union, never thrown across module boundaries. The worker, runtime, reducer, and UI all switch on the same variant names; keep those names synchronized.

**Validation:** TypeScript strict mode is enabled in `apps/www/tsconfig.json`; prefer exhaustive handling in `state.ts`, `runtime.ts`, and the worker over ad hoc error objects.

---

### `apps/www/src/features/diff/state.ts` (store, event-driven)

**Analog:** `apps/www/src/features/diff/state.ts` (pure reducer and selectors)

**Imports and initial-state pattern** (lines 1-27):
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

**Reducer pattern** (lines 53-114, 148-166):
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

**Selector pattern** (lines 169-195):
```typescript
export function getSideErrorMessage(error: DiffError | null, side: DiffSide): string | null {
  if (!error) return null;
  if ((error.kind === "file" || error.kind === "parse") && error.side === side) return error.message;
  if (error.kind === "timeout" && error.stage === side) return error.message;
  return null;
}
```

**Required transition rules to implement in this file:**
- `text-changed` and `file-loaded` only update text/name (and clear that side's filename on text edit); do not clear side errors, runtime errors, status, stage, model, or limit.
- `started` clears both side errors and the runtime error, sets `status: "running"` and `stage: "before"`, and preserves the previous model.
- `file-error` clears only that side's text/name, sets only that side's file error, preserves the other side's error and the previous model.
- A multi-side parse outcome atomically sets both side error slots while preserving the previous model; a successful outcome atomically replaces the model and clears all errors.
- `diff-error`, `diff-timeout`, and `parse-timeout` must not be classified as a stale-result notice trigger; `parse-timeout` belongs to the affected side, but only `parse`/`file` side errors qualify for the exact stale notice.
- `limit-exceeded` clears visible results and side errors, as it does today.

**Error handling pattern:** Return a new state object for every event; never mutate `state`. Keep the reducer free of React and DOM imports so Node 24 can import it directly.

**Validation:** Export pure derived selectors for badge label, stale-notice visibility/text, side error lookup, and global error lookup so JSX components stay declarative and tests avoid DOM dependencies.

---

### `apps/www/src/features/diff/messages.ts` (utility, transform)

**Analog:** `apps/www/src/features/diff/messages.ts` (centralized copy and stage labels)

**Imports and stage-label pattern** (lines 1-17):
```typescript
import type { DiffComparisonState, DiffStage } from "./types";

export const getStageLabel = (stage: DiffStage | null): string => {
  if (stage === "before") return "Parsing Before JSON...";
  if (stage === "after") return "Parsing After JSON...";
  if (stage === "diff") return "Calculating differences...";
  return "Preparing comparison...";
};
```

**Current status-text pattern** (lines 19-39):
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

**Pattern to extend:** Keep all user-facing copy here (or in `state.ts` when it is a logical selector). Add pure helpers for:
- Result badge label/tone with deterministic priority: `Node limit exceeded` > `Comparing` > `Invalid JSON` > `Failed` > `Ready`/`No differences` > `Idle`.
- Exact stale notice: `Last valid result (current input is invalid)` — only when a model exists and at least one side has a `parse` or `file` error.
- No-model parse/file failure title: `No comparison result`; omit body text in that state.
- Keep existing stage labels and file/runtime error copy unchanged.

**Validation:** These helpers must remain plain functions with no JSX imports so `apps/www/test/diff-state.test.mjs` can import and assert them directly.

---

### `apps/www/src/features/diff/diff.worker.ts` (service, request-response)

**Analog:** `apps/www/src/features/diff/diff.worker.ts` (worker registration and stage protocol)

**Imports and scope pattern** (lines 1-9):
```typescript
import { compareJsonValues, parseStrictJson } from "jsoncrack-react/diff";
import type { DiffWorkerRequest, DiffWorkerResponse } from "./types";

interface DiffWorkerScope {
  onmessage: ((event: MessageEvent<DiffWorkerRequest>) => void) | null;
  postMessage: (message: DiffWorkerResponse) => void;
}

const scope = self as unknown as DiffWorkerScope;
```

**Current handler pattern** (lines 11-45):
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

**Required handler pattern** (research reference: `01-RESEARCH.md:368-416`):
- Export a pure request handler such as `handleDiffWorkerRequest(request, post)` that can be called by Node tests without a Worker global.
- Parse Before, post stage `after`, parse After regardless of the Before result, collect both errors, and post one multi-side parse failure only when at least one side failed.
- Post stage `diff` only after both parses succeed; run `compareJsonValues` inside `try/catch`; preserve the exact fallback `Unable to calculate differences.`.
- Guard module-level `self` registration with `if (typeof self !== "undefined")` so importing the module in Node does not throw.

**Validation:** `jsoncrack-react/diff` resolves to the built `dist/diff.js`; run `corepack pnpm --filter jsoncrack-react build` before worker tests.

---

### `apps/www/src/features/diff/runtime.ts` (service, event-driven)

**Analog:** `apps/www/src/features/diff/runtime.ts` (worker lifecycle, timers, cancellation, injected seams)

**Injection-seam pattern** (lines 13-34):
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

**Stage timeout and settle-once pattern** (lines 44-54, 79-131):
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

**Pattern to extend:** Add an injected `onStage?: (stage: DiffSide | "diff") => void` callback to `DiffRuntimeOptions`; call it when a `stage` message arrives and immediately re-arm the watchdog. Extend the parse outcome to carry both sides and keep timeout/cancel/settle-once ownership in this module.

**Error handling pattern** (lines 67-77, 133-149): worker creation failure, worker `onerror`, and `postMessage` failure all resolve to `{ kind: "diff-error", message }`; never reject the promise. Cancellation resolves `{ kind: "cancelled" }` and late messages are ignored via the `settled` guard.

**Validation:** `runDiffComparison` accepts `createWorker`, `timers`, and `timeoutMs`, so tests must use a fake worker and fake clock instead of real workers or wall time.

---

### `apps/www/src/features/diff/useDiffComparison.ts` (hook, request-response)

**Analog:** `apps/www/src/features/diff/useDiffComparison.ts` (reducer dispatch + worker lifecycle)

**Imports pattern** (lines 1-6):
```typescript
import React from "react";
import { mapDiffToGraph } from "jsoncrack-react/diff";
import { runDiffComparison } from "./runtime";
import type { DiffRuntimeRun } from "./runtime";
import { diffComparisonReducer, initialDiffComparisonState } from "./state";
import type { DiffSide } from "./types";
```

**File validation/read pattern** (lines 8, 29-62):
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

**Compare lifecycle pattern** (lines 64-114):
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

**Pattern to extend:**
- Pass `onStage` into `runDiffComparison`, and dispatch `stage-changed` only while `runIdRef.current === runId`.
- Handle the multi-side parse outcome in one dispatch; preserve the active-run and file-read sequence guards.
- Keep the node-limit check on `mapDiffToGraph(outcome.model)` before filtering, as it is today.

**Validation:** Input edits and file reads never call `compare`; the hook only dispatches input events until the Compare action explicitly invokes `runDiffComparison`.

---

### `apps/www/src/features/diff/DiffPage.tsx` (component, request-response)

**Analog:** `apps/www/src/features/diff/DiffPage.tsx` (page composition and form submit)

**Imports pattern** (lines 1-20):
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

**Submit and state wiring pattern** (lines 22-29):
```typescript
export const DiffPage = () => {
  const maxRenderableNodes = Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500;
  const { state, isRunning, setText, selectFile, compare } = useDiffComparison(maxRenderableNodes);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void compare();
  };
```

**Per-side input wiring** (lines 57-82):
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

**Result composition** (lines 108-115):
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

**Pattern to extend:**
- Own `viewMode` (`"canvas" | "tree"`), `onlyChanges` (default `true`), and a `resetViewportToken` in `DiffPage` (or the comparison hook).
- In the Compare handler, synchronously reset view to Canvas, Only changes to On, and increment the viewport token before/while starting the comparison.
- Pass controlled view/filter values, their setters, and the token to `DiffResult`; pass the two side errors separately so both can render.
- Keep the existing `Button` loading/disabled state and `StatusText` live-region wiring.

**Validation:** `handleSubmit` is the sole trigger for Compare/reset. Do not reset view/filter on `succeeded`, `parse-errors`, or `diff-error`; in-run user choices must survive until the next Compare click.

---

### `apps/www/src/features/diff/DiffInputPanel.tsx` (component, request-response)

**Analog:** `apps/www/src/features/diff/DiffInputPanel.tsx` (controlled side panel with per-side error region)

**Props and file-input pattern** (lines 19-49, 58-74):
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

**Current textarea/error pattern** (lines 76-92):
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

**Required ARIA linkage** (research reference: `01-RESEARCH.md:571-598`):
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

**Pattern to extend:** Accept the per-side error object or `errorKind` in props so parse errors show the recovery prompt while file errors show only their exact actionable message. Keep each side's `role="alert"` and test id independent; never merge Before/After errors into one alert.

**Validation:** `accept=".json,application/json"` is UI guidance only; the hook still enforces the `.json` extension and read failure behavior. Preserve `data-testid` hooks used by browser checks.

---

### `apps/www/src/features/diff/DiffResult.tsx` (component, request-response)

**Analog:** `apps/www/src/features/diff/DiffResult.tsx` (result state matrix and view/filter UI)

**Imports pattern** (lines 1-38):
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

**Current badge and local state pattern** (lines 49-85):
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

**Current model/stale/error render pattern** (lines 99-115, 154-180):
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

**Required presentation pattern:**
- Remove component-local `viewMode`/`onlyChanges`; receive controlled values and setters from `DiffPage`.
- Import/extend pure badge and stale-notice selectors; render `Invalid JSON` for parse/file failures and `Failed` for runtime/timeout failures. Render the exact stale notice only when a model exists and a side has a parse/file error.
- Keep runtime/global errors visible without the stale notice; keep timeout and node-limit behavior as specified.
- When there is no model and the current failure is a side parse/file error, render only the `No comparison result` title with no explanatory body.
- Reset/center the canvas viewport through `CanvasFrame`/`DiffGraph` props: hold a `ViewPort` from `onViewportCreate`, query `.jsoncrack-canvas`, call `viewport.updateContainerSize()` and `viewport.camera?.centerFitElementIntoView(canvas)` when the Compare reset token changes. Do not put a ref on the `next/dynamic` component and do not remount `DiffGraph`.

**Viewport analog** (`packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136`, `DiffGraph.tsx:24-26,73-75`):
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

**Validation:** Keep the existing `data-testid` values (`diff-result-badge`, `stale-result-notice`, `diff-error`, `diff-graph`, `diff-view-canvas`, `diff-view-tree`, `only-changes-toggle`, etc.) stable for browser regression.

---

### `apps/www/src/features/diff/styles.ts` (config, transform — conditional)

**Analog:** `apps/www/src/features/diff/styles.ts` (existing diff visual primitives)

**Existing error/header styles** (lines 196-212, 238-278):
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

**Existing stale/layout styles** (lines 288-295, 601-634):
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

**Conditional change pattern:** Reuse the existing `FieldError`, `StaleNotice`, `ResultToolbar`, `CanvasFrame`, and color tokens; do not introduce new design-system components. If the 360px regression shows the long badge/title colliding, add responsive wrapping to `ResultHeader`/`StatusBadge` (for example `flex-wrap: wrap` and allowing badge text to wrap at the mobile breakpoint) while preserving the current 4px spacing scale and 440px mobile canvas height.

**Validation:** The UI contract requires no color-only error/status semantics; keep text labels and symbols unchanged. Verify 360px overflow with `nested-*` and invalid/valid fixtures.

---

### `apps/www/test/diff-state.test.mjs` (test, event-driven)

**Analog:** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,31-54,374-417`

**Imports and fixture helper pattern** (lines 1-17):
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

**Test style** (lines 31-54):
```js
test("same, whitespace-only, and key-order-only inputs produce zero differences", () => {
  for (const afterName of ["same.json", "whitespace-after.json", "key-order-after.json"]) {
    const { model } = diffFixtures("same.json", afterName);
    assert.deepEqual(model.summary, { added: 0, removed: 0, changed: 0, typeChanged: 0, total: 0 });
  }
});
```

**Failure assertion style** (lines 396-417): assert `ok === false`, error kind/side, and absence of partial output. For state tests, assert the discriminated side error, preserved model, and derived notice/badge values.

**Pattern to follow:**
- Import `diffComparisonReducer`, `initialDiffComparisonState`, and pure selectors directly from `../src/features/diff/state.ts` (Node 24 type stripping; no JSX).
- Use `node:test` + `node:assert/strict` only; no third-party test dependency.
- Cover input edits preserving errors/model, `started` clearing errors while keeping model, dual parse errors, independent file errors, recovery, stale-notice visibility conditions, badge/label conditions, node-limit clearing, and timeout/diff-error non-stale behavior.

---

### `apps/www/test/diff-runtime.test.mjs` (test, event-driven)

**Analog:** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17` + `apps/www/src/features/diff/runtime.ts:13-34,56-157`

**Injection seam to use:**
```typescript
export interface DiffRuntimeOptions {
  createWorker?: () => DiffWorkerLike;
  timers?: DiffTimerApi;
  timeoutMs?: number;
}
```

**Pattern to follow:**
- Import `runDiffComparison` from `../src/features/diff/runtime.ts` and use a fake `DiffWorkerLike` plus a test-local fake `DiffTimerApi`; never create a real Worker or wait on real time.
- Assert stage callbacks/messages are forwarded in order and that each stage re-arms the 10s watchdog.
- Advance fake time to `9_999` (still pending) and `10_000` (exact timeout variant/message) for Before, After, and Diff stages.
- Cover multi-side parse outcomes, worker startup failure, `postMessage` failure, `onerror`, cancellation, and ignoring late messages after settlement.
- Assert the exact timeout strings from `runtime.ts:44-54`: `Before JSON parsing timed out after 10 seconds.`, `After JSON parsing timed out after 10 seconds.`, and `Diff calculation timed out after 10 seconds.`.

---

### `apps/www/test/diff-worker.test.mjs` (test, request-response)

**Analog:** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417` + `apps/www/src/features/diff/diff.worker.ts:11-45`

**Pattern to follow:**
- Import the exported pure handler from `../src/features/diff/diff.worker.ts`; the handler must not require a `self` global at import time.
- Supply a fake `post` collector and assert independent Before/After parse errors, stage order (`after`, then `diff` for valid parses), successful model output, and the `diff-error` fallback.
- Use strict JSON fixtures and assert both invalid sides produce both errors; one invalid side produces only that side's error; no partial model is posted on failure.
- Because the worker imports `jsoncrack-react/diff`, run `corepack pnpm --filter jsoncrack-react build` before this test.

---

## Shared Patterns

### State/Error Contract

**Source:** `apps/www/src/features/diff/types.ts:6-41`, `state.ts:53-195`, `runtime.ts:24-34`, `diff.worker.ts:18-43`

**Apply to:** Worker, runtime, reducer, hook, and UI.

- Use discriminated unions for worker messages, runtime outcomes, side errors, and runtime/global errors.
- Keep a single source of truth for stage names (`before`, `after`, `diff`) and error variants across all modules.
- Preserve previous `model` on parse/file/runtime failures except node-limit, which clears visible results.

### Edit-vs-Compare Timing

**Source:** `apps/www/src/features/diff/state.ts:58-106`, `useDiffComparison.ts:25-62`, `DiffPage.tsx:26-29`

**Apply to:** Input handlers, file selection, reducer, and Compare control.

- Editing text or selecting a valid `.json` file only updates text/name; it never parses, compares, or clears existing errors.
- Compare start is the only transition that clears old side/runtime errors and the stale notice while retaining the previous model.
- Compare and both inputs/file pickers are disabled while `isRunning`; view/filter controls remain enabled.

### Pure Presentation Selectors

**Source:** `apps/www/src/features/diff/messages.ts:3-39`, `state.ts:169-195`

**Apply to:** `DiffPage.tsx`, `DiffResult.tsx`, and `diff-state.test.mjs`.

- Keep badge label/tone, stale-notice visibility/text, side error lookup, and global error lookup as pure functions outside JSX so Node 24 can test them directly.
- Exact copy `Last valid result (current input is invalid)` and `No comparison result` must come from one helper; do not duplicate literals in JSX.
- Stale notice is true only when `model !== null` and at least one side has a `parse` or `file` error; runtime errors, timeouts, and node-limit failures must not trigger it.

### Accessibility and Copy

**Source:** `apps/www/src/features/diff/DiffInputPanel.tsx:58-92`, `DiffPage.tsx:85-105`, `apps/www/src/features/diff/messages.ts:3-17`

**Apply to:** Both input panels and the result region.

- Each side error gets a stable id (`before-error` / `after-error`), `role="alert"`, and matching `aria-invalid` / `aria-describedby` on its textarea.
- Keep `aria-live="polite"` on status text and `role="status"` on the stale notice.
- Keep exact stage labels, file error sentences, badge labels, and parse recovery prompt as specified; render parser messages as plain text, never HTML.

### Local Worker Boundary and Privacy

**Source:** `apps/www/src/features/diff/runtime.ts:41-42,142-149`, `useDiffComparison.ts:8,45-58`

**Apply to:** All comparison execution and file selection.

- Continue parsing/diffing only in the local Worker; use injected seams for tests.
- Use `File.text()` locally and `.json` extension validation; do not add network calls, analytics, storage, or server delegation.
- Preserve the 10s stage watchdog and settle-once cancellation behavior.

### Viewport Reset Without Remounting

**Source:** `packages/jsoncrack-react/src/JSONCrackComponent.tsx:128-136,396-400`, `packages/jsoncrack-react/src/components/DiffGraph.tsx:24-26,73-75`

**Apply to:** `DiffPage.tsx`, `DiffResult.tsx`, and the canvas branch.

- Pass `onViewportCreate` through `DiffGraph` and retain the returned `ViewPort`; reset via `updateContainerSize()` + `camera.centerFitElementIntoView(.jsoncrack-canvas)`.
- Never rely on a ref to the `next/dynamic` component and never remount `DiffGraph` on Compare start; in-run user pan/zoom and view/filter changes must survive new results.
- If browser regression reveals `centerOnLayout` re-fitting after a large layout change (research open question 1), add a narrow one-shot suppression rather than remounting.

### Node 24 Test Seam

**Source:** `packages/jsoncrack-react/test/diff-model.test.mjs:1-17,374-417`, `apps/www/src/features/diff/runtime.ts:13-34`

**Apply to:** All three new `apps/www/test/*.test.mjs` files.

- Use built-in `node:test` + `node:assert/strict`, ESM `.mjs`, direct `.ts` imports for Node 24 type stripping, and `jsoncrack-react` build output for worker imports.
- Prefer fake workers/clocks and returned discriminated unions; do not add a test framework.
- Keep tests under `apps/www/test/`, outside the Next source include and `apps/www` lint target (`apps/www/tsconfig.json:26-29`, `apps/www/package.json:11-12`).

---

## Reuse / No-Change Boundaries

| Path | Decision | Reason |
|---|---|---|
| `packages/jsoncrack-react/src/diff/*` | Do not modify | Shared parsing/compare/graph mapping already passes existing model tests and `check-diff.ts`. |
| `apps/www/src/features/diff/DiffGraphClient.tsx` | Do not modify | Existing dynamic wrapper (`lines 1-3`) is already sufficient; pass `onViewportCreate` from `DiffResult` instead of relying on a dynamic ref. |
| `packages/jsoncrack-react/src/components/DiffGraph.tsx` | Do not modify | Already exposes and forwards `onViewportCreate` (`lines 24-26, 73-75`). |
| `packages/jsoncrack-react/src/JSONCrackComponent.tsx` | Do not modify for baseline | Already implements `centerView` and viewport creation (`lines 128-136, 396-400`); only consider a narrow auto-fit adjustment if browser regression proves open question 1. |
| `apps/www/src/features/diff/DiffSummary.tsx`, `DiffLegend.tsx`, `DiffTreeView.tsx`, `DiffLimitExceeded.tsx`, `palette.ts` | Reuse unchanged | Existing rendering/legend/tree/limit/palette primitives already match the UI contract. |
| `/editor` route and `useFile`/`useJson` chain | Regression only | Phase scope explicitly keeps the single-JSON editor flow and zero-storage behavior unchanged. |

## No Analog Found

None. The new `apps/www/test/` directory has no app-level test precedent, but its test syntax has a direct role-match analog in `packages/jsoncrack-react/test/diff-model.test.mjs`; no third-party test framework is needed.

## Metadata

**Analog search scope:** `apps/www/src/features/diff/`, `apps/www/src/features/editor/views/GraphView/`, `packages/jsoncrack-react/src/diff/`, `packages/jsoncrack-react/src/components/`, `packages/jsoncrack-react/test/`, `packages/jsoncrack-react/scripts/`
**Files scanned:** 23 source/test files
**Tracked-source gate:** All named analog paths were verified with `git ls-files`; no gitignored mirror paths are referenced.
**Pattern extraction date:** 2026-12-27
