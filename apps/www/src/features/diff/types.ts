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
  | { type: "parse-error"; side: DiffSide; message: string }
  | { type: "diff-error"; message: string };

export type DiffError =
  | { kind: "file"; side: DiffSide; message: string }
  | { kind: "parse"; side: DiffSide; message: string }
  | { kind: "timeout"; stage: DiffStage; message: string }
  | { kind: "diff"; message: string };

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
  error: DiffError | null;
  limit: DiffNodeLimit | null;
}
