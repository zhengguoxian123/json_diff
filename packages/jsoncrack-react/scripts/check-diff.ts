import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  compareJsonText,
  compareJsonValues,
  filterDiffGraph,
  findDiffNode,
  getVisibleDiffGraph,
  getVisibleDiffPaths,
  isNodeLimitExceeded,
  mapDiffToGraph,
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

function mappedFixtures(beforeName, afterName) {
  const model = diffFixtures(beforeName, afterName);
  return { model, graph: mapDiffToGraph(model) };
}

function graphNodeAt(graph, path) {
  const node = graph.nodes.find(candidate => candidate.diffPath === path);
  assert.ok(node, `expected a graph node at ${path}`);
  return node;
}

function graphRows(graph) {
  return graph.nodes.flatMap(node => node.text.map(row => ({ node, row })));
}

function graphRowAt(graph, path) {
  const entry = graphRows(graph).find(candidate => candidate.row.diffPath === path);
  assert.ok(entry, `expected a graph row at ${path}`);
  return entry.row;
}

function graphEdgeTo(graph, targetPath) {
  const targetNode = graphNodeAt(graph, targetPath);
  const edge = graph.edges.find(candidate => candidate.to === targetNode.id);
  assert.ok(edge, `expected a graph edge to ${targetPath}`);
  return edge;
}

function collectArtifactSources(filePath, visited = new Set()) {
  if (visited.has(filePath)) return [];
  visited.add(filePath);

  const source = readFileSync(filePath, "utf8");
  const dependencies = [...source.matchAll(/from\s+["'](\.\/[^"']+)["']/g)].map(match =>
    resolve(dirname(filePath), match[1])
  );

  return [
    source,
    ...dependencies.flatMap(dependency => collectArtifactSources(dependency, visited)),
  ];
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
  assert.doesNotMatch(diffArtifact, /\bDiffGraph\b/);
  assert.doesNotMatch(diffArtifact, /\bJSONCrack\b/);
  assert.doesNotMatch(diffArtifact, /\bSUPPORTED_LIMIT\b/);
  assert.doesNotMatch(diffArtifact, /\b1500\b/);
  for (const source of collectArtifactSources(diffArtifactPath)) {
    assert.doesNotMatch(source, forbiddenImport);
  }
  assert.match(diffArtifact, /\bcompareJsonText\b/);
  assert.match(diffArtifact, /\bcompareJsonValues\b/);
  assert.match(diffArtifact, /\bmapDiffToGraph\b/);
  assert.match(diffArtifact, /\bgetVisibleDiffPaths\b/);
  assert.match(diffArtifact, /\bisNodeLimitExceeded\b/);
  assert.match(indexArtifact, /\bDiffGraph\b/);
  assert.match(indexArtifact, /\bJSONCrack\b/);
  assert.match(indexArtifact, /\bparseGraph\b/);
  assert.match(indexArtifact, /\bmapDiffToGraph\b/);
  assert.match(indexArtifact, /\bgetVisibleDiffGraph\b/);
  assert.match(indexArtifact, /\bisNodeLimitExceeded\b/);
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
      model.nodes.every(node => node.status === "unchanged" && !node.hasChanges && !node.isDerived),
      true
    );

    const graph = mapDiffToGraph(model);
    assert.equal(graph.nodes.length, 2);
    assert.equal(graph.edges.length, 1);
    assert.equal(
      graph.nodes.every(
        node =>
          node.diffStatus === "unchanged" &&
          node.hasDiffDescendant === false &&
          typeof node.diffPath === "string"
      ),
      true
    );
    assert.equal(
      graphRows(graph).every(
        ({ row }) =>
          row.diffStatus === "unchanged" &&
          row.hasDiffDescendant === false &&
          typeof row.diffPath === "string"
      ),
      true
    );
    assert.equal(
      graph.edges.every(
        edge => edge.diffStatus === "unchanged" && typeof edge.diffPath === "string"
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

  const graph = mapDiffToGraph(model);
  assert.equal(graph.nodes.length, 2);
  assert.equal(graph.edges.length, 1);

  const rootNode = graphNodeAt(graph, "/");
  assert.equal(rootNode.diffStatus, "unchanged");
  assert.equal(rootNode.hasDiffDescendant, true);
  assert.equal(rootNode.text.length, 3);

  const userNode = graphNodeAt(graph, "/user");
  assert.deepEqual(userNode.path, ["user"]);
  assert.equal(userNode.diffStatus, "unchanged");
  assert.equal(userNode.hasDiffDescendant, true);
  assert.equal(userNode.text.length, 2);

  const userRow = graphRowAt(graph, "/user");
  assert.equal(userRow.type, "object");
  assert.equal(userRow.childrenCount, 2);
  assert.deepEqual(userRow.to, [userNode.id]);
  assert.equal(userRow.diffStatus, "unchanged");
  assert.equal(userRow.hasDiffDescendant, true);
  assert.equal(graphRowAt(graph, "/active").diffStatus, "removed");
  assert.equal(graphRowAt(graph, "/active").diffOldValue, true);
  assert.equal(graphRowAt(graph, "/role").diffStatus, "added");
  assert.equal(graphRowAt(graph, "/role").diffNewValue, "student");
  assert.equal(graphRowAt(graph, "/user/name").diffStatus, "unchanged");
  assert.equal(graphRowAt(graph, "/user/age").diffStatus, "changed");
  assert.equal(graphRowAt(graph, "/user/age").diffOldValue, 20);
  assert.equal(graphRowAt(graph, "/user/age").diffNewValue, 21);

  const userEdge = graphEdgeTo(graph, "/user");
  assert.equal(userEdge.from, rootNode.id);
  assert.equal(userEdge.to, userNode.id);
  assert.equal(userEdge.text, "user");
  assert.equal(userEdge.diffPath, "/user");
  assert.equal(userEdge.diffStatus, "changed");

  const visibleGraph = filterDiffGraph(graph, visible);
  assert.notEqual(visibleGraph, graph);
  assert.equal(visibleGraph.nodes.length, 2);
  assert.equal(visibleGraph.edges.length, 1);
  assert.equal(
    graphRows(visibleGraph).some(({ row }) => row.diffPath === "/user/age"),
    true
  );
  assert.equal(
    graphRows(visibleGraph).some(({ row }) => row.diffPath === "/user/name"),
    false
  );
  assert.equal(
    graphRows(graph).some(({ row }) => row.diffPath === "/user/name"),
    true
  );

  const fullGraph = getVisibleDiffGraph(model, false);
  assert.equal(fullGraph.nodes.length, 2);
  assert.equal(fullGraph.edges.length, 1);
  assert.equal(
    graphRows(fullGraph).some(({ row }) => row.diffPath === "/user/name"),
    true
  );
});

check("diff graph node widths fit rendered diff text", () => {
  const graph = mapDiffToGraph(compareJsonValues([10, 20], [5, 10, 20]));
  const firstNode = graphNodeAt(graph, "/0");
  const secondNode = graphNodeAt(graph, "/1");
  const addedNode = graphNodeAt(graph, "/2");

  assert.equal(firstNode.diffStatus, "changed");
  assert.equal(secondNode.diffStatus, "changed");
  assert.equal(addedNode.diffStatus, "added");
  assert.equal(firstNode.width >= "10 → 5".length * 8 + 24, true);
  assert.equal(secondNode.width >= "20 → 10".length * 8 + 24, true);
  assert.equal(addedNode.width >= 45, true);

  const visual = mappedFixtures("visual-states-before.json", "visual-states-after.json");
  const nestedNode = graphNodeAt(visual.graph, "/nested");
  const changedObjectLine = 'changedChild: "before" → "after"';
  assert.equal(nestedNode.width >= changedObjectLine.length * 8 + 24, true);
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

check("merged graph preserves complete added and removed container subtrees", () => {
  const { model, graph } = mappedFixtures(
    "whole-container-before.json",
    "whole-container-after.json"
  );

  assert.equal(graph.nodes.length, 11);
  assert.equal(graph.edges.length, 10);
  assert.equal(graph.nodes.filter(node => node.diffStatus === "removed").length, 5);
  assert.equal(graph.nodes.filter(node => node.diffStatus === "added").length, 5);
  assert.equal(
    graph.nodes.every(node => typeof node.diffPath === "string"),
    true
  );
  assert.equal(
    graphRows(graph).every(({ row }) => typeof row.diffPath === "string"),
    true
  );
  assert.equal(
    graph.edges.every(edge => typeof edge.diffPath === "string"),
    true
  );

  const removedObject = graphNodeAt(graph, "/removedObject");
  assert.equal(removedObject.diffStatus, "removed");
  assert.equal(removedObject.diffOldType, "object");
  assert.equal(removedObject.diffNewType, null);
  assert.deepEqual(removedObject.diffOldValue, { label: "old", items: [1, 2] });
  assert.equal(removedObject.diffNewValue, undefined);
  assert.equal(removedObject.hasDiffDescendant, true);
  assert.equal(removedObject.text.length, 2);

  const removedLabel = graphRowAt(graph, "/removedObject/label");
  assert.equal(removedLabel.diffStatus, "removed");
  assert.equal(removedLabel.diffOldValue, "old");
  assert.equal(removedLabel.diffOldType, "string");
  assert.equal(removedLabel.diffNewType, null);
  assert.equal(removedLabel.hasDiffDescendant, false);

  const removedItemsRow = graphRowAt(graph, "/removedObject/items");
  assert.equal(removedItemsRow.diffStatus, "removed");
  assert.equal(removedItemsRow.type, "array");
  assert.equal(removedItemsRow.childrenCount, 2);
  assert.deepEqual(removedItemsRow.diffOldValue, [1, 2]);
  assert.equal(removedItemsRow.to.length, 2);
  assert.equal(removedItemsRow.hasDiffDescendant, true);

  const removedItem0 = graphNodeAt(graph, "/removedObject/items/0");
  assert.equal(removedItem0.diffStatus, "removed");
  assert.equal(removedItem0.diffOldValue, 1);
  assert.equal(graphNodeAt(graph, "/removedObject/items/1").diffOldValue, 2);
  const removedItemEdge = graphEdgeTo(graph, "/removedObject/items/0");
  assert.equal(removedItemEdge.from, removedObject.id);
  assert.equal(removedItemEdge.text, "items");
  assert.equal(removedItemEdge.diffStatus, "removed");

  const removedArrayRow = graphRowAt(graph, "/removedArray");
  assert.equal(removedArrayRow.diffStatus, "removed");
  assert.equal(removedArrayRow.type, "array");
  assert.equal(removedArrayRow.childrenCount, 2);
  assert.deepEqual(removedArrayRow.diffOldValue, [3, 4]);
  assert.equal(removedArrayRow.to.length, 2);
  assert.equal(removedArrayRow.hasDiffDescendant, true);
  assert.equal(graphNodeAt(graph, "/removedArray/0").diffOldValue, 3);
  assert.equal(graphNodeAt(graph, "/removedArray/1").diffOldValue, 4);
  assert.equal(graphEdgeTo(graph, "/removedArray/0").text, "removedArray");
  assert.equal(graphEdgeTo(graph, "/removedArray/0").diffStatus, "removed");

  const addedObject = graphNodeAt(graph, "/addedObject");
  assert.equal(addedObject.diffStatus, "added");
  assert.equal(addedObject.diffOldType, null);
  assert.equal(addedObject.diffNewType, "object");
  assert.deepEqual(addedObject.diffNewValue, { label: "new", items: [5, 6] });
  assert.equal(addedObject.diffOldValue, undefined);
  assert.equal(addedObject.hasDiffDescendant, true);

  const addedLabel = graphRowAt(graph, "/addedObject/label");
  assert.equal(addedLabel.diffStatus, "added");
  assert.equal(addedLabel.diffNewValue, "new");
  assert.equal(addedLabel.diffOldType, null);
  assert.equal(addedLabel.diffNewType, "string");
  assert.equal(addedLabel.hasDiffDescendant, false);

  const addedItemsRow = graphRowAt(graph, "/addedObject/items");
  assert.equal(addedItemsRow.diffStatus, "added");
  assert.equal(addedItemsRow.type, "array");
  assert.equal(addedItemsRow.childrenCount, 2);
  assert.deepEqual(addedItemsRow.diffNewValue, [5, 6]);
  assert.equal(addedItemsRow.to.length, 2);
  assert.equal(addedItemsRow.hasDiffDescendant, true);

  const addedItem0 = graphNodeAt(graph, "/addedObject/items/0");
  assert.equal(addedItem0.diffStatus, "added");
  assert.equal(addedItem0.diffNewValue, 5);
  assert.equal(graphNodeAt(graph, "/addedObject/items/1").diffNewValue, 6);
  const addedItemEdge = graphEdgeTo(graph, "/addedObject/items/0");
  assert.equal(addedItemEdge.from, addedObject.id);
  assert.equal(addedItemEdge.text, "items");
  assert.equal(addedItemEdge.diffStatus, "added");

  const addedArrayRow = graphRowAt(graph, "/addedArray");
  assert.equal(addedArrayRow.diffStatus, "added");
  assert.equal(addedArrayRow.type, "array");
  assert.equal(addedArrayRow.childrenCount, 2);
  assert.deepEqual(addedArrayRow.diffNewValue, [7, 8]);
  assert.equal(addedArrayRow.to.length, 2);
  assert.equal(addedArrayRow.hasDiffDescendant, true);
  assert.equal(graphNodeAt(graph, "/addedArray/0").diffNewValue, 7);
  assert.equal(graphNodeAt(graph, "/addedArray/1").diffNewValue, 8);
  assert.equal(graphEdgeTo(graph, "/addedArray/0").text, "addedArray");
  assert.equal(graphEdgeTo(graph, "/addedArray/0").diffStatus, "added");

  const keepRow = graphRowAt(graph, "/keep");
  assert.equal(keepRow.diffStatus, "unchanged");
  assert.equal(keepRow.hasDiffDescendant, false);
  assert.equal(keepRow.diffOldValue, true);
  assert.equal(keepRow.diffNewValue, true);
  assert.equal(
    graph.edges.every(edge => edge.diffStatus !== "unchanged"),
    true
  );

  const visiblePaths = getVisibleDiffPaths(model, true);
  assert.equal(visiblePaths.has("/"), true);
  assert.equal(visiblePaths.has("/keep"), false);

  const visibleGraph = filterDiffGraph(graph, visiblePaths);
  assert.equal(visibleGraph.nodes.length, 11);
  assert.equal(visibleGraph.edges.length, 10);
  assert.equal(
    graphRows(visibleGraph).some(({ row }) => row.diffPath === "/keep"),
    false
  );
  assert.equal(graphRows(visibleGraph).length, graphRows(graph).length - 1);
  assert.equal(
    graphRows(graph).some(({ row }) => row.diffPath === "/keep"),
    true
  );
});

check("visual-states and edge-state graphs map row states and derived edges", () => {
  const visual = mappedFixtures("visual-states-before.json", "visual-states-after.json");

  assert.equal(visual.graph.nodes.length, 2);
  assert.equal(visual.graph.edges.length, 1);
  assert.equal(graphNodeAt(visual.graph, "/").diffStatus, "unchanged");
  assert.equal(graphNodeAt(visual.graph, "/").hasDiffDescendant, true);
  assert.equal(graphNodeAt(visual.graph, "/nested").diffStatus, "unchanged");
  assert.equal(graphNodeAt(visual.graph, "/nested").hasDiffDescendant, true);

  assert.equal(graphRowAt(visual.graph, "/unchanged").diffStatus, "unchanged");
  assert.equal(graphRowAt(visual.graph, "/unchanged").hasDiffDescendant, false);

  const changedRow = graphRowAt(visual.graph, "/changed");
  assert.equal(changedRow.diffStatus, "changed");
  assert.equal(changedRow.diffOldValue, 1);
  assert.equal(changedRow.diffNewValue, 2);

  const removedRow = graphRowAt(visual.graph, "/removed");
  assert.equal(removedRow.diffStatus, "removed");
  assert.equal(removedRow.diffOldValue, "old");
  assert.equal(removedRow.diffNewValue, undefined);

  const addedRow = graphRowAt(visual.graph, "/added");
  assert.equal(addedRow.diffStatus, "added");
  assert.equal(addedRow.diffOldValue, undefined);
  assert.equal(addedRow.diffNewValue, "new");

  const typeChangedRow = graphRowAt(visual.graph, "/typeChange");
  assert.equal(typeChangedRow.diffStatus, "typeChanged");
  assert.equal(typeChangedRow.diffOldType, "number");
  assert.equal(typeChangedRow.diffNewType, "string");
  assert.equal(typeChangedRow.diffOldValue, 1);
  assert.equal(typeChangedRow.diffNewValue, "1");

  const nestedRow = graphRowAt(visual.graph, "/nested");
  assert.equal(nestedRow.diffStatus, "unchanged");
  assert.equal(nestedRow.hasDiffDescendant, true);
  assert.equal(graphRowAt(visual.graph, "/nested/stable").diffStatus, "unchanged");
  assert.equal(graphRowAt(visual.graph, "/nested/stable").hasDiffDescendant, false);
  assert.equal(graphRowAt(visual.graph, "/nested/changedChild").diffStatus, "changed");
  assert.equal(graphRowAt(visual.graph, "/nested/changedChild").diffOldValue, "before");
  assert.equal(graphRowAt(visual.graph, "/nested/changedChild").diffNewValue, "after");
  assert.equal(graphEdgeTo(visual.graph, "/nested").diffStatus, "changed");

  const visualVisiblePaths = getVisibleDiffPaths(visual.model, true);
  assert.equal(visualVisiblePaths.has("/unchanged"), false);
  assert.equal(visualVisiblePaths.has("/nested/stable"), false);
  for (const path of [
    "/changed",
    "/removed",
    "/added",
    "/typeChange",
    "/nested",
    "/nested/changedChild",
  ]) {
    assert.equal(visualVisiblePaths.has(path), true, `${path} must remain visible`);
  }

  const visibleVisualGraph = filterDiffGraph(visual.graph, visualVisiblePaths);
  assert.equal(visibleVisualGraph.nodes.length, 2);
  assert.equal(visibleVisualGraph.edges.length, 1);
  assert.equal(
    graphRows(visibleVisualGraph).some(({ row }) => row.diffPath === "/unchanged"),
    false
  );
  assert.equal(
    graphRows(visibleVisualGraph).some(({ row }) => row.diffPath === "/nested/stable"),
    false
  );
  assert.equal(
    graphRows(visibleVisualGraph).some(({ row }) => row.diffPath === "/nested/changedChild"),
    true
  );

  const edge = mappedFixtures("edge-state-before.json", "edge-state-after.json");
  assert.equal(edge.graph.nodes.length, 2);
  assert.equal(edge.graph.edges.length, 1);
  assert.equal(graphNodeAt(edge.graph, "/child").diffStatus, "unchanged");
  assert.equal(graphNodeAt(edge.graph, "/child").hasDiffDescendant, true);
  assert.equal(graphRowAt(edge.graph, "/same").diffStatus, "unchanged");
  assert.equal(graphRowAt(edge.graph, "/child").hasDiffDescendant, true);
  assert.equal(graphRowAt(edge.graph, "/child/value").diffStatus, "changed");

  const childEdge = graphEdgeTo(edge.graph, "/child");
  assert.equal(childEdge.text, "child");
  assert.equal(childEdge.diffPath, "/child");
  assert.equal(childEdge.diffStatus, "changed");
});

check("explicit node limits count removed nodes and cannot be bypassed by filtering", () => {
  const under = mappedFixtures("node-limit-under-before.json", "node-limit-under-after.json");
  assert.equal(under.graph.nodes.length, 1999);
  assert.equal(under.graph.edges.length, 1998);
  const underRemoved = graphNodeAt(under.graph, "/1997");
  assert.equal(underRemoved.diffStatus, "removed");
  assert.equal(underRemoved.diffOldValue, 0);
  assert.equal(graphEdgeTo(under.graph, "/1997").diffStatus, "removed");
  assert.equal(isNodeLimitExceeded(under.graph, 2000), false);
  assert.equal(isNodeLimitExceeded(under.graph, 1999), false);
  assert.equal(isNodeLimitExceeded(under.graph, 1998), true);

  const underVisible = filterDiffGraph(under.graph, getVisibleDiffPaths(under.model, true));
  assert.equal(underVisible.nodes.length, 2);
  assert.equal(underVisible.edges.length, 1);
  assert.equal(
    underVisible.nodes.some(node => node.diffPath === "/0"),
    false
  );
  assert.equal(
    under.graph.nodes.some(node => node.diffPath === "/0"),
    true
  );

  const boundaryBefore = Array.from({ length: 1999 }, () => 0);
  const boundaryAfter = Array.from({ length: 1998 }, () => 0);
  const boundaryGraph = mapDiffToGraph(compareJsonValues(boundaryBefore, boundaryAfter));
  assert.equal(boundaryGraph.nodes.length, 2000);
  assert.equal(boundaryGraph.edges.length, 1999);
  assert.equal(graphNodeAt(boundaryGraph, "/1998").diffStatus, "removed");
  assert.equal(isNodeLimitExceeded(boundaryGraph, 2000), false);
  assert.equal(isNodeLimitExceeded(boundaryGraph, 1999), true);

  const over = mappedFixtures("node-limit-over-before.json", "node-limit-over-after.json");
  assert.equal(over.graph.nodes.length, 2001);
  assert.equal(over.graph.edges.length, 2000);
  const overRemoved = graphNodeAt(over.graph, "/1999");
  assert.equal(overRemoved.diffStatus, "removed");
  assert.equal(overRemoved.diffOldValue, 0);
  assert.equal(graphEdgeTo(over.graph, "/1999").diffStatus, "removed");
  assert.equal(isNodeLimitExceeded(over.graph, 2000), true);
  assert.equal(isNodeLimitExceeded(over.graph, 2001), false);

  const overVisible = filterDiffGraph(over.graph, getVisibleDiffPaths(over.model, true));
  assert.equal(overVisible.nodes.length, 2);
  assert.equal(overVisible.edges.length, 1);
  assert.equal(isNodeLimitExceeded(over.graph, 2000), true);
});

check("duplicate keys, invalid JSON, and unsupported formats follow strict JSON rules", () => {
  const duplicateBefore = parseStrictJson(readFixture("duplicate-keys-before.json"));
  const duplicateAfter = parseStrictJson(readFixture("duplicate-keys-after.json"));

  assert.equal(duplicateBefore.ok, true);
  assert.equal(duplicateAfter.ok, true);
  assert.deepEqual(duplicateBefore.value, { dup: 2 });
  assert.deepEqual(duplicateAfter.value, { dup: 2 });
  assert.deepEqual(
    diffFixtures("duplicate-keys-before.json", "duplicate-keys-after.json").summary,
    {
      added: 0,
      removed: 0,
      changed: 0,
      typeChanged: 0,
      total: 0,
    }
  );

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
