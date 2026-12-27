import React from "react";
import dynamic from "next/dynamic";
import { Loader } from "@mantine/core";
import type { ViewPort } from "react-zoomable-ui";
import { DiffLegend } from "./DiffLegend";
import { DiffLimitExceeded } from "./DiffLimitExceeded";
import { DiffSummary } from "./DiffSummary";
import { DiffTreeView } from "./DiffTreeView";
import { getStageLabel } from "./messages";
import {
  getBadge,
  getEmptyStateTitle,
  getGlobalErrorMessage,
  getSideError,
  getStaleNotice,
  isInvalidInputError,
} from "./state";
import {
  CanvasFrame,
  CanvasPlaceholder,
  EmptyState,
  EmptyText,
  EmptyTitle,
  ErrorTitle,
  FieldError,
  LoadingRow,
  OnlyChangesButton,
  ResultBody,
  ResultHeader,
  ResultSection,
  ResultToolbar,
  ResultTitle,
  StaleNotice,
  StatusBadge,
  SwitchThumb,
  SwitchTrack,
  ToggleStateText,
  ViewOption,
  ViewSwitch,
} from "./styles";
import type { DiffComparisonState } from "./types";

const DiffGraph = dynamic(() => import("./DiffGraphClient"), {
  ssr: false,
  loading: () => <CanvasPlaceholder>Loading diff graph...</CanvasPlaceholder>,
});

type DiffViewMode = "canvas" | "tree";

interface DiffResultProps {
  state: DiffComparisonState;
  maxRenderableNodes: number;
  viewMode: DiffViewMode;
  onlyChanges: boolean;
  onViewModeChange: (viewMode: DiffViewMode) => void;
  onOnlyChangesChange: (onlyChanges: boolean) => void;
  resetViewportToken: number;
  centerOnLayout: boolean;
}

export const DiffResult = ({
  state,
  maxRenderableNodes,
  viewMode,
  onlyChanges,
  onViewModeChange,
  onOnlyChangesChange,
  resetViewportToken,
  centerOnLayout,
}: DiffResultProps) => {
  const { model, status, stage, limit } = state;
  const badge = getBadge(state);
  const staleNotice = getStaleNotice(state);
  const globalError = getGlobalErrorMessage(state);
  const beforeError = getSideError(state, "before");
  const afterError = getSideError(state, "after");
  const emptyStateTitle = getEmptyStateTitle(state);
  const hasInvalidInputError = isInvalidInputError(beforeError) || isInvalidInputError(afterError);
  const hasSideError = beforeError !== null || afterError !== null;

  const canvasRef = React.useRef<HTMLDivElement | null>(null);
  const viewportRef = React.useRef<ViewPort | null>(null);
  const resetPendingRef = React.useRef(false);

  const centerView = React.useCallback(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current?.querySelector(".jsoncrack-canvas") as HTMLElement | null;

    if (!viewport || !canvas) return;

    viewport.updateContainerSize();
    viewport.camera?.centerFitElementIntoView(canvas);
    resetPendingRef.current = false;
  }, []);

  React.useEffect(() => {
    resetPendingRef.current = true;
    centerView();
  }, [resetViewportToken, centerView]);

  React.useEffect(() => {
    if (viewMode !== "canvas") {
      viewportRef.current = null;
    }
  }, [viewMode]);

  const handleViewportCreate = React.useCallback(
    (viewport: ViewPort) => {
      viewportRef.current = viewport;

      if (resetPendingRef.current) {
        centerView();
      }
    },
    [centerView]
  );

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
            {staleNotice ? (
              <StaleNotice role="status" data-testid="stale-result-notice">
                {staleNotice}
              </StaleNotice>
            ) : null}

            {globalError && !staleNotice ? (
              <FieldError role="alert" data-testid="diff-error">
                <ErrorTitle>Comparison error</ErrorTitle>
                <span>{globalError}</span>
              </FieldError>
            ) : null}

            <ResultToolbar>
              <ViewSwitch role="group" aria-label="Result view">
                <ViewOption
                  type="button"
                  $active={viewMode === "canvas"}
                  aria-pressed={viewMode === "canvas"}
                  data-testid="diff-view-canvas"
                  onClick={() => onViewModeChange("canvas")}
                >
                  Canvas
                </ViewOption>
                <ViewOption
                  type="button"
                  $active={viewMode === "tree"}
                  aria-pressed={viewMode === "tree"}
                  data-testid="diff-view-tree"
                  onClick={() => onViewModeChange("tree")}
                >
                  Tree
                </ViewOption>
              </ViewSwitch>
              <OnlyChangesButton
                type="button"
                role="switch"
                aria-checked={onlyChanges}
                data-testid="only-changes-toggle"
                onClick={() => onOnlyChangesChange(!onlyChanges)}
              >
                <SwitchTrack $checked={onlyChanges} aria-hidden="true">
                  <SwitchThumb $checked={onlyChanges} />
                </SwitchTrack>
                <span>Only changes</span>
                <ToggleStateText data-testid="only-changes-state">
                  {onlyChanges ? "On" : "Off"}
                </ToggleStateText>
              </OnlyChangesButton>
            </ResultToolbar>

            <DiffSummary summary={model.summary} />
            <DiffLegend />

            {onlyChanges && model.summary.total === 0 ? (
              <EmptyState data-testid="diff-no-changes">
                <EmptyTitle>No differences found</EmptyTitle>
                <EmptyText>
                  Before and After JSON are semantically equal. Turn off &quot;Only changes&quot; to
                  inspect the full content.
                </EmptyText>
              </EmptyState>
            ) : viewMode === "canvas" ? (
              <CanvasFrame ref={canvasRef} data-testid="diff-graph">
                <DiffGraph
                  model={model}
                  onlyChanges={onlyChanges}
                  maxRenderableNodes={maxRenderableNodes}
                  theme="light"
                  layoutDirection="RIGHT"
                  showGrid
                  centerOnLayout={centerOnLayout}
                  onViewportCreate={handleViewportCreate}
                  style={{ height: "100%" }}
                />
              </CanvasFrame>
            ) : (
              <DiffTreeView model={model} onlyChanges={onlyChanges} />
            )}
          </>
        ) : status === "running" ? (
          <LoadingRow data-testid="diff-loading" aria-live="polite">
            <Loader size="sm" color="brightBlue" />
            <span>{getStageLabel(stage)}</span>
          </LoadingRow>
        ) : hasInvalidInputError ? (
          <EmptyState data-testid="diff-empty-state">
            <EmptyTitle>{emptyStateTitle}</EmptyTitle>
          </EmptyState>
        ) : globalError ? (
          <>
            <FieldError role="alert" data-testid="diff-error">
              <ErrorTitle>Comparison error</ErrorTitle>
              <span>{globalError}</span>
            </FieldError>
            <EmptyState data-testid="diff-empty-state">
              <EmptyTitle>{emptyStateTitle}</EmptyTitle>
              <EmptyText>
                No partial result was produced. Fix the input and compare again.
              </EmptyText>
            </EmptyState>
          </>
        ) : hasSideError ? (
          <EmptyState data-testid="diff-empty-state">
            <EmptyTitle>{emptyStateTitle}</EmptyTitle>
          </EmptyState>
        ) : (
          <EmptyState data-testid="diff-empty-state">
            <EmptyTitle>{emptyStateTitle}</EmptyTitle>
            <EmptyText>
              Paste JSON into both fields or choose local .json files, then select Compare.
            </EmptyText>
          </EmptyState>
        )}
      </ResultBody>
    </ResultSection>
  );
};
