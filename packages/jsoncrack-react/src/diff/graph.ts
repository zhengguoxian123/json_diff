import type { JSONPath } from "jsonc-parser";
import { getDiffDisplayText } from "../components/nodeStyles";
import type { EdgeData, GraphData, NodeData, NodeRow } from "../types";
import { calculateNodeSize } from "../utils/calculateNodeSize";
import type { DiffModel, DiffNode, DiffStatus, JsonValue, JsonValueType } from "./types";
import { getVisibleDiffPaths } from "./visible";

type ValueKind = "object" | "array" | "scalar";
type ParentType = "object" | "array";

interface GraphContext {
  nodes: NodeData[];
  edges: EdgeData[];
  nextNodeId: number;
  nextEdgeId: number;
}

const NO_ROW_VALUE = undefined as unknown as NodeRow["value"];

function hasDiffDescendant(node: DiffNode): boolean {
  return node.children.some(child => child.hasChanges);
}

export function getEffectiveDiffStatus(
  status: DiffStatus | undefined,
  hasDiffDescendantValue: boolean | undefined
): DiffStatus {
  if (status && status !== "unchanged") return status;
  return hasDiffDescendantValue ? "changed" : "unchanged";
}

function getValueKind(node: DiffNode): ValueKind {
  if (node.status === "typeChanged") return "scalar";

  const type = node.newType ?? node.oldType;
  if (type === "object") return "object";
  if (type === "array") return "array";
  return "scalar";
}

function isScalarValue(value: JsonValue | undefined): value is string | number | boolean | null {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

function toScalarRowValue(value: JsonValue | undefined): NodeRow["value"] {
  return isScalarValue(value) ? value : NO_ROW_VALUE;
}

function getRowValue(node: DiffNode): NodeRow["value"] {
  if (node.status === "removed") return toScalarRowValue(node.oldValue);
  if (node.status === "typeChanged") {
    return isScalarValue(node.newValue) ? node.newValue : toScalarRowValue(node.oldValue);
  }
  return toScalarRowValue(node.newValue ?? node.oldValue);
}

function getRowType(node: DiffNode): NodeRow["type"] {
  const type: JsonValueType | null = node.newType ?? node.oldType;
  return type ?? "null";
}

function getDiffMetadata(node: DiffNode): {
  diffPath: string;
  diffStatus: DiffStatus;
  hasDiffDescendant: boolean;
  diffOldValue?: JsonValue;
  diffNewValue?: JsonValue;
  diffOldType: JsonValueType | null;
  diffNewType: JsonValueType | null;
} {
  return {
    diffPath: node.path,
    diffStatus: node.status,
    hasDiffDescendant: hasDiffDescendant(node),
    ...(node.oldValue !== undefined && { diffOldValue: node.oldValue }),
    ...(node.newValue !== undefined && { diffNewValue: node.newValue }),
    diffOldType: node.oldType,
    diffNewType: node.newType,
  };
}

function getRowDisplayValue(row: NodeRow): string {
  const diffText = getDiffDisplayText(row);
  if (diffText !== null) return diffText;
  if (row.type === "object") return `{${row.childrenCount ?? 0} keys}`;
  if (row.type === "array") return `[${row.childrenCount ?? 0} items]`;
  if (row.value === null) return "null";
  return `${row.value}`;
}

function getDiffStatusSymbol(status?: DiffStatus): string {
  if (status === "added") return "+";
  if (status === "removed") return "-";
  if (status === "changed") return "~";
  if (status === "typeChanged") return "Δ";
  return "";
}

function getStatusPrefix(status?: DiffStatus): string {
  const symbol = getDiffStatusSymbol(status);
  return symbol ? `${symbol} ` : "";
}

function getSizedValueText(row: NodeRow): string {
  return `${getStatusPrefix(row.diffStatus)}${getRowDisplayValue(row)}`;
}

function updateNodeSize(node: NodeData): void {
  if (node.text.length === 0) {
    const size = calculateNodeSize("");
    node.width = size.width;
    node.height = size.height;
    return;
  }

  if (node.text.some(row => row.key !== null)) {
    const displayText = node.text.map(
      row =>
        [`${getStatusPrefix(row.diffStatus)}${row.key ?? ""}`, getRowDisplayValue(row)] as [
          string,
          string,
        ]
    );
    const size = calculateNodeSize(displayText);
    node.width = size.width;
    node.height = size.height;
    return;
  }

  const size = calculateNodeSize(getSizedValueText(node.text[0]));
  node.width = size.width;
  node.height = size.height;
}

function createNodeData(context: GraphContext, node: Omit<NodeData, "id">): NodeData {
  const createdNode: NodeData = {
    id: String(context.nextNodeId++),
    ...node,
  };

  context.nodes.push(createdNode);
  return createdNode;
}

function createEdge(
  context: GraphContext,
  from: string,
  to: string,
  text: string,
  target: DiffNode
): void {
  context.edges.push({
    id: String(context.nextEdgeId++),
    from,
    to,
    text,
    diffPath: target.path,
    diffStatus: getEffectiveDiffStatus(target.status, hasDiffDescendant(target)),
  });
}

function createLeafNode(
  context: GraphContext,
  node: DiffNode,
  jsonPath: JSONPath,
  parentKey: string | undefined,
  parentType: ParentType | undefined
): string {
  const row: NodeRow = {
    key: null,
    value: getRowValue(node),
    type: getRowType(node),
    ...getDiffMetadata(node),
  };
  const size = calculateNodeSize(getSizedValueText(row));
  const createdNode = createNodeData(context, {
    text: [row],
    width: size.width,
    height: size.height,
    path: jsonPath,
    ...(parentKey !== undefined && { parentKey }),
    ...(parentType && { parentType }),
    ...getDiffMetadata(node),
  });

  return createdNode.id;
}

function createArrayNode(
  context: GraphContext,
  node: DiffNode,
  jsonPath: JSONPath,
  parentKey: string | undefined,
  parentType: ParentType | undefined
): string {
  const childrenCount = node.children.length;
  const summary = `[${childrenCount} items]`;
  const summaryRow: NodeRow = {
    key: null,
    value: summary,
    type: "array",
    childrenCount,
    ...getDiffMetadata(node),
  };
  const size = calculateNodeSize(`${getStatusPrefix(node.status)}${summary}`);
  const createdNode = createNodeData(context, {
    text: [summaryRow],
    width: size.width,
    height: size.height,
    path: jsonPath,
    ...(parentKey !== undefined && { parentKey }),
    ...(parentType && { parentType }),
    ...getDiffMetadata(node),
  });

  for (const child of node.children) {
    const childPath = [...jsonPath, Number(child.key)];
    const childId = createGraphNode(context, child, childPath, node.key ?? undefined, "array");
    createEdge(context, createdNode.id, childId, "", child);
  }

  return createdNode.id;
}

function createObjectPropertyRow(
  context: GraphContext,
  parentNode: NodeData,
  child: DiffNode,
  childPath: JSONPath
): NodeRow {
  const kind = getValueKind(child);

  if (kind === "object") {
    if (child.children.length === 0) {
      return {
        key: child.key,
        value: NO_ROW_VALUE,
        type: "object",
        childrenCount: 0,
        ...getDiffMetadata(child),
      };
    }

    const childId = createObjectNode(context, child, childPath, child.key ?? undefined, "object");
    createEdge(context, parentNode.id, childId, child.key ?? "", child);

    return {
      key: child.key,
      value: NO_ROW_VALUE,
      type: "object",
      childrenCount: child.children.length,
      to: [childId],
      ...getDiffMetadata(child),
    };
  }

  if (kind === "array") {
    const targetIds: string[] = [];

    for (const element of child.children) {
      const elementPath = [...childPath, Number(element.key)];
      const elementId = createGraphNode(
        context,
        element,
        elementPath,
        child.key ?? undefined,
        "array"
      );
      targetIds.push(elementId);
      createEdge(context, parentNode.id, elementId, child.key ?? "", element);
    }

    return {
      key: child.key,
      value: NO_ROW_VALUE,
      type: "array",
      childrenCount: child.children.length,
      ...(targetIds.length > 0 && { to: targetIds }),
      ...getDiffMetadata(child),
    };
  }

  return {
    key: child.key,
    value: getRowValue(child),
    type: getRowType(child),
    ...getDiffMetadata(child),
  };
}

function createObjectNode(
  context: GraphContext,
  node: DiffNode,
  jsonPath: JSONPath,
  parentKey: string | undefined,
  parentType: ParentType | undefined
): string {
  const createdNode = createNodeData(context, {
    text: [],
    width: 0,
    height: 0,
    path: jsonPath,
    ...(parentKey !== undefined && { parentKey }),
    ...(parentType && { parentType }),
    ...getDiffMetadata(node),
  });

  for (const child of node.children) {
    const childPath = [...jsonPath, child.key ?? ""];
    createdNode.text.push(createObjectPropertyRow(context, createdNode, child, childPath));
  }

  if (createdNode.text.length === 0) {
    createdNode.text.push({
      key: null,
      value: "{0 keys}",
      type: "object",
      childrenCount: 0,
      ...getDiffMetadata(node),
    });
  }

  updateNodeSize(createdNode);

  return createdNode.id;
}

function createGraphNode(
  context: GraphContext,
  node: DiffNode,
  jsonPath: JSONPath,
  parentKey: string | undefined,
  parentType: ParentType | undefined
): string {
  const kind = getValueKind(node);

  if (kind === "array") {
    return createArrayNode(context, node, jsonPath, parentKey, parentType);
  }

  if (kind === "object") {
    return createObjectNode(context, node, jsonPath, parentKey, parentType);
  }

  return createLeafNode(context, node, jsonPath, parentKey, parentType);
}

export function mapDiffToGraph(model: DiffModel): GraphData {
  const context: GraphContext = {
    nodes: [],
    edges: [],
    nextNodeId: 1,
    nextEdgeId: 1,
  };
  const rootKind = getValueKind(model.root);

  if (rootKind === "array") {
    createArrayNode(context, model.root, [], undefined, undefined);
  } else if (rootKind === "object") {
    createObjectNode(context, model.root, [], undefined, "object");
  } else {
    createLeafNode(context, model.root, [], undefined, undefined);
  }

  return {
    nodes: context.nodes,
    edges: context.edges,
  };
}

export function filterDiffGraph(graph: GraphData, visiblePaths: ReadonlySet<string>): GraphData {
  const visibleNodeIds = new Set<string>();

  for (const node of graph.nodes) {
    if (node.diffPath === undefined || visiblePaths.has(node.diffPath)) {
      visibleNodeIds.add(node.id);
    }
  }

  const nodes = graph.nodes
    .filter(node => visibleNodeIds.has(node.id))
    .map(node => {
      const nextNode: NodeData = {
        ...node,
        text: node.text
          .filter(row => row.diffPath === undefined || visiblePaths.has(row.diffPath))
          .map(row => {
            if (!row.to) return { ...row };

            const visibleTargets = row.to.filter(id => visibleNodeIds.has(id));
            return {
              ...row,
              to: visibleTargets.length > 0 ? visibleTargets : undefined,
            };
          }),
      };

      updateNodeSize(nextNode);
      return nextNode;
    });
  const edges = graph.edges
    .filter(edge => visibleNodeIds.has(edge.from) && visibleNodeIds.has(edge.to))
    .map(edge => ({ ...edge }));

  return { nodes, edges };
}

export function getVisibleDiffGraph(model: DiffModel, onlyChanges: boolean): GraphData {
  const graph = mapDiffToGraph(model);
  return filterDiffGraph(graph, getVisibleDiffPaths(model, onlyChanges));
}

export function isNodeLimitExceeded(graph: GraphData, maxRenderableNodes: number): boolean {
  return graph.nodes.length > maxRenderableNodes;
}
