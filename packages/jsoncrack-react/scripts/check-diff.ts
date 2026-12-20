import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  compareJsonText,
  findDiffNode,
  getVisibleDiffPaths,
  parseStrictJson,
} from "../dist/diff.js";

const packageDir = fileURLToPath(new URL("../", import.meta.url));
const fixturesDir = fileURLToPath(new URL("../../../docs/specs/fixtures/", import.meta.url));

let passedChecks = 0;

function check(name, action) {
  action();
  passedChecks += 1;
  console.log(`PASS ${name}`);
}

function readFixture(name) {
  return readFileSync(`${fixturesDir}${name}`, "utf8");
}

function diffFixtures(beforeName, afterName) {
  const result = compareJsonText(readFixture(beforeName), readFixture(afterName));
  assert.equal(result.ok, true, `${beforeName} vs ${afterName} must compare successfully`);
  return result.model;
}

function nodeAt(model, path) {
  const node = findDiffNode(model, path);
  assert.ok(node, `expected a diff node at ${path}`);
  return node;
}

function sortedCountedPaths(model) {
  return model.nodes
    .filter(node => node.directCount === 1)
    .map(node => node.path)
    .sort();
}

check("React-free built sub-entry and multi-entry exports", () => {
  const packageJson = JSON.parse(readFileSync(`${packageDir}package.json`, "utf8"));
  const diffArtifactPath = `${packageDir}dist/diff.js`;
  const indexArtifactPath = `${packageDir}dist/index.js`;
  const diffTypesPath = `${packageDir}dist/diff/index.d.ts`;
  const styleArtifactPath = `${packageDir}dist/index.css`;

  assert.equal(existsSync(diffArtifactPath), true);
  assert.equal(existsSync(indexArtifactPath), true);
  assert.equal(existsSync(diffTypesPath), true);
  assert.equal(existsSync(styleArtifactPath), true);

  assert.equal(packageJson.exports["."].import, "./dist/index.js");
  assert.equal(packageJson.exports["."].types, "./dist/index.d.ts");
  assert.equal(packageJson.exports["./diff"].import, "./dist/diff.js");
  assert.equal(packageJson.exports["./diff"].types, "./dist/diff/index.d.ts");
  assert.equal(packageJson.exports["./style.css"], "./dist/index.css");

  const diffArtifact = readFileSync(diffArtifactPath, "utf8");
  const indexArtifact = readFileSync(indexArtifactPath, "utf8");
  const forbiddenImport =
    /(?:from\s+|import\s*\()\s*["'](?:react|react-dom|react\/jsx-runtime|reaflow|react-zoomable-ui|styled-components)["']/;

  assert.doesNotMatch(diffArtifact, forbiddenImport);
  assert.doesNotMatch(diffArtifact, /from\s+["']\.\/index(?:-[^"']+)?\.js["']/);
  assert.match(diffArtifact, /\bcompareJsonText\b/);
  assert.match(diffArtifact, /\bcompareJsonValues\b/);
  assert.match(indexArtifact, /\bJSONCrack\b/);
  assert.match(indexArtifact, /\bparseGraph\b/);
});

check("same, whitespace-only, and key-order-only fixtures have zero differences", () => {
  for (const afterName of ["same.json", "whitespace-after.json", "key-order-after.json"]) {
    const model = diffFixtures("same.json", afterName);

    assert.deepEqual(model.summary, {
      added: 0,
      removed: 0,
      changed: 0,
      typeChanged: 0,
      total: 0,
    });
    assert.equal(model.hasChanges, false);
    assert.equal(
      model.nodes.every(
        node => node.status === "unchanged" && !node.hasChanges && !node.isDerived
      ),
      true
    );
  }
});

check("nested fixture yields three direct differences and derived /user", () => {
  const model = diffFixtures("nested-before.json", "nested-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 1,
    changed: 1,
    typeChanged: 0,
    total: 3,
  });
  assert.deepEqual(sortedCountedPaths(model), ["/active", "/role", "/user/age"]);

  const age = nodeAt(model, "/user/age");
  assert.equal(age.status, "changed");
  assert.equal(age.oldType, "number");
  assert.equal(age.newType, "number");
  assert.equal(age.oldValue, 20);
  assert.equal(age.newValue, 21);

  const active = nodeAt(model, "/active");
  assert.equal(active.status, "removed");
  assert.equal(active.oldValue, true);
  assert.equal(active.newValue, undefined);

  const role = nodeAt(model, "/role");
  assert.equal(role.status, "added");
  assert.equal(role.oldValue, undefined);
  assert.equal(role.newValue, "student");

  const user = nodeAt(model, "/user");
  assert.equal(user.status, "unchanged");
  assert.equal(user.hasChanges, true);
  assert.equal(user.isDerived, true);
  assert.equal(user.directCount, 0);
  assert.equal(user.subtreeCount, 1);

  const name = nodeAt(model, "/user/name");
  assert.equal(name.status, "unchanged");
  assert.equal(name.hasChanges, false);
  assert.equal(name.isDerived, false);

  assert.equal(model.root.status, "unchanged");
  assert.equal(model.root.hasChanges, true);
  assert.equal(model.root.isDerived, true);
  assert.equal(model.root.subtreeCount, 3);

  const visible = getVisibleDiffPaths(model, true);
  assert.equal(visible.has("/user"), true);
  assert.equal(visible.has("/user/age"), true);
  assert.equal(visible.has("/user/name"), false);
});

check("type-null fixture reports typeChanged /id and removed /optional with null", () => {
  const model = diffFixtures("type-null-before.json", "type-null-after.json");

  assert.deepEqual(model.summary, {
    added: 0,
    removed: 1,
    changed: 0,
    typeChanged: 1,
    total: 2,
  });

  const id = nodeAt(model, "/id");
  assert.equal(id.status, "typeChanged");
  assert.equal(id.oldType, "number");
  assert.equal(id.newType, "string");
  assert.equal(id.oldValue, 1);
  assert.equal(id.newValue, "1");

  const optional = nodeAt(model, "/optional");
  assert.equal(optional.status, "removed");
  assert.equal(optional.oldType, "null");
  assert.equal(optional.newType, null);
  assert.equal(optional.oldValue, null);
  assert.equal(optional.newValue, undefined);
});

check("scalar-equality fixture follows JavaScript === and preserves string content", () => {
  const model = diffFixtures("scalar-equality-before.json", "scalar-equality-after.json");

  assert.deepEqual(model.summary, {
    added: 0,
    removed: 0,
    changed: 4,
    typeChanged: 0,
    total: 4,
  });

  for (const path of ["/sameNumber", "/negativeZero", "/largeInteger", "/highPrecision"]) {
    const node = nodeAt(model, path);
    assert.equal(node.status, "unchanged", `${path} must not be reported as changed`);
    assert.equal(node.hasChanges, false);
  }

  const changedValues = [
    ["/case", "A", "a"],
    ["/spaces", "a b", "ab"],
    ["/unicode", "é", "e\u0301"],
    ["/tinyChange", 0.3, 0.30000000000000004],
  ];

  for (const [path, oldValue, newValue] of changedValues) {
    const node = nodeAt(model, path);
    assert.equal(node.status, "changed", `${path} must be reported as changed`);
    assert.equal(node.oldValue, oldValue);
    assert.equal(node.newValue, newValue);
  }
});

check("array-index fixture compares by index and reports no movement", () => {
  const model = diffFixtures("array-index-before.json", "array-index-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 0,
    changed: 2,
    typeChanged: 0,
    total: 3,
  });

  const first = nodeAt(model, "/0");
  assert.equal(first.status, "changed");
  assert.equal(first.oldValue, 10);
  assert.equal(first.newValue, 5);

  const second = nodeAt(model, "/1");
  assert.equal(second.status, "changed");
  assert.equal(second.oldValue, 20);
  assert.equal(second.newValue, 10);

  const third = nodeAt(model, "/2");
  assert.equal(third.status, "added");
  assert.equal(third.oldValue, undefined);
  assert.equal(third.newValue, 20);

  assert.equal(model.root.status, "unchanged");
  assert.equal(model.root.directCount, 0);
  assert.equal(model.root.subtreeCount, 3);
});

check("array-object fixture compares object fields and added elements by index", () => {
  const model = diffFixtures("array-object-before.json", "array-object-after.json");

  assert.deepEqual(model.summary, {
    added: 1,
    removed: 0,
    changed: 1,
    typeChanged: 0,
    total: 2,
  });

  const name = nodeAt(model, "/0/name");
  assert.equal(name.status, "changed");
  assert.equal(name.oldValue, "A");
  assert.equal(name.newValue, "A2");

  assert.equal(nodeAt(model, "/1").status, "unchanged");
  assert.equal(nodeAt(model, "/1").hasChanges, false);

  const addedItem = nodeAt(model, "/2");
  assert.equal(addedItem.status, "added");
  assert.deepEqual(addedItem.newValue, { id: 3, name: "C" });
  assert.equal(addedItem.directCount, 1);

  assert.equal(nodeAt(model, "/2/id").status, "added");
  assert.equal(nodeAt(model, "/2/id").newValue, 3);
  assert.equal(nodeAt(model, "/2/id").directCount, 0);
  assert.equal(nodeAt(model, "/2/name").status, "added");
  assert.equal(nodeAt(model, "/2/name").newValue, "C");
  assert.equal(nodeAt(model, "/2/name").directCount, 0);
});

check("whole-container fixture marks full subtrees and counts only four outer containers", () => {
  const model = diffFixtures("whole-container-before.json", "whole-container-after.json");

  assert.deepEqual(model.summary, {
    added: 2,
    removed: 2,
    changed: 0,
    typeChanged: 0,
    total: 4,
  });
  assert.deepEqual(sortedCountedPaths(model), [
    "/addedArray",
    "/addedObject",
    "/removedArray",
    "/removedObject",
  ]);

  const removedExpected = new Map([
    ["/removedObject", { label: "old", items: [1, 2] }],
    ["/removedObject/label", "old"],
    ["/removedObject/items", [1, 2]],
    ["/removedObject/items/0", 1],
    ["/removedObject/items/1", 2],
    ["/removedArray", [3, 4]],
    ["/removedArray/0", 3],
    ["/removedArray/1", 4],
  ]);
  const addedExpected = new Map([
    ["/addedObject", { label: "new", items: [5, 6] }],
    ["/addedObject/label", "new"],
    ["/addedObject/items", [5, 6]],
    ["/addedObject/items/0", 5],
    ["/addedObject/items/1", 6],
    ["/addedArray", [7, 8]],
    ["/addedArray/0", 7],
    ["/addedArray/1", 8],
  ]);

  for (const [path, oldValue] of removedExpected) {
    const node = nodeAt(model, path);
    assert.equal(node.status, "removed", `${path} must be removed`);
    assert.deepEqual(node.oldValue, oldValue);
    assert.equal(node.newValue, undefined);
    assert.equal(node.newType, null);
    assert.equal(node.isDerived, false);
  }

  for (const [path, newValue] of addedExpected) {
    const node = nodeAt(model, path);
    assert.equal(node.status, "added", `${path} must be added`);
    assert.deepEqual(node.newValue, newValue);
    assert.equal(node.oldValue, undefined);
    assert.equal(node.oldType, null);
    assert.equal(node.isDerived, false);
  }

  const keep = nodeAt(model, "/keep");
  assert.equal(keep.status, "unchanged");
  assert.equal(keep.oldValue, true);
  assert.equal(keep.newValue, true);
  assert.equal(keep.hasChanges, false);

  const removedObject = nodeAt(model, "/removedObject");
  assert.equal(removedObject.directCount, 1);
  assert.equal(removedObject.subtreeCount, 1);
  assert.equal(nodeAt(model, "/removedObject/label").directCount, 0);
  assert.equal(nodeAt(model, "/removedObject/label").subtreeCount, 0);
  assert.equal(nodeAt(model, "/removedObject/label").hasChanges, true);
  assert.equal(model.root.isDerived, true);
  assert.equal(model.root.directCount, 0);
  assert.equal(model.root.subtreeCount, 4);
});

check("duplicate keys, invalid JSON, and unsupported formats follow strict JSON rules", () => {
  const duplicateBefore = parseStrictJson(readFixture("duplicate-keys-before.json"));
  const duplicateAfter = parseStrictJson(readFixture("duplicate-keys-after.json"));

  assert.equal(duplicateBefore.ok, true);
  assert.equal(duplicateAfter.ok, true);
  assert.deepEqual(duplicateBefore.value, { dup: 2 });
  assert.deepEqual(duplicateAfter.value, { dup: 2 });
  assert.deepEqual(diffFixtures("duplicate-keys-before.json", "duplicate-keys-after.json").summary, {
    added: 0,
    removed: 0,
    changed: 0,
    typeChanged: 0,
    total: 0,
  });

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

console.log(`\nAll ${passedChecks} check-diff groups passed.`);
