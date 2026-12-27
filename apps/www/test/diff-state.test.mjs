import assert from "node:assert/strict";
import { test } from "node:test";

import { compareJsonValues, mapDiffToGraph } from "jsoncrack-react/diff";

import { handleDiffWorkerRequest } from "../src/features/diff/diff.worker.ts";
import { runDiffComparison } from "../src/features/diff/runtime.ts";
import {
  diffComparisonReducer,
  getBadge,
  getEmptyStateTitle,
  getGlobalErrorMessage,
  getSideError,
  getStaleNotice,
  initialDiffComparisonState,
  isInvalidInputError,
  NO_RESULT_TITLE,
  STALE_RESULT_NOTICE,
} from "../src/features/diff/state.ts";

const STALE_TEXT = "Last valid result (current input is invalid)";
const NO_RESULT_TEXT = "No comparison result";

function createFakeTimers() {
  let nextId = 1;
  const active = new Map();
  return {
    timers: {
      setTimeout(handler, timeout) {
        const id = nextId++;
        active.set(id, { handler, timeout });
        return id;
      },
      clearTimeout(handle) {
        active.delete(handle);
      },
    },
    get activeCount() {
      return active.size;
    },
  };
}

function createPipelineWorker() {
  const worker = {
    onmessage: null,
    onerror: null,
    postMessage(request) {
      handleDiffWorkerRequest(
        request,
        response => {
          queueMicrotask(() => worker.onmessage?.({ data: response }));
        },
        compareJsonValues
      );
    },
    terminate() {},
  };
  return worker;
}

function applyOutcome(state, outcome, maxRenderableNodes = 2_000) {
  if (outcome.kind === "parse-errors") {
    return diffComparisonReducer(state, { type: "parse-errors", errors: outcome.errors });
  }

  if (outcome.kind === "timeout") {
    if (outcome.stage === "before" || outcome.stage === "after") {
      return diffComparisonReducer(state, {
        type: "parse-timeout",
        side: outcome.stage,
        message: outcome.message,
      });
    }

    return diffComparisonReducer(state, {
      type: "diff-timeout",
      message: outcome.message,
    });
  }

  if (outcome.kind === "diff-error") {
    return diffComparisonReducer(state, { type: "diff-error", message: outcome.message });
  }

  if (outcome.kind === "cancelled") {
    return state;
  }

  const nodeCount = mapDiffToGraph(outcome.model).nodes.length;
  if (nodeCount > maxRenderableNodes) {
    return diffComparisonReducer(state, {
      type: "limit-exceeded",
      nodeCount,
      limit: maxRenderableNodes,
    });
  }

  return diffComparisonReducer(state, { type: "succeeded", model: outcome.model });
}

async function runComparison(state, beforeText, afterText, maxRenderableNodes = 2_000) {
  const worker = createPipelineWorker();
  const fakeTimers = createFakeTimers();
  let current = diffComparisonReducer(state, { type: "started" });

  const run = runDiffComparison(beforeText, afterText, {
    createWorker: () => worker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
    onStage: stage => {
      current = diffComparisonReducer(current, { type: "stage-changed", stage });
    },
  });

  const outcome = await run.promise;
  assert.equal(fakeTimers.activeCount, 0);
  return applyOutcome(current, outcome, maxRenderableNodes);
}

function stateWithTexts(beforeText, afterText) {
  let state = diffComparisonReducer(initialDiffComparisonState, {
    type: "text-changed",
    side: "before",
    text: beforeText,
  });
  state = diffComparisonReducer(state, {
    type: "text-changed",
    side: "after",
    text: afterText,
  });
  return state;
}

function readyState() {
  return diffComparisonReducer(stateWithTexts('{"n":1}', '{"n":2}'), {
    type: "succeeded",
    model: compareJsonValues({ n: 1 }, { n: 2 }),
  });
}

test("CR-01 pipeline preserves the last valid model across invalid input and clean recovery", async () => {
  let state = await runComparison(
    stateWithTexts('{"n":1}', '{"n":2}'),
    '{"n":1}',
    '{"n":2}'
  );

  assert.equal(state.status, "success");
  assert.equal(state.model?.summary.total, 1);
  assert.equal(getStaleNotice(state), null);
  assert.deepEqual(getBadge(state), { label: "Ready", tone: "success" });
  const firstModel = state.model;

  state = await runComparison(state, '{"n":1}', "{");
  assert.equal(state.model, firstModel);
  assert.equal(state.sideErrors.before, null);
  assert.equal(state.sideErrors.after?.kind, "parse");
  assert.ok(state.sideErrors.after?.message.length > 0);
  assert.equal(getStaleNotice(state), STALE_TEXT);
  assert.deepEqual(getBadge(state), { label: "Invalid JSON", tone: "error" });

  state = await runComparison(state, "{", "{");
  assert.equal(state.model, firstModel);
  assert.equal(state.sideErrors.before?.kind, "parse");
  assert.equal(state.sideErrors.after?.kind, "parse");
  assert.ok(state.sideErrors.before.message.length > 0);
  assert.ok(state.sideErrors.after.message.length > 0);
  assert.equal(getStaleNotice(state), STALE_TEXT);
  assert.deepEqual(getBadge(state), { label: "Invalid JSON", tone: "error" });

  state = await runComparison(state, "{", '{"n":2}');
  assert.equal(state.model, firstModel);
  assert.equal(state.sideErrors.before?.kind, "parse");
  assert.equal(state.sideErrors.after, null);
  assert.equal(getStaleNotice(state), STALE_TEXT);

  state = await runComparison(state, '{"n":2}', '{"n":2}');
  assert.equal(state.status, "success");
  assert.equal(state.model?.summary.total, 0);
  assert.equal(state.sideErrors.before, null);
  assert.equal(state.sideErrors.after, null);
  assert.equal(state.runtimeError, null);
  assert.equal(getStaleNotice(state), null);
  assert.deepEqual(getBadge(state), { label: "No differences", tone: "success" });
});

test("fresh page invalid After shows only its side error and No comparison result without stale notice", async () => {
  const state = await runComparison(stateWithTexts('{"n":1}', "{"), '{"n":1}', "{");

  assert.equal(state.model, null);
  assert.equal(state.sideErrors.before, null);
  assert.equal(state.sideErrors.after?.kind, "parse");
  assert.ok(state.sideErrors.after?.message.length > 0);
  assert.equal(getStaleNotice(state), null);
  assert.deepEqual(getBadge(state), { label: "Invalid JSON", tone: "error" });
  assert.equal(getEmptyStateTitle(state), NO_RESULT_TEXT);
  assert.equal(NO_RESULT_TITLE, NO_RESULT_TEXT);
  assert.equal(getEmptyStateTitle(initialDiffComparisonState), "Compare two JSON documents");
});

test("text-changed and file-loaded preserve existing errors, status, model, and limit", () => {
  const model = compareJsonValues({ n: 1 }, { n: 2 });
  const initial = {
    ...readyState(),
    status: "error",
    stage: null,
    model,
    sideErrors: {
      before: { kind: "parse", message: "original before error" },
      after: { kind: "file", message: "original after error" },
    },
    runtimeError: { kind: "diff", message: "runtime error" },
    limit: { nodeCount: 2001, limit: 2000 },
  };

  const textChanged = diffComparisonReducer(initial, {
    type: "text-changed",
    side: "after",
    text: '{"n":3}',
  });
  assert.equal(textChanged.afterText, '{"n":3}');
  assert.equal(textChanged.afterFileName, null);
  assert.deepEqual(textChanged.sideErrors, initial.sideErrors);
  assert.deepEqual(textChanged.runtimeError, initial.runtimeError);
  assert.equal(textChanged.status, "error");
  assert.equal(textChanged.stage, null);
  assert.equal(textChanged.model, model);
  assert.deepEqual(textChanged.limit, initial.limit);

  const fileLoaded = diffComparisonReducer(initial, {
    type: "file-loaded",
    side: "before",
    name: "before.json",
    text: '{"n":4}',
  });
  assert.equal(fileLoaded.beforeText, '{"n":4}');
  assert.equal(fileLoaded.beforeFileName, "before.json");
  assert.deepEqual(fileLoaded.sideErrors, initial.sideErrors);
  assert.deepEqual(fileLoaded.runtimeError, initial.runtimeError);
  assert.equal(fileLoaded.status, "error");
  assert.equal(fileLoaded.model, model);
  assert.deepEqual(fileLoaded.limit, initial.limit);
});

test("file-error clears only the targeted side and coexists with the other side error", () => {
  const model = compareJsonValues({ n: 1 }, { n: 2 });
  const base = {
    ...diffComparisonReducer(stateWithTexts('{"n":1}', '{"n":2}'), {
      type: "parse-errors",
      errors: { before: "Before parse error." },
    }),
    model,
    beforeFileName: "before.json",
    afterFileName: "after.json",
    runtimeError: { kind: "diff", message: "existing runtime error" },
    limit: { nodeCount: 2001, limit: 2000 },
  };

  const next = diffComparisonReducer(base, {
    type: "file-error",
    side: "after",
    message: "Only .json files are supported. Choose a local JSON file.",
  });

  assert.equal(next.afterText, "");
  assert.equal(next.afterFileName, null);
  assert.equal(next.beforeText, '{"n":1}');
  assert.equal(next.beforeFileName, "before.json");
  assert.deepEqual(next.sideErrors.before, { kind: "parse", message: "Before parse error." });
  assert.deepEqual(next.sideErrors.after, {
    kind: "file",
    message: "Only .json files are supported. Choose a local JSON file.",
  });
  assert.equal(next.status, "error");
  assert.equal(next.stage, null);
  assert.equal(next.model, model);
  assert.deepEqual(next.runtimeError, base.runtimeError);
  assert.deepEqual(next.limit, base.limit);
});

test("started clears side errors, runtime errors, and node limit while preserving the model", () => {
  const model = compareJsonValues({ n: 1 }, { n: 2 });
  const previous = {
    ...readyState(),
    status: "error",
    stage: null,
    model,
    sideErrors: {
      before: { kind: "parse", message: "Before parse error." },
      after: { kind: "file", message: "After file error." },
    },
    runtimeError: { kind: "diff", message: "Runtime error." },
    limit: { nodeCount: 2001, limit: 2000 },
  };

  const next = diffComparisonReducer(previous, { type: "started" });

  assert.equal(next.status, "running");
  assert.equal(next.stage, "before");
  assert.deepEqual(next.sideErrors, { before: null, after: null });
  assert.equal(next.runtimeError, null);
  assert.equal(next.limit, null);
  assert.equal(next.model, model);
});

test("limit-exceeded clears the model and errors and never shows the stale notice", async () => {
  const pipelineState = await runComparison(
    stateWithTexts('{"n":{"m":1}}', '{"n":{"m":2}}'),
    '{"n":{"m":1}}',
    '{"n":{"m":2}}',
    1
  );

  assert.equal(pipelineState.status, "error");
  assert.equal(pipelineState.model, null);
  assert.deepEqual(pipelineState.limit, { nodeCount: 2, limit: 1 });
  assert.deepEqual(pipelineState.sideErrors, { before: null, after: null });
  assert.equal(pipelineState.runtimeError, null);
  assert.equal(getStaleNotice(pipelineState), null);
  assert.deepEqual(getBadge(pipelineState), { label: "Node limit exceeded", tone: "error" });
});

test("parse-timeout, diff-error, and diff-timeout never produce the stale notice", () => {
  const model = compareJsonValues({ n: 1 }, { n: 2 });
  const withModel = { ...readyState(), model };

  const parseTimeout = diffComparisonReducer(withModel, {
    type: "parse-timeout",
    side: "after",
    message: "After JSON parsing timed out after 10 seconds.",
  });
  assert.equal(parseTimeout.sideErrors.after?.kind, "parse-timeout");
  assert.equal(parseTimeout.sideErrors.before, null);
  assert.equal(parseTimeout.runtimeError, null);
  assert.equal(getStaleNotice(parseTimeout), null);
  assert.equal(getGlobalErrorMessage(parseTimeout), null);
  assert.deepEqual(getBadge(parseTimeout), { label: "Failed", tone: "error" });

  const diffError = diffComparisonReducer(withModel, {
    type: "diff-error",
    message: "The local comparison worker could not complete the calculation.",
  });
  assert.deepEqual(diffError.sideErrors, { before: null, after: null });
  assert.deepEqual(diffError.runtimeError, {
    kind: "diff",
    message: "The local comparison worker could not complete the calculation.",
  });
  assert.equal(getStaleNotice(diffError), null);
  assert.equal(
    getGlobalErrorMessage(diffError),
    "The local comparison worker could not complete the calculation."
  );
  assert.deepEqual(getBadge(diffError), { label: "Failed", tone: "error" });

  const diffTimeout = diffComparisonReducer(withModel, {
    type: "diff-timeout",
    message: "Diff calculation timed out after 10 seconds.",
  });
  assert.equal(diffTimeout.runtimeError?.kind, "diff-timeout");
  assert.equal(diffTimeout.runtimeError?.message, "Diff calculation timed out after 10 seconds.");
  assert.equal(getStaleNotice(diffTimeout), null);
  assert.deepEqual(getBadge(diffTimeout), { label: "Failed", tone: "error" });
});

test("selectors expose exact notices, invalid-input classification, and badge priority", () => {
  const model = compareJsonValues({ n: 1 }, { n: 2 });
  const parseError = { kind: "parse", message: "bad json" };
  const fileError = { kind: "file", message: "bad file" };
  const parseTimeout = { kind: "parse-timeout", message: "parse timed out" };

  assert.equal(STALE_RESULT_NOTICE, STALE_TEXT);
  assert.equal(isInvalidInputError(parseError), true);
  assert.equal(isInvalidInputError(fileError), true);
  assert.equal(isInvalidInputError(parseTimeout), false);
  assert.equal(isInvalidInputError(null), false);

  const parseFailure = diffComparisonReducer(readyState(), {
    type: "parse-errors",
    errors: { before: "bad json" },
  });
  assert.equal(getStaleNotice(parseFailure), STALE_TEXT);
  assert.deepEqual(getSideError(parseFailure, "before"), parseError);
  assert.equal(getSideError(parseFailure, "after"), null);
  assert.equal(getGlobalErrorMessage(parseFailure), null);

  const fileFailure = {
    ...diffComparisonReducer(readyState(), {
      type: "file-error",
      side: "before",
      message: "bad file",
    }),
  };
  assert.equal(getStaleNotice(fileFailure), STALE_TEXT);
  assert.deepEqual(getSideError(fileFailure, "before"), fileError);

  const runningWithParseError = {
    ...parseFailure,
    status: "running",
    stage: "after",
  };
  assert.deepEqual(getBadge(runningWithParseError), { label: "Comparing", tone: "running" });
  assert.deepEqual(
    getBadge({
      ...runningWithParseError,
      limit: { nodeCount: 2001, limit: 2000 },
    }),
    { label: "Node limit exceeded", tone: "error" }
  );

  assert.deepEqual(getBadge(initialDiffComparisonState), { label: "Idle", tone: "idle" });
  assert.deepEqual(getBadge({ ...readyState(), model: compareJsonValues({ n: 2 }, { n: 2 }) }), {
    label: "No differences",
    tone: "success",
  });

  const runtimeFailureNoModel = diffComparisonReducer(initialDiffComparisonState, {
    type: "diff-error",
    message: "worker failed",
  });
  assert.equal(getEmptyStateTitle(runtimeFailureNoModel), NO_RESULT_TITLE);
  assert.equal(getStaleNotice(runtimeFailureNoModel), null);
  assert.equal(getGlobalErrorMessage(runtimeFailureNoModel), "worker failed");

  const parseFailureNoModel = diffComparisonReducer(initialDiffComparisonState, {
    type: "parse-errors",
    errors: { after: "bad json" },
  });
  assert.equal(getEmptyStateTitle(parseFailureNoModel), NO_RESULT_TITLE);
  assert.equal(getStaleNotice(parseFailureNoModel), null);
  assert.equal(getGlobalErrorMessage(parseFailureNoModel), null);
});
