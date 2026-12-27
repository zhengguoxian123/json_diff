import React from "react";
import { mapDiffToGraph } from "jsoncrack-react/diff";
import { runDiffComparison } from "./runtime";
import type { DiffRuntimeRun } from "./runtime";
import { diffComparisonReducer, initialDiffComparisonState } from "./state";
import type { DiffSide } from "./types";

const isJsonFile = (file: File): boolean => file.name.toLowerCase().endsWith(".json");

export const useDiffComparison = (maxRenderableNodes: number) => {
  const [state, dispatch] = React.useReducer(diffComparisonReducer, initialDiffComparisonState);
  const activeRunRef = React.useRef<DiffRuntimeRun | null>(null);
  const runIdRef = React.useRef(0);
  const fileReadIdRef = React.useRef<Record<DiffSide, number>>({ before: 0, after: 0 });
  const isRunning = state.status === "running";

  React.useEffect(() => {
    return () => {
      runIdRef.current += 1;
      activeRunRef.current?.cancel();
      activeRunRef.current = null;
    };
  }, []);

  const setText = React.useCallback((side: DiffSide, text: string) => {
    dispatch({ type: "text-changed", side, text });
  }, []);

  const selectFile = React.useCallback(
    async (side: DiffSide, file: File) => {
      if (isRunning) return;

      if (!isJsonFile(file)) {
        dispatch({
          type: "file-error",
          side,
          message: "Only .json files are supported. Choose a local JSON file.",
        });
        return;
      }

      fileReadIdRef.current[side] += 1;
      const readId = fileReadIdRef.current[side];

      try {
        const text = await file.text();

        if (fileReadIdRef.current[side] !== readId) return;

        dispatch({ type: "file-loaded", side, name: file.name, text });
      } catch {
        if (fileReadIdRef.current[side] !== readId) return;

        dispatch({
          type: "file-error",
          side,
          message: "The selected file could not be read. Please choose the file again.",
        });
      }
    },
    [isRunning]
  );

  const compare = React.useCallback(async () => {
    if (isRunning) return;

    runIdRef.current += 1;
    const runId = runIdRef.current;

    activeRunRef.current?.cancel();
    dispatch({ type: "started" });

    const run = runDiffComparison(state.beforeText, state.afterText, {
      onStage: stage => {
        if (runIdRef.current === runId) {
          dispatch({ type: "stage-changed", stage });
        }
      },
    });
    activeRunRef.current = run;

    const outcome = await run.promise;

    if (runIdRef.current !== runId) return;

    activeRunRef.current = null;

    if (outcome.kind === "cancelled") {
      return;
    }

    if (outcome.kind === "parse-errors") {
      dispatch({ type: "parse-errors", errors: outcome.errors });
      return;
    }

    if (outcome.kind === "timeout") {
      if (outcome.stage === "before" || outcome.stage === "after") {
        dispatch({ type: "parse-timeout", side: outcome.stage, message: outcome.message });
      } else {
        dispatch({ type: "diff-timeout", message: outcome.message });
      }
      return;
    }

    if (outcome.kind === "diff-error") {
      dispatch({ type: "diff-error", message: outcome.message });
      return;
    }

    const fullGraph = mapDiffToGraph(outcome.model);
    const nodeCount = fullGraph.nodes.length;

    if (nodeCount > maxRenderableNodes) {
      dispatch({ type: "limit-exceeded", nodeCount, limit: maxRenderableNodes });
      return;
    }

    dispatch({ type: "succeeded", model: outcome.model });
  }, [isRunning, maxRenderableNodes, state.afterText, state.beforeText]);

  return {
    state,
    isRunning,
    setText,
    selectFile,
    compare,
  };
};
