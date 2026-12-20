import type { JSONPath, Node } from "jsonc-parser";
import type { DiffStatus, JsonValue, JsonValueType } from "./diff/types";

export interface NodeRow {
  key: string | null;
  value: string | number | null | boolean;
  type: Node["type"];
  childrenCount?: number;
  to?: string[];
  diffPath?: string;
  diffStatus?: DiffStatus;
  hasDiffDescendant?: boolean;
  diffOldValue?: JsonValue;
  diffNewValue?: JsonValue;
  diffOldType?: JsonValueType | null;
  diffNewType?: JsonValueType | null;
}

export interface NodeData {
  id: string;
  text: Array<NodeRow>;
  width: number;
  height: number;
  path?: JSONPath;
  parentKey?: string;
  parentType?: string;
  diffPath?: string;
  diffStatus?: DiffStatus;
  hasDiffDescendant?: boolean;
  diffOldValue?: JsonValue;
  diffNewValue?: JsonValue;
  diffOldType?: JsonValueType | null;
  diffNewType?: JsonValueType | null;
}

export interface EdgeData {
  id: string;
  from: string;
  to: string;
  text: string | null;
  diffPath?: string;
  diffStatus?: DiffStatus;
}

export interface GraphData {
  nodes: NodeData[];
  edges: EdgeData[];
}

export type LayoutDirection = "LEFT" | "RIGHT" | "DOWN" | "UP";

export type CanvasThemeMode = "light" | "dark";
