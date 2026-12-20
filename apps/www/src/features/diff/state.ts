import type { DiffModel } from "jsoncrack-react";
import type { DiffComparisonState, DiffError, DiffSide } from "./types";

export const initialDiffComparisonState: DiffComparisonState = {
  beforeText: "",
  afterText: "",
  beforeFileName: null,
  afterFileName: null,
  status: "idle",
  stage: null,
  model: null,
  error: null,
  limit: null,
};

export type DiffComparisonAction =
  | { type: "text-changed"; side: DiffSide; text: string }
  | { type: "file-loaded"; side: DiffSide; name: string; text: string }
  | { type: "file-error"; side: DiffSide; message: string }
  | { type: "started" }
  | { type: "stage-changed"; stage: "after" | "diff" }
  | { type: "parse-error"; side: DiffSide; message: string }
  | { type: "parse-timeout"; side: DiffSide; message: string }
  | { type: "diff-error"; message: string }
  | { type: "diff-timeout"; message: string }
  | { type: "succeeded"; model: DiffModel }
  | { type: "limit-exceeded"; nodeCount: number; limit: number };

function clearSideError(error: DiffError | null, side: DiffSide): DiffError | null {
  if (!error) return null;

  if ((error.kind === "file" || error.kind === "parse") && error.side === side) {
    return null;
  }

  if (error.kind === "timeout" && error.stage === side) {
    return null;
  }

  return error;
}

function getStatusAfterInputChange(
  state: DiffComparisonState,
  nextError: DiffError | null
): DiffComparisonState["status"] {
  if (state.status !== "error") return state.status;
  if (state.limit || nextError) return "error";

  return state.model ? "success" : "idle";
}

export function diffComparisonReducer(
  state: DiffComparisonState,
  action: DiffComparisonAction
): DiffComparisonState {
  switch (action.type) {
    case "text-changed": {
      const nextError = clearSideError(state.error, action.side);

      if (action.side === "before") {
        return {
          ...state,
          beforeText: action.text,
          beforeFileName: null,
          error: nextError,
          status: getStatusAfterInputChange(state, nextError),
        };
      }

      return {
        ...state,
        afterText: action.text,
        afterFileName: null,
        error: nextError,
        status: getStatusAfterInputChange(state, nextError),
      };
    }
    case "file-loaded": {
      const nextError = clearSideError(state.error, action.side);

      if (action.side === "before") {
        return {
          ...state,
          beforeText: action.text,
          beforeFileName: action.name,
          error: nextError,
          status: getStatusAfterInputChange(state, nextError),
        };
      }

      return {
        ...state,
        afterText: action.text,
        afterFileName: action.name,
        error: nextError,
        status: getStatusAfterInputChange(state, nextError),
      };
    }
    case "file-error":
      return {
        ...state,
        stage: null,
        status: "error",
        error: { kind: "file", side: action.side, message: action.message },
      };
    case "started":
      return {
        ...state,
        status: "running",
        stage: "before",
        error: null,
        limit: null,
      };
    case "stage-changed":
      return {
        ...state,
        stage: action.stage,
      };
    case "parse-error":
      return {
        ...state,
        status: "error",
        stage: null,
        error: { kind: "parse", side: action.side, message: action.message },
      };
    case "parse-timeout":
      return {
        ...state,
        status: "error",
        stage: null,
        error: { kind: "timeout", stage: action.side, message: action.message },
      };
    case "diff-error":
      return {
        ...state,
        status: "error",
        stage: null,
        error: { kind: "diff", message: action.message },
      };
    case "diff-timeout":
      return {
        ...state,
        status: "error",
        stage: null,
        error: { kind: "timeout", stage: "diff", message: action.message },
      };
    case "succeeded":
      return {
        ...state,
        status: "success",
        stage: null,
        model: action.model,
        error: null,
        limit: null,
      };
    case "limit-exceeded":
      return {
        ...state,
        status: "error",
        stage: null,
        model: null,
        error: null,
        limit: { nodeCount: action.nodeCount, limit: action.limit },
      };
  }
}

export function getSideErrorMessage(error: DiffError | null, side: DiffSide): string | null {
  if (!error) return null;

  if ((error.kind === "file" || error.kind === "parse") && error.side === side) {
    return error.message;
  }

  if (error.kind === "timeout" && error.stage === side) {
    return error.message;
  }

  return null;
}

export function getGlobalErrorMessage(error: DiffError | null): string | null {
  if (!error) return null;

  if (error.kind === "diff") {
    return error.message;
  }

  if (error.kind === "timeout" && error.stage === "diff") {
    return error.message;
  }

  return null;
}
