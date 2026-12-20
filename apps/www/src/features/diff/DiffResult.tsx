import React from "react";
import dynamic from "next/dynamic";
import { Loader } from "@mantine/core";
import type { DiffModel } from "jsoncrack-react";
import { DiffLimitExceeded } from "./DiffLimitExceeded";
import { getStageLabel } from "./messages";
import { getGlobalErrorMessage, getSideErrorMessage } from "./state";
import {
  CanvasFrame,
  CanvasPlaceholder,
  EmptyState,
  EmptyText,
  EmptyTitle,
  FieldError,
  LoadingRow,
  ResultBody,
  ResultHeader,
  ResultSection,
  ResultTitle,
  StaleNotice,
  StatusBadge,
} from "./styles";
import type { DiffComparisonStatus, DiffError, DiffNodeLimit, DiffStage } from "./types";

const DiffGraph = dynamic(() => import("./DiffGraphClient"), {
  ssr: false,
  loading: () => <CanvasPlaceholder>Loading diff graph...</CanvasPlaceholder>,
});

interface DiffResultProps {
  model: DiffModel | null;
  status: DiffComparisonStatus;
  stage: DiffStage | null;
  error: DiffError | null;
  limit: DiffNodeLimit | null;
  maxRenderableNodes: number;
}

const getBadge = (
  model: DiffModel | null,
  status: DiffComparisonStatus,
  error: DiffError | null,
  limit: DiffNodeLimit | null
): { label: string; tone: "idle" | "running" | "success" | "error" } => {
  if (limit) return { label: "Node limit exceeded", tone: "error" };
  if (status === "running") return { label: "Comparing", tone: "running" };
  if (error) return { label: "Failed", tone: "error" };
  if (model) return { label: "Ready", tone: "success" };
  return { label: "Idle", tone: "idle" };
};

export const DiffResult = ({
  model,
  status,
  stage,
  error,
  limit,
  maxRenderableNodes,
}: DiffResultProps) => {
  const badge = getBadge(model, status, error, limit);
  const globalError = getGlobalErrorMessage(error);
  const beforeError = getSideErrorMessage(error, "before");
  const afterError = getSideErrorMessage(error, "after");
  const sideError = beforeError
    ? { side: "Before", message: beforeError }
    : afterError
      ? { side: "After", message: afterError }
      : null;

  return (
    <ResultSection aria-labelledby="diff-result-title" data-testid="diff-result-section">
      <ResultHeader>
        <ResultTitle id="diff-result-title">Comparison result</ResultTitle>
        <StatusBadge data-tone={badge.tone} data-testid="diff-result-badge">
          {badge.label}
        </StatusBadge>
      </ResultHeader>

      <ResultBody>
        {limit ? (
          <DiffLimitExceeded nodeCount={limit.nodeCount} limit={limit.limit} />
        ) : model ? (
          <>
            {error ? (
              <StaleNotice role="status" data-testid="stale-result-notice">
                {sideError
                  ? `${sideError.side} input has an error. Showing the previous valid comparison.`
                  : "The latest comparison failed. Showing the previous valid comparison."}
              </StaleNotice>
            ) : null}

            {globalError ? (
              <FieldError role="alert" data-testid="diff-error">
                <strong>Comparison error</strong>
                <span>{globalError}</span>
              </FieldError>
            ) : null}

            <CanvasFrame data-testid="diff-graph">
              <DiffGraph
                model={model}
                maxRenderableNodes={maxRenderableNodes}
                theme="light"
                layoutDirection="RIGHT"
                showGrid
                centerOnLayout
                style={{ height: "100%" }}
              />
            </CanvasFrame>
          </>
        ) : status === "running" ? (
          <LoadingRow data-testid="diff-loading" aria-live="polite">
            <Loader size="sm" color="brightBlue" />
            <span>{getStageLabel(stage)}</span>
          </LoadingRow>
        ) : (
          <>
            {globalError ? (
              <FieldError role="alert" data-testid="diff-error">
                <strong>Comparison error</strong>
                <span>{globalError}</span>
              </FieldError>
            ) : null}
            <EmptyState
              data-testid="diff-empty-state"
              data-error-side={beforeError ? "before" : afterError ? "after" : undefined}
            >
              <EmptyTitle>
                {error ? "No comparison result" : "Compare two JSON documents"}
              </EmptyTitle>
              <EmptyText>
                {sideError
                  ? `${sideError.side} input has an error (${sideError.message}). Fix it and compare again.`
                  : globalError
                    ? "No partial result was produced. Fix the input and compare again."
                    : "Paste JSON into both fields or choose local .json files, then select Compare."}
              </EmptyText>
            </EmptyState>
          </>
        )}
      </ResultBody>
    </ResultSection>
  );
};
