import assert from "node:assert/strict";
import { DIFF_STAGE_TIMEOUT_MS, runDiffComparison } from "/home/zhengguoxian/prompt_to_harness_shenlan/jsoncrack.com/apps/www/src/features/diff/runtime.ts";

class FakeClock {
  now = 0;
  nextId = 1;
  tasks = new Map();

  setTimeout = (handler, timeout) => {
    const id = this.nextId++;
    this.tasks.set(id, { id, due: this.now + timeout, handler });
    return id;
  };

  clearTimeout = id => {
    this.tasks.delete(id);
  };

  advance(ms) {
    const target = this.now + ms;
    while (true) {
      const next = [...this.tasks.values()]
        .filter(task => task.due <= target)
        .sort((a, b) => a.due - b.due || a.id - b.id)[0];
      if (!next) break;
      this.tasks.delete(next.id);
      this.now = next.due;
      next.handler();
    }
    this.now = target;
  }
}

class FakeWorker {
  onmessage = null;
  onerror = null;
  terminated = false;
  request = null;

  postMessage(message) {
    this.request = message;
  }

  terminate() {
    this.terminated = true;
  }

  emit(data) {
    this.onmessage?.({ data });
  }
}

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

const model = { root: {}, nodes: [], summary: {}, hasChanges: false };

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  await flush();
  assert.equal(worker.request?.type, "compare");
  clock.advance(DIFF_STAGE_TIMEOUT_MS - 1);
  await flush();
  assert.equal(outcome, undefined);
  clock.advance(1);
  await flush();
  assert.equal(outcome?.kind, "timeout");
  assert.equal(outcome?.stage, "before");
  assert.match(outcome?.message ?? "", /Before JSON parsing timed out/);
  assert.equal(worker.terminated, true);
  worker.emit({ type: "result", model });
  await flush();
  assert.equal(outcome?.kind, "timeout");
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  worker.emit({ type: "stage", stage: "after" });
  clock.advance(DIFF_STAGE_TIMEOUT_MS - 1);
  await flush();
  assert.equal(outcome, undefined);
  clock.advance(1);
  await flush();
  assert.equal(outcome?.kind, "timeout");
  assert.equal(outcome?.stage, "after");
  assert.match(outcome?.message ?? "", /After JSON parsing timed out/);
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  worker.emit({ type: "stage", stage: "after" });
  worker.emit({ type: "stage", stage: "diff" });
  clock.advance(DIFF_STAGE_TIMEOUT_MS - 1);
  await flush();
  assert.equal(outcome, undefined);
  clock.advance(1);
  await flush();
  assert.equal(outcome?.kind, "timeout");
  assert.equal(outcome?.stage, "diff");
  assert.match(outcome?.message ?? "", /Diff calculation timed out/);
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  worker.emit({ type: "parse-error", side: "before", message: "bad before" });
  await flush();
  assert.deepEqual(outcome, { kind: "parse-error", side: "before", message: "bad before" });
  assert.equal(worker.terminated, true);
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  worker.emit({ type: "stage", stage: "after" });
  worker.emit({ type: "parse-error", side: "after", message: "bad after" });
  await flush();
  assert.deepEqual(outcome, { kind: "parse-error", side: "after", message: "bad after" });
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  worker.emit({ type: "stage", stage: "after" });
  worker.emit({ type: "stage", stage: "diff" });
  worker.emit({ type: "result", model });
  await flush();
  assert.equal(outcome?.kind, "result");
  assert.equal(outcome?.model, model);
  assert.equal(clock.tasks.size, 0);
  assert.equal(worker.terminated, true);
}

{
  const clock = new FakeClock();
  const worker = new FakeWorker();
  const run = runDiffComparison("before", "after", { createWorker: () => worker, timers: clock });
  let outcome;
  run.promise.then(value => { outcome = value; });
  run.cancel();
  await flush();
  assert.deepEqual(outcome, { kind: "cancelled" });
  assert.equal(worker.terminated, true);
  worker.emit({ type: "result", model });
  await flush();
  assert.deepEqual(outcome, { kind: "cancelled" });
}

console.log("diff runtime checks passed: 9,999ms / 10,000ms thresholds, all stages, late messages ignored");
