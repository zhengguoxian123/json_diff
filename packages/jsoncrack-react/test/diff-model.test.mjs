import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  compareJsonText,
  compareJsonValues,
  findDiffNode,
  getVisibleDiffPaths,
  parseStrictJson,
} from "../dist/diff.js";

const fixturesDir = fileURLToPath(new URL("../../../docs/specs/fixtures/", import.meta.url));

function readFixture(name) {
  return readFileSync(`${fixturesDir}${name}`, "utf8");
}

function diffFixtures(beforeName, afterName) {
  const result = compareJsonText(readFixture(beforeName), readFixture(afterName));
  assert.equal(result.ok, true, `${beforeName} vs ${afterName} should parse and compare`);
  return result;
}

function requireNode(model, path) {
  const node = findDiffNode(model, path);
  assert.ok(node, `expected model node at ${path}`);
  return node;
}

test("same, whitespace-only, and key-order-only inputs produce zero differences", () => {
  for (const afterName of ["same.json", "whitespace-after.json", "key-order-after.json"]) {
    const { model } = diffFixtures("same.json", afterName);

    assert.deepEqual(model.summary, {
      added: 0,
      removed: 0,
      changed: 0,
      typeChanged: 0,
      total: 0,
    });
    assert.equal(model.hasChanges, false);
    assert.equal(model.root.hasChanges, false);
    assert.equal(model.root.isDerived, false);

    for (const node of model.nodes) {
      assert.equal(node.status, "unchanged", `${node.path} should be unchanged`);
      assert.equal(node.hasChanges, false, `${node.path} should not have changes`);
      assert.equal(node.isDerived, false, `${node.path} should not be derived`);
      assert.equal(node.directCount, 0);
      assert.equal(node.subtreeCount, 0);
    }
  }
});

test("nested fixture reports age changed, active removed, role added, and derived /user", () => {
  const { model } = diffFixtures("nested-before.json", "nested-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 1,
    changed: 1,
    typeChanged: 0,
    total: 3,
  });

  const age = requireNode(model, "/user/age");
  assert.equal(age.key, "age");
  assert.equal(age.status, "changed");
  assert.equal(age.oldType, "number");
  assert.equal(age.newType, "number");
  assert.equal(age.oldValue, 20);
  assert.equal(age.newValue, 21);
  assert.equal(age.directCount, 1);
  assert.equal(age.subtreeCount, 1);
  assert.equal(age.hasChanges, true);
  assert.equal(age.isDerived, false);

  const active = requireNode(model, "/active");
  assert.equal(active.status, "removed");
  assert.equal(active.oldType, "boolean");
  assert.equal(active.newType, null);
  assert.equal(active.oldValue, true);
  assert.equal(active.newValue, undefined);

  const role = requireNode(model, "/role");
  assert.equal(role.status, "added");
  assert.equal(role.oldType, null);
  assert.equal(role.newType, "string");
  assert.equal(role.oldValue, undefined);
  assert.equal(role.newValue, "student");

  const user = requireNode(model, "/user");
  assert.equal(user.status, "unchanged");
  assert.equal(user.hasChanges, true);
  assert.equal(user.isDerived, true);
  assert.equal(user.directCount, 0);
  assert.equal(user.subtreeCount, 1);

  const name = requireNode(model, "/user/name");
  assert.equal(name.status, "unchanged");
  assert.equal(name.hasChanges, false);
  assert.equal(name.isDerived, false);

  assert.equal(model.root.status, "unchanged");
  assert.equal(model.root.hasChanges, true);
  assert.equal(model.root.isDerived, true);
  assert.equal(model.root.directCount, 0);
  assert.equal(model.root.subtreeCount, 3);

  const visiblePaths = getVisibleDiffPaths(model, true);
  assert.deepEqual(
    [...visiblePaths].sort(),
    ["/", "/active", "/role", "/user", "/user/age"].sort()
  );
  assert.equal(visiblePaths.has("/user/name"), false);
  assert.equal(getVisibleDiffPaths(model, false).has("/user/name"), true);
});

test("type-null fixture reports typeChanged /id and removed /optional preserving null", () => {
  const { model } = diffFixtures("type-null-before.json", "type-null-after.json");

  assert.deepEqual(model.summary, {
    added: 0,
    removed: 1,
    changed: 0,
    typeChanged: 1,
    total: 2,
  });

  const id = requireNode(model, "/id");
  assert.equal(id.status, "typeChanged");
  assert.equal(id.oldType, "number");
  assert.equal(id.newType, "string");
  assert.equal(id.oldValue, 1);
  assert.equal(id.newValue, "1");
  assert.equal(id.hasChanges, true);
  assert.equal(id.isDerived, false);
  assert.equal(id.directCount, 1);

  const optional = requireNode(model, "/optional");
  assert.equal(optional.status, "removed");
  assert.equal(optional.oldType, "null");
  assert.equal(optional.newType, null);
  assert.equal(optional.oldValue, null);
  assert.equal(optional.newValue, undefined);
  assert.equal(optional.hasChanges, true);
  assert.equal(optional.isDerived, false);
  assert.equal(optional.directCount, 1);
});

test("scalar-equality fixture follows JavaScript === without normalization", () => {
  const { model } = diffFixtures("scalar-equality-before.json", "scalar-equality-after.json");

  assert.deepEqual(model.summary, {
    added: 0,
    removed: 0,
    changed: 4,
    typeChanged: 0,
    total: 4,
  });

  for (const path of ["/sameNumber", "/negativeZero", "/largeInteger", "/highPrecision"]) {
    const node = requireNode(model, path);
    assert.equal(node.status, "unchanged", `${path} should be unchanged`);
    assert.equal(node.hasChanges, false);
    assert.equal(node.isDerived, false);
    assert.equal(node.directCount, 0);
    assert.equal(node.subtreeCount, 0);
  }

  const expectedChanges = new Map([
    ["/case", ["A", "a"]],
    ["/spaces", ["a b", "ab"]],
    ["/unicode", ["é", "e\u0301"]],
    ["/tinyChange", [0.3, 0.30000000000000004]],
  ]);

  for (const [path, [oldValue, newValue]] of expectedChanges) {
    const node = requireNode(model, path);
    assert.equal(node.status, "changed", `${path} should be changed`);
    assert.equal(node.oldValue, oldValue);
    assert.equal(node.newValue, newValue);
    assert.equal(node.directCount, 1);
    assert.equal(node.hasChanges, true);
    assert.equal(node.isDerived, false);
  }
});

test("array-index fixture compares by index and does not report movement", () => {
  const { model } = diffFixtures("array-index-before.json", "array-index-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 0,
    changed: 2,
    typeChanged: 0,
    total: 3,
  });

  const first = requireNode(model, "/0");
  assert.equal(first.status, "changed");
  assert.equal(first.oldValue, 10);
  assert.equal(first.newValue, 5);

  const second = requireNode(model, "/1");
  assert.equal(second.status, "changed");
  assert.equal(second.oldValue, 20);
  assert.equal(second.newValue, 10);

  const third = requireNode(model, "/2");
  assert.equal(third.status, "added");
  assert.equal(third.oldValue, undefined);
  assert.equal(third.newValue, 20);

  assert.equal(model.root.path, "/");
  assert.equal(model.root.key, null);
  assert.equal(model.root.status, "unchanged");
  assert.equal(model.root.hasChanges, true);
  assert.equal(model.root.isDerived, true);
  assert.equal(model.root.directCount, 0);
  assert.equal(model.root.subtreeCount, 3);
});

test("array-object fixture compares nested object fields and added element subtree", () => {
  const { model } = diffFixtures("array-object-before.json", "array-object-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 0,
    changed: 1,
    typeChanged: 0,
    total: 2,
  });

  const name = requireNode(model, "/0/name");
  assert.equal(name.status, "changed");
  assert.equal(name.oldValue, "A");
  assert.equal(name.newValue, "A2");

  const firstItem = requireNode(model, "/0");
  assert.equal(firstItem.status, "unchanged");
  assert.equal(firstItem.isDerived, true);
  assert.equal(firstItem.hasChanges, true);
  assert.equal(requireNode(model, "/0/id").status, "unchanged");

  const secondItem = requireNode(model, "/1");
  assert.equal(secondItem.status, "unchanged");
  assert.equal(secondItem.hasChanges, false);
  assert.equal(secondItem.isDerived, false);

  const thirdItem = requireNode(model, "/2");
  assert.equal(thirdItem.status, "added");
  assert.equal(thirdItem.newType, "object");
  assert.equal(thirdItem.newValue.id, 3);
  assert.equal(thirdItem.newValue.name, "C");
  assert.equal(thirdItem.directCount, 1);
  assert.equal(thirdItem.subtreeCount, 1);

  const addedId = requireNode(model, "/2/id");
  assert.equal(addedId.status, "added");
  assert.equal(addedId.newValue, 3);
  assert.equal(addedId.directCount, 0);
  assert.equal(addedId.subtreeCount, 0);
  assert.equal(addedId.hasChanges, true);
  assert.equal(addedId.isDerived, false);

  const addedName = requireNode(model, "/2/name");
  assert.equal(addedName.status, "added");
  assert.equal(addedName.newValue, "C");
  assert.equal(addedName.directCount, 0);
  assert.equal(addedName.subtreeCount, 0);
});

test("whole-container fixture propagates status through subtrees and counts only containers", () => {
  const { model } = diffFixtures("whole-container-before.json", "whole-container-after.json");

  assert.deepEqual(model.summary, {
    added: 2,
    removed: 2,
    changed: 0,
    typeChanged: 0,
    total: 4,
  });

  const removedPaths = [
    "/removedObject",
    "/removedObject/label",
    "/removedObject/items",
    "/removedObject/items/0",
    "/removedObject/items/1",
    "/removedArray",
    "/removedArray/0",
    "/removedArray/1",
  ];
  const addedPaths = [
    "/addedObject",
    "/addedObject/label",
    "/addedObject/items",
    "/addedObject/items/0",
    "/addedObject/items/1",
    "/addedArray",
    "/addedArray/0",
    "/addedArray/1",
  ];

  for (const path of removedPaths) {
    const node = requireNode(model, path);
    assert.equal(node.status, "removed", `${path} should be removed`);
    assert.notEqual(node.oldType, null);
    assert.equal(node.newType, null);
    assert.notEqual(node.oldValue, undefined);
    assert.equal(node.newValue, undefined);
    assert.equal(node.hasChanges, true);
    assert.equal(node.isDerived, false);
  }

  for (const path of addedPaths) {
    const node = requireNode(model, path);
    assert.equal(node.status, "added", `${path} should be added`);
    assert.equal(node.oldType, null);
    assert.notEqual(node.newType, null);
    assert.equal(node.oldValue, undefined);
    assert.notEqual(node.newValue, undefined);
    assert.equal(node.hasChanges, true);
    assert.equal(node.isDerived, false);
  }

  assert.equal(requireNode(model, "/removedObject").oldValue.label, "old");
  assert.equal(requireNode(model, "/removedObject/items/1").oldValue, 2);
  assert.equal(requireNode(model, "/removedArray/1").oldValue, 4);
  assert.equal(requireNode(model, "/addedObject").newValue.label, "new");
  assert.equal(requireNode(model, "/addedObject/items/1").newValue, 6);
  assert.equal(requireNode(model, "/addedArray/1").newValue, 8);

  const keep = requireNode(model, "/keep");
  assert.equal(keep.status, "unchanged");
  assert.equal(keep.oldValue, true);
  assert.equal(keep.newValue, true);
  assert.equal(keep.hasChanges, false);
  assert.equal(keep.isDerived, false);

  const countedPaths = model.nodes
    .filter(node => node.directCount === 1)
    .map(node => node.path)
    .sort();
  assert.deepEqual(countedPaths, [
    "/addedArray",
    "/addedObject",
    "/removedArray",
    "/removedObject",
  ]);

  const removedObject = requireNode(model, "/removedObject");
  assert.equal(removedObject.directCount, 1);
  assert.equal(removedObject.subtreeCount, 1);
  assert.equal(removedObject.directCounts.removed, 1);
  assert.equal(removedObject.subtreeCounts.removed, 1);

  const removedLabel = requireNode(model, "/removedObject/label");
  assert.equal(removedLabel.directCount, 0);
  assert.equal(removedLabel.subtreeCount, 0);
  assert.equal(removedLabel.directCounts.total, 0);
  assert.equal(removedLabel.subtreeCounts.total, 0);

  assert.equal(model.root.status, "unchanged");
  assert.equal(model.root.hasChanges, true);
  assert.equal(model.root.isDerived, true);
  assert.equal(model.root.directCount, 0);
  assert.equal(model.root.subtreeCount, 4);
  assert.deepEqual(model.root.subtreeCounts, model.summary);
});

test("duplicate keys keep the last value and parse errors identify invalid JSON", () => {
  const duplicateBefore = parseStrictJson(readFixture("duplicate-keys-before.json"));
  const duplicateAfter = parseStrictJson(readFixture("duplicate-keys-after.json"));

  assert.equal(duplicateBefore.ok, true);
  assert.equal(duplicateAfter.ok, true);
  assert.deepEqual(duplicateBefore.value, { dup: 2 });
  assert.deepEqual(duplicateAfter.value, { dup: 2 });

  const duplicateDiff = focusResult(duplicateBefore, duplicateAfter);
  assert.equal(duplicateDiff.summary.total, 0);
  assert.equal(duplicateDiff.hasChanges, false);

  for (const fixtureName of [
    "invalid-comment.json",
    "invalid-trailing-comma.json",
    "invalid-before.json",
    "invalid-after.json",
    "unsupported.yaml",
    "unsupported.xml",
    "unsupported.csv",
  ]) {
    const parsed = parseStrictJson(readFixture(fixtureName));
    assert.equal(parsed.ok, false, `${fixtureName} must fail strict JSON parsing`);
    assert.equal(typeof parsed.error, "string");
    assert.ok(parsed.error.length > 0);
  }

  const beforeError = compareJsonText(
    readFixture("invalid-comment.json"),
    readFixture("valid-after.json")
  );
  assert.equal(beforeError.ok, false);
  assert.equal(beforeError.side, "before");
  assert.equal("model" in beforeError, false);

  const afterError = compareJsonText(
    readFixture("valid-before.json"),
    readFixture("invalid-trailing-comma.json")
  );
  assert.equal(afterError.ok, false);
  assert.equal(afterError.side, "after");
  assert.equal("model" in afterError, false);
});

test("strict JSON types are distinguished for objects, arrays, booleans, numbers, strings, and null", () => {
  const before = { objectValue: {}, arrayValue: [1], booleanValue: true, nullValue: null };
  const after = { objectValue: [], arrayValue: { "0": 1 }, booleanValue: false, nullValue: "null" };
  const model = compareJsonValues(before, after);

  assert.equal(requireNode(model, "/objectValue").status, "typeChanged");
  assert.equal(requireNode(model, "/objectValue").oldType, "object");
  assert.equal(requireNode(model, "/objectValue").newType, "array");

  assert.equal(requireNode(model, "/arrayValue").status, "typeChanged");
  assert.equal(requireNode(model, "/arrayValue").oldType, "array");
  assert.equal(requireNode(model, "/arrayValue").newType, "object");

  assert.equal(requireNode(model, "/booleanValue").status, "changed");
  assert.equal(requireNode(model, "/booleanValue").oldType, "boolean");
  assert.equal(requireNode(model, "/booleanValue").newType, "boolean");

  assert.equal(requireNode(model, "/nullValue").status, "typeChanged");
  assert.equal(requireNode(model, "/nullValue").oldType, "null");
  assert.equal(requireNode(model, "/nullValue").newType, "string");
  assert.equal(requireNode(model, "/nullValue").oldValue, null);
  assert.equal(requireNode(model, "/nullValue").newValue, "null");

  assert.deepEqual(model.summary, {
    added: 0,
    removed: 0,
    changed: 1,
    typeChanged: 3,
    total: 4,
  });
});

test("comparison does not mutate parsed input values", () => {
  const before = parseStrictJson(readFixture("whole-container-before.json"));
  const after = parseStrictJson(readFixture("whole-container-after.json"));
  assert.equal(before.ok, true);
  assert.equal(after.ok, true);

  const beforeSnapshot = JSON.stringify(before.value);
  const afterSnapshot = JSON.stringify(after.value);
  compareJsonValues(before.value, after.value);

  assert.equal(JSON.stringify(before.value), beforeSnapshot);
  assert.equal(JSON.stringify(after.value), afterSnapshot);
});

test("large node-limit fixtures expose removed tail index and derived root for filtering", () => {
  const under = diffFixtures("node-limit-under-before.json", "node-limit-under-after.json").model;
  assert.equal(under.nodes.length, 1999);
  assert.equal(under.summary.total, 1);
  assert.equal(under.summary.removed, 1);
  assert.equal(requireNode(under, "/1997").status, "removed");
  assert.equal(requireNode(under, "/1996").status, "unchanged");
  assert.equal(under.root.isDerived, true);
  assert.deepEqual([...getVisibleDiffPaths(under, true)].sort(), ["/", "/1997"].sort());

  const over = diffFixtures("node-limit-over-before.json", "node-limit-over-after.json").model;
  assert.equal(over.nodes.length, 2001);
  assert.equal(over.summary.total, 1);
  assert.equal(requireNode(over, "/1999").status, "removed");
});

function focusResult(beforeParse, afterParse) {
  assert.equal(beforeParse.ok, true);
  assert.equal(afterParse.ok, true);
  return compareJsonValues(beforeParse.value, afterParse.value);
}
