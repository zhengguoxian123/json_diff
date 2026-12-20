export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonValueType = "object" | "array" | "string" | "number" | "boolean" | "null";

export type DiffStatus = "unchanged" | "added" | "removed" | "changed" | "typeChanged";

export interface DiffCounts {
  added: number;
  removed: number;
  changed: number;
  typeChanged: number;
  total: number;
}

export interface StrictJsonParseSuccess {
  ok: true;
  value: JsonValue;
}

export interface StrictJsonParseFailure {
  ok: false;
  error: string;
}

export type StrictJsonParseResult = StrictJsonParseSuccess | StrictJsonParseFailure;

export interface DiffNode {
  path: string;
  key: string | null;
  parentPath: string | null;
  depth: number;
  status: DiffStatus;
  oldValue: JsonValue | undefined;
  newValue: JsonValue | undefined;
  oldType: JsonValueType | null;
  newType: JsonValueType | null;
  hasChanges: boolean;
  isDerived: boolean;
  directCount: number;
  subtreeCount: number;
  directCounts: DiffCounts;
  subtreeCounts: DiffCounts;
  children: DiffNode[];
}

export interface DiffModel {
  root: DiffNode;
  nodes: DiffNode[];
  summary: DiffCounts;
  hasChanges: boolean;
}

export interface DiffJsonTextSuccess {
  ok: true;
  before: JsonValue;
  after: JsonValue;
  model: DiffModel;
}

export interface DiffJsonTextFailure {
  ok: false;
  side: "before" | "after";
  error: string;
}

export type DiffJsonTextResult = DiffJsonTextSuccess | DiffJsonTextFailure;
