import assert from "node:assert/strict";
import { test } from "node:test";

import { handleDiffWorkerRequest } from "../src/features/diff/diff.worker.ts";

function recordMessages() {
  const messages = [];
  return {
    messages,
    post: message => {
      messages.push(message);
    },
  };
}

test("both invalid sides emit stage after and one parse-errors response with both messages", () => {
  const { messages, post } = recordMessages();
  let compareCalls = 0;

  handleDiffWorkerRequest(
    { type: "compare", beforeText: "{", afterText: "]" },
    post,
    () => {
      compareCalls += 1;
      return { summary: { total: 0 } };
    }
  );

  assert.deepEqual(messages[0], { type: "stage", stage: "after" });
  assert.equal(messages.length, 2);
  assert.equal(messages[1].type, "parse-errors");
  assert.equal(typeof messages[1].errors.before, "string");
  assert.ok(messages[1].errors.before.length > 0);
  assert.equal(typeof messages[1].errors.after, "string");
  assert.ok(messages[1].errors.after.length > 0);
  assert.equal(
    messages.some(message => message.type === "stage" && message.stage === "diff"),
    false
  );
  assert.equal(messages.some(message => message.type === "result"), false);
  assert.equal(compareCalls, 0);
});

test("a single invalid side reports only that side's parse error", () => {
  const beforeOnly = recordMessages();
  let compareCalls = 0;
  const compare = () => {
    compareCalls += 1;
    return { summary: { total: 0 } };
  };

  handleDiffWorkerRequest(
    { type: "compare", beforeText: "{", afterText: '{"ok":true}' },
    beforeOnly.post,
    compare
  );

  assert.deepEqual(beforeOnly.messages[0], { type: "stage", stage: "after" });
  assert.equal(beforeOnly.messages.length, 2);
  assert.equal(beforeOnly.messages[1].type, "parse-errors");
  assert.equal(typeof beforeOnly.messages[1].errors.before, "string");
  assert.ok(beforeOnly.messages[1].errors.before.length > 0);
  assert.equal(Object.hasOwn(beforeOnly.messages[1].errors, "after"), false);
  assert.equal(compareCalls, 0);

  const afterOnly = recordMessages();
  handleDiffWorkerRequest(
    { type: "compare", beforeText: '{"ok":true}', afterText: "]" },
    afterOnly.post,
    compare
  );

  assert.deepEqual(afterOnly.messages[0], { type: "stage", stage: "after" });
  assert.equal(afterOnly.messages.length, 2);
  assert.equal(afterOnly.messages[1].type, "parse-errors");
  assert.equal(typeof afterOnly.messages[1].errors.after, "string");
  assert.ok(afterOnly.messages[1].errors.after.length > 0);
  assert.equal(Object.hasOwn(afterOnly.messages[1].errors, "before"), false);
  assert.equal(compareCalls, 0);
});

test("valid inputs emit stage order and pass parsed values to compare exactly once", () => {
  const { messages, post } = recordMessages();
  const model = { marker: "model" };
  const compareArguments = [];
  const compare = (before, after) => {
    compareArguments.push([before, after]);
    return model;
  };

  handleDiffWorkerRequest(
    { type: "compare", beforeText: '{"n":1}', afterText: '{"n":2}' },
    post,
    compare
  );

  assert.deepEqual(messages, [
    { type: "stage", stage: "after" },
    { type: "stage", stage: "diff" },
    { type: "result", model },
  ]);
  assert.equal(compareArguments.length, 1);
  assert.deepEqual(compareArguments[0], [{ n: 1 }, { n: 2 }]);
});

test("comparator errors become diff-error messages without partial results", () => {
  const errorCase = recordMessages();
  handleDiffWorkerRequest(
    { type: "compare", beforeText: "1", afterText: "2" },
    errorCase.post,
    () => {
      throw new Error("comparison exploded");
    }
  );

  assert.deepEqual(errorCase.messages, [
    { type: "stage", stage: "after" },
    { type: "stage", stage: "diff" },
    { type: "diff-error", message: "comparison exploded" },
  ]);

  const fallbackCase = recordMessages();
  handleDiffWorkerRequest(
    { type: "compare", beforeText: "1", afterText: "2" },
    fallbackCase.post,
    () => {
      throw "non-error failure";
    }
  );

  assert.deepEqual(fallbackCase.messages, [
    { type: "stage", stage: "after" },
    { type: "stage", stage: "diff" },
    { type: "diff-error", message: "Unable to calculate differences." },
  ]);
});

test("non-compare requests are ignored without posting or comparing", () => {
  const { messages, post } = recordMessages();
  let compareCalls = 0;

  handleDiffWorkerRequest(
    { type: "unknown" },
    post,
    () => {
      compareCalls += 1;
      return { summary: { total: 0 } };
    }
  );

  assert.deepEqual(messages, []);
  assert.equal(compareCalls, 0);
});
