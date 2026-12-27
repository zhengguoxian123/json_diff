import assert from "node:assert/strict";
import { test } from "node:test";

import { DIFF_STAGE_TIMEOUT_MS, runDiffComparison } from "../src/features/diff/runtime.ts";

function createFakeTimers() {
  let now = 0;
  let nextId = 1;
  const active = new Map();
  const scheduled = [];

  const timers = {
    setTimeout(handler, timeout) {
      const id = nextId++;
      active.set(id, { at: now + timeout, handler, timeout });
      scheduled.push(timeout);
      return id;
    },
    clearTimeout(handle) {
      active.delete(handle);
    },
  };

  return {
    timers,
    scheduled,
    get now() {
      return now;
    },
    get activeCount() {
      return active.size;
    },
    advanceBy(ms) {
      const target = now + ms;

      while (true) {
        let next = null;

        for (const [id, task] of active) {
          if (task.at <= target && (!next || task.at < next.task.at || (task.at === next.task.at && id < next.id))) {
            next = { id, task };
          }
        }

        if (!next) break;

        active.delete(next.id);
        now = next.task.at;
        next.task.handler();
      }

      now = target;
    },
  };
}

function createFakeWorker() {
  return {
    onmessage: null,
    onerror: null,
    posted: [],
    terminateCalls: 0,
    postMessage(message) {
      this.posted.push(message);
    },
    terminate() {
      this.terminateCalls += 1;
    },
    emit(data) {
      this.onmessage?.({ data });
    },
    emitError() {
      this.onerror?.({});
    },
  };
}

async function flushMicrotasks() {
  await Promise.resolve();
  await Promise.resolve();
}

test("valid worker flow reports stages in order and resolves with the result", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  const model = { summary: { total: 1 } };
  const stages = [];
  const run = runDiffComparison('{"n":1}', '{"n":2}', {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: DIFF_STAGE_TIMEOUT_MS,
    onStage: stage => stages.push(stage),
  });

  assert.equal(fakeTimers.scheduled[0], 10_000);
  fakeWorker.emit({ type: "stage", stage: "after" });
  fakeWorker.emit({ type: "stage", stage: "diff" });
  fakeWorker.emit({ type: "result", model });

  assert.deepEqual(await run.promise, { kind: "result", model });
  assert.deepEqual(stages, ["after", "diff"]);
  assert.equal(fakeWorker.terminateCalls, 1);
  assert.equal(fakeTimers.activeCount, 0);
});

test("Before parsing times out at exactly 10,000ms, not at 9,999ms", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  let settled = false;
  const run = runDiffComparison("1", "2", {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
  });
  run.promise.then(() => {
    settled = true;
  });

  await flushMicrotasks();
  fakeTimers.advanceBy(9_999);
  await flushMicrotasks();
  assert.equal(settled, false);
  assert.equal(fakeWorker.terminateCalls, 0);

  fakeTimers.advanceBy(1);
  await flushMicrotasks();
  assert.equal(settled, true);
  assert.deepEqual(await run.promise, {
    kind: "timeout",
    stage: "before",
    message: "Before JSON parsing timed out after 10 seconds.",
  });
  assert.equal(fakeWorker.terminateCalls, 1);
});

test("After parsing timeout re-arms after stage: after and fires at 10,000ms", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  let settled = false;
  const run = runDiffComparison("1", "2", {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
  });
  run.promise.then(() => {
    settled = true;
  });

  fakeTimers.advanceBy(2_500);
  fakeWorker.emit({ type: "stage", stage: "after" });
  assert.deepEqual(fakeTimers.scheduled, [10_000, 10_000]);
  assert.equal(fakeTimers.activeCount, 1);

  fakeTimers.advanceBy(9_999);
  await flushMicrotasks();
  assert.equal(settled, false);

  fakeTimers.advanceBy(1);
  await flushMicrotasks();
  assert.equal(settled, true);
  assert.deepEqual(await run.promise, {
    kind: "timeout",
    stage: "after",
    message: "After JSON parsing timed out after 10 seconds.",
  });
});

test("Diff calculation timeout re-arms after stage: diff and fires at 10,000ms", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  const run = runDiffComparison("1", "2", {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
  });

  fakeWorker.emit({ type: "stage", stage: "after" });
  fakeWorker.emit({ type: "stage", stage: "diff" });
  fakeTimers.advanceBy(9_999);
  await flushMicrotasks();

  let settled = false;
  run.promise.then(() => {
    settled = true;
  });
  await flushMicrotasks();
  assert.equal(settled, false);

  fakeTimers.advanceBy(1);
  await flushMicrotasks();
  assert.equal(settled, true);
  assert.deepEqual(await run.promise, {
    kind: "timeout",
    stage: "diff",
    message: "Diff calculation timed out after 10 seconds.",
  });
});

test("parse-errors responses preserve both side messages or a single side", async () => {
  const bothWorker = createFakeWorker();
  const bothRun = runDiffComparison("{", "]", {
    createWorker: () => bothWorker,
    timers: createFakeTimers().timers,
  });
  bothWorker.emit({
    type: "parse-errors",
    errors: { before: "Before is invalid.", after: "After is invalid." },
  });
  assert.deepEqual(await bothRun.promise, {
    kind: "parse-errors",
    errors: { before: "Before is invalid.", after: "After is invalid." },
  });

  const afterOnlyWorker = createFakeWorker();
  const afterOnlyRun = runDiffComparison("1", "{", {
    createWorker: () => afterOnlyWorker,
    timers: createFakeTimers().timers,
  });
  afterOnlyWorker.emit({
    type: "parse-errors",
    errors: { after: "After is invalid." },
  });
  assert.deepEqual(await afterOnlyRun.promise, {
    kind: "parse-errors",
    errors: { after: "After is invalid." },
  });
});

test("worker startup, postMessage, and worker errors map to the existing diff-error messages", async () => {
  const startupFailure = runDiffComparison("1", "2", {
    createWorker: () => {
      throw new Error("cannot create worker");
    },
  });
  assert.deepEqual(await startupFailure.promise, {
    kind: "diff-error",
    message: "Unable to start the local comparison worker.",
  });

  const postFailureWorker = createFakeWorker();
  postFailureWorker.postMessage = () => {
    throw new Error("post failed");
  };
  const postFailure = runDiffComparison("1", "2", {
    createWorker: () => postFailureWorker,
    timers: createFakeTimers().timers,
  });
  assert.deepEqual(await postFailure.promise, {
    kind: "diff-error",
    message: "Unable to start the local comparison worker.",
  });

  const runtimeFailureWorker = createFakeWorker();
  const runtimeFailure = runDiffComparison("1", "2", {
    createWorker: () => runtimeFailureWorker,
    timers: createFakeTimers().timers,
  });
  runtimeFailureWorker.emitError();
  assert.deepEqual(await runtimeFailure.promise, {
    kind: "diff-error",
    message: "The local comparison worker could not complete the calculation.",
  });
});

test("cancel settles once, clears timers, terminates the worker, and ignores late events", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  const run = runDiffComparison("1", "2", {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
  });

  assert.equal(fakeTimers.activeCount, 1);
  run.cancel();
  assert.deepEqual(await run.promise, { kind: "cancelled" });
  assert.equal(fakeTimers.activeCount, 0);
  assert.equal(fakeWorker.terminateCalls, 1);

  fakeTimers.advanceBy(10_000);
  fakeWorker.emit({ type: "result", model: { summary: { total: 0 } } });
  fakeWorker.emitError();
  assert.deepEqual(await run.promise, { kind: "cancelled" });
  assert.equal(fakeWorker.terminateCalls, 1);
});

test("settled runs terminate once and ignore later results, errors, cancellation, or timers", async () => {
  const fakeWorker = createFakeWorker();
  const fakeTimers = createFakeTimers();
  const model = { summary: { total: 1 } };
  const run = runDiffComparison("1", "2", {
    createWorker: () => fakeWorker,
    timers: fakeTimers.timers,
    timeoutMs: 10_000,
  });

  fakeWorker.emit({ type: "result", model });
  assert.deepEqual(await run.promise, { kind: "result", model });

  fakeWorker.emit({ type: "diff-error", message: "late error" });
  fakeWorker.emitError();
  run.cancel();
  fakeTimers.advanceBy(10_000);

  assert.deepEqual(await run.promise, { kind: "result", model });
  assert.equal(fakeWorker.terminateCalls, 1);
  assert.equal(fakeTimers.activeCount, 0);
});
