import type { DiffModel } from "jsoncrack-react";
import type { DiffComparisonState, DiffSide, DiffSideError } from "./types";

export const STALE_RESULT_NOTICE = "Last valid result (current input is invalid)";
export const NO_RESULT_TITLE = "No comparison result";

export const initialDiffComparisonState: DiffComparisonState = {
  beforeText: "",
  afterText: "",
  beforeFileName: null,
  afterFileName: null,
  status: "idle",
  stage: null,
  model: null,
  sideErrors: { before: null, after: null },
  runtimeError: null,
  limit: null,
};

export type DiffComparisonAction =
  | { type: "text-changed"; side: DiffSide; text: string }
  | { type: "file-loaded"; side: DiffSide; name: string; text: string }
  | { type: "file-error"; side: DiffSide; message: string }
  | { type: "started" }
  | { type: "stage-changed"; stage: "after" | "diff" }
  | { type: "parse-errors"; errors: Partial<Record<DiffSide, string>> }
  | { type: "parse-timeout"; side: DiffSide; message: string }
  | { type: "diff-error"; message: string }
  | { type: "diff-timeout"; message: string }
  | { type: "succeeded"; model: DiffModel }
  | { type: "limit-exceeded"; nodeCount: number; limit: number };

export function diffComparisonReducer(
  state: DiffComparisonState,
  action: DiffComparisonAction
): DiffComparisonState {
  switch (action.type) {
    case "text-changed": {
      if (action.side === "before") {
        return {
          ...state,
          beforeText: action.text,
          beforeFileName: null,
        };
      }

      return {
        ...state,
        afterText: action.text,
        afterFileName: null,
      };
    }
    case "file-loaded": {
      if (action.side === "before") {
        return {
          ...state,
          beforeText: action.text,
          beforeFileName: action.name,
        };
      }

      return {
        ...state,
        afterText: action.text,
        afterFileName: action.name,
      };
    }
    case "file-error":
      return {
        ...state,
        stage: null,
        status: "error",
        sideErrors: {
          ...state.sideErrors,
          [action.side]: { kind: "file", message: action.message },
        },
        beforeText: action.side === "before" ? "" : state.beforeText,
        beforeFileName: action.side === "before" ? null : state.beforeFileName,
        afterText: action.side === "after" ? "" : state.afterText,
        afterFileName: action.side === "after" ? null : state.afterFileName,
      };
    case "started":
      return {
        ...state,
        status: "running",
        stage: "before",
        sideErrors: { before: null, after: null },
        runtimeError: null,
        limit: null,
      };
    case "stage-changed":
      return {
        ...state,
        stage: action.stage,
      };
    case "parse-errors":
      return {
        ...state,
        status: "error",
        stage: null,
        sideErrors: {
          before: action.errors.before ? { kind: "parse", message: action.errors.before } : null,
          after: action.errors.after ? { kind: "parse", message: action.errors.after } : null,
        },
        runtimeError: null,
        limit: null,
      };
    case "parse-timeout":
      return {
        ...state,
        status: "error",
        stage: null,
        sideErrors: {
          ...state.sideErrors,
          [action.side]: { kind: "parse-timeout", message: action.message },
        },
        runtimeError: null,
        limit: null,
      };
    case "diff-error":
      return {
        ...state,
        status: "error",
        stage: null,
        sideErrors: { before: null, after: null },
        runtimeError: { kind: "diff", message: action.message },
        limit: null,
      };
    case "diff-timeout":
      return {
        ...state,
        status: "error",
        stage: null,
        sideErrors: { before: null, after: null },
        runtimeError: { kind: "diff-timeout", message: action.message },
        limit: null,
      };
    case "succeeded":
      return {
        ...state,
        status: "success",
        stage: null,
        model: action.model,
        sideErrors: { before: null, after: null },
        runtimeError: null,
        limit: null,
      };
    case "limit-exceeded":
      return {
        ...state,
        status: "error",
        stage: null,
        model: null,
        sideErrors: { before: null, after: null },
        runtimeError: null,
        limit: { nodeCount: action.nodeCount, limit: action.limit },
      };
  }
}

export function getSideError(state: DiffComparisonState, side: DiffSide): DiffSideError | null {
  return state.sideErrors[side];
}

export function getGlobalErrorMessage(state: DiffComparisonState): string | null {
  return state.runtimeError?.message ?? null;
}

export function isInvalidInputError(
  error: DiffSideError | null | undefined
): error is Extract<DiffSideError, { kind: "parse" | "file" }> {
  return error?.kind === "parse" || error?.kind === "file";
}

export function getStaleNotice(state: DiffComparisonState): string | null {
  return state.model &&
    (isInvalidInputError(state.sideErrors.before) || isInvalidInputError(state.sideErrors.after))
    ? STALE_RESULT_NOTICE
    : null;
}

export function getBadge(state: DiffComparisonState) {
  if (state.limit) {
    return { label: "Node limit exceeded", tone: "error" as const };
  }

  if (state.status === "running") {
    return { label: "Comparing", tone: "running" as const };
  }

  if (isInvalidInputError(state.sideErrors.before) || isInvalidInputError(state.sideErrors.after)) {
    return { label: "Invalid JSON", tone: "error" as const };
  }

  if (
    state.runtimeError ||
    state.status === "error" ||
    state.sideErrors.before?.kind === "parse-timeout" ||
    state.sideErrors.after?.kind === "parse-timeout"
  ) {
    return { label: "Failed", tone: "error" as const };
  }

  if (state.model) {
    return {
      label: state.model.summary.total === 0 ? "No differences" : "Ready",
      tone: "success" as const,
    };
  }

  return { label: "Idle", tone: "idle" as const };
}

export function getEmptyStateTitle(state: DiffComparisonState): string {
  if (state.status === "error") {
    return NO_RESULT_TITLE;
  }

  return "Compare two JSON documents";
}
