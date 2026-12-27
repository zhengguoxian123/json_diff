import type { DiffModel } from "jsoncrack-react";

export type DiffSide = "before" | "after";
export type DiffStage = DiffSide | "diff";

export interface DiffWorkerRequest {
  type: "compare";
  beforeText: string;
  afterText: string;
}

export type DiffWorkerResponse =
  | { type: "stage"; stage: "after" | "diff" }
  | { type: "result"; model: DiffModel }
  | { type: "parse-errors"; errors: Partial<Record<DiffSide, string>> }
  | { type: "diff-error"; message: string };

export type DiffSideError =
  | { kind: "file"; message: string }
  | { kind: "parse"; message: string }
  | { kind: "parse-timeout"; message: string };

export type DiffRuntimeError =
  | { kind: "diff"; message: string }
  | { kind: "diff-timeout"; message: string };

export interface DiffNodeLimit {
  nodeCount: number;
  limit: number;
}

export type DiffComparisonStatus = "idle" | "running" | "success" | "error";

export interface DiffComparisonState {
  beforeText: string;
  afterText: string;
  beforeFileName: string | null;
  afterFileName: string | null;
  status: DiffComparisonStatus;
  stage: DiffStage | null;
  model: DiffModel | null;
  sideErrors: Record<DiffSide, DiffSideError | null>;
  runtimeError: DiffRuntimeError | null;
  limit: DiffNodeLimit | null;
}
