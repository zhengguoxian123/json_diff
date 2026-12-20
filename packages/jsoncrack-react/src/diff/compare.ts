import { getJsonValueType, parseStrictJson } from "./parser";
import type {
  DiffCounts,
  DiffJsonTextResult,
  DiffModel,
  DiffNode,
  DiffStatus,
  JsonValue,
  JsonValueType,
} from "./types";

interface BuildContext {
  nodes: DiffNode[];
}

interface NodeSeed {
  path: string;
  key: string | null;
  parentPath: string | null;
  depth: number;
  status: DiffStatus;
  oldValue: JsonValue | undefined;
  newValue: JsonValue | undefined;
  oldType: JsonValueType | null;
  newType: JsonValueType | null;
  counted: boolean;
}

function createEmptyCounts(): DiffCounts {
  return {
    added: 0,
    removed: 0,
    changed: 0,
    typeChanged: 0,
    total: 0,
  };
}

function incrementCounts(counts: DiffCounts, status: DiffStatus): void {
  if (status === "added") {
    counts.added += 1;
  } else if (status === "removed") {
    counts.removed += 1;
  } else if (status === "changed") {
    counts.changed += 1;
  } else if (status === "typeChanged") {
    counts.typeChanged += 1;
  } else {
    return;
  }

  counts.total += 1;
}

function addCounts(target: DiffCounts, source: DiffCounts): void {
  target.added += source.added;
  target.removed += source.removed;
  target.changed += source.changed;
  target.typeChanged += source.typeChanged;
  target.total += source.total;
}

function escapePathSegment(segment: string): string {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}

function joinPath(parentPath: string, segment: string): string {
  const escapedSegment = escapePathSegment(segment);
  return parentPath === "/" ? `/${escapedSegment}` : `${parentPath}/${escapedSegment}`;
}

function getSortedOwnKeys(value: { [key: string]: JsonValue }): string[] {
  return Object.keys(value).sort();
}

function createNode(context: BuildContext, seed: NodeSeed): DiffNode {
  const directCounts = createEmptyCounts();

  if (seed.counted) {
    incrementCounts(directCounts, seed.status);
  }

  const node: DiffNode = {
    path: seed.path,
    key: seed.key,
    parentPath: seed.parentPath,
    depth: seed.depth,
    status: seed.status,
    oldValue: seed.oldValue,
    newValue: seed.newValue,
    oldType: seed.oldType,
    newType: seed.newType,
    hasChanges: seed.status !== "unchanged",
    isDerived: false,
    directCount: directCounts.total,
    subtreeCount: directCounts.total,
    directCounts,
    subtreeCounts: { ...directCounts },
    children: [],
  };

  context.nodes.push(node);
  return node;
}

function finalizeNode(node: DiffNode): DiffNode {
  const subtreeCounts = { ...node.directCounts };

  for (const child of node.children) {
    addCounts(subtreeCounts, child.subtreeCounts);
  }

  node.subtreeCounts = subtreeCounts;
  node.subtreeCount = subtreeCounts.total;
  node.hasChanges = node.status !== "unchanged" || subtreeCounts.total > 0;
  node.isDerived = node.status === "unchanged" && node.hasChanges;
  return node;
}

function buildAddedOrRemovedSubtree(
  context: BuildContext,
  path: string,
  key: string | null,
  parentPath: string | null,
  depth: number,
  status: "added" | "removed",
  value: JsonValue,
  counted: boolean
): DiffNode {
  const valueType = getJsonValueType(value);
  const node = createNode(context, {
    path,
    key,
    parentPath,
    depth,
    status,
    oldValue: status === "removed" ? value : undefined,
    newValue: status === "added" ? value : undefined,
    oldType: status === "removed" ? valueType : null,
    newType: status === "added" ? valueType : null,
    counted,
  });

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const indexKey = String(index);
      node.children.push(
        buildAddedOrRemovedSubtree(
          context,
          joinPath(path, indexKey),
          indexKey,
          path,
          depth + 1,
          status,
          value[index],
          false
        )
      );
    }
  } else if (valueType === "object") {
    const objectValue = value as { [key: string]: JsonValue };

    for (const childKey of getSortedOwnKeys(objectValue)) {
      node.children.push(
        buildAddedOrRemovedSubtree(
          context,
          joinPath(path, childKey),
          childKey,
          path,
          depth + 1,
          status,
          objectValue[childKey],
          false
        )
      );
    }
  }

  return finalizeNode(node);
}

function compareValues(
  context: BuildContext,
  path: string,
  key: string | null,
  parentPath: string | null,
  depth: number,
  before: JsonValue,
  after: JsonValue
): DiffNode {
  const beforeType = getJsonValueType(before);
  const afterType = getJsonValueType(after);

  if (beforeType !== afterType) {
    return finalizeNode(
      createNode(context, {
        path,
        key,
        parentPath,
        depth,
        status: "typeChanged",
        oldValue: before,
        newValue: after,
        oldType: beforeType,
        newType: afterType,
        counted: true,
      })
    );
  }

  if (beforeType === "object") {
    const beforeObject = before as { [key: string]: JsonValue };
    const afterObject = after as { [key: string]: JsonValue };
    const beforeKeys = new Set(Object.keys(beforeObject));
    const afterKeys = new Set(Object.keys(afterObject));
    const keys = Array.from(new Set([...beforeKeys, ...afterKeys])).sort();
    const node = createNode(context, {
      path,
      key,
      parentPath,
      depth,
      status: "unchanged",
      oldValue: before,
      newValue: after,
      oldType: beforeType,
      newType: afterType,
      counted: false,
    });

    for (const childKey of keys) {
      const childPath = joinPath(path, childKey);
      const inBefore = beforeKeys.has(childKey);
      const inAfter = afterKeys.has(childKey);
      let child: DiffNode;

      if (inBefore && inAfter) {
        child = compareValues(
          context,
          childPath,
          childKey,
          path,
          depth + 1,
          beforeObject[childKey],
          afterObject[childKey]
        );
      } else if (inBefore) {
        child = buildAddedOrRemovedSubtree(
          context,
          childPath,
          childKey,
          path,
          depth + 1,
          "removed",
          beforeObject[childKey],
          true
        );
      } else {
        child = buildAddedOrRemovedSubtree(
          context,
          childPath,
          childKey,
          path,
          depth + 1,
          "added",
          afterObject[childKey],
          true
        );
      }

      node.children.push(child);
    }

    return finalizeNode(node);
  }

  if (beforeType === "array") {
    const beforeArray = before as JsonValue[];
    const afterArray = after as JsonValue[];
    const maxLength = Math.max(beforeArray.length, afterArray.length);
    const node = createNode(context, {
      path,
      key,
      parentPath,
      depth,
      status: "unchanged",
      oldValue: before,
      newValue: after,
      oldType: beforeType,
      newType: afterType,
      counted: false,
    });

    for (let index = 0; index < maxLength; index += 1) {
      const indexKey = String(index);
      const childPath = joinPath(path, indexKey);
      const inBefore = index < beforeArray.length;
      const inAfter = index < afterArray.length;
      let child: DiffNode;

      if (inBefore && inAfter) {
        child = compareValues(
          context,
          childPath,
          indexKey,
          path,
          depth + 1,
          beforeArray[index],
          afterArray[index]
        );
      } else if (inBefore) {
        child = buildAddedOrRemovedSubtree(
          context,
          childPath,
          indexKey,
          path,
          depth + 1,
          "removed",
          beforeArray[index],
          true
        );
      } else {
        child = buildAddedOrRemovedSubtree(
          context,
          childPath,
          indexKey,
          path,
          depth + 1,
          "added",
          afterArray[index],
          true
        );
      }

      node.children.push(child);
    }

    return finalizeNode(node);
  }

  if (before === after) {
    return finalizeNode(
      createNode(context, {
        path,
        key,
        parentPath,
        depth,
        status: "unchanged",
        oldValue: before,
        newValue: after,
        oldType: beforeType,
        newType: afterType,
        counted: false,
      })
    );
  }

  return finalizeNode(
    createNode(context, {
      path,
      key,
      parentPath,
      depth,
      status: "changed",
      oldValue: before,
      newValue: after,
      oldType: beforeType,
      newType: afterType,
      counted: true,
    })
  );
}

export function compareJsonValues(before: JsonValue, after: JsonValue): DiffModel {
  const context: BuildContext = { nodes: [] };
  const root = compareValues(context, "/", null, null, 0, before, after);

  return {
    root,
    nodes: context.nodes,
    summary: { ...root.subtreeCounts },
    hasChanges: root.hasChanges,
  };
}

export function compareJsonText(beforeText: string, afterText: string): DiffJsonTextResult {
  const beforeResult = parseStrictJson(beforeText);

  if (!beforeResult.ok) {
    return { ok: false, side: "before", error: beforeResult.error };
  }

  const afterResult = parseStrictJson(afterText);

  if (!afterResult.ok) {
    return { ok: false, side: "after", error: afterResult.error };
  }

  return {
    ok: true,
    before: beforeResult.value,
    after: afterResult.value,
    model: compareJsonValues(beforeResult.value, afterResult.value),
  };
}
