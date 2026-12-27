import { getGlobalErrorMessage, getSideError } from "./state";
import type { DiffComparisonState, DiffStage } from "./types";

export const getStageLabel = (stage: DiffStage | null): string => {
  if (stage === "before") {
    return "Parsing Before JSON...";
  }

  if (stage === "after") {
    return "Parsing After JSON...";
  }

  if (stage === "diff") {
    return "Calculating differences...";
  }

  return "Preparing comparison...";
};

export const getComparisonStatusText = (state: DiffComparisonState): string => {
  if (state.status === "running") {
    return getStageLabel(state.stage);
  }

  if (state.limit) {
    return "Comparison failed: node limit exceeded.";
  }

  if (
    getSideError(state, "before") ||
    getSideError(state, "after") ||
    getGlobalErrorMessage(state)
  ) {
    return state.model
      ? "Comparison failed. Previous valid result is still shown."
      : "Comparison failed.";
  }

  if (state.model) {
    return "Comparison complete.";
  }

  return "Enter JSON in both fields, then compare.";
};
