import React from "react";
import Head from "next/head";
import { Button } from "@mantine/core";
import { SUPPORTED_LIMIT } from "../../constants/graph";
import PageLayout from "../../layout/PageLayout";
import { DiffInputPanel } from "./DiffInputPanel";
import { DiffResult } from "./DiffResult";
import { getComparisonStatusText } from "./messages";
import { getSideErrorMessage } from "./state";
import {
  ActionsRow,
  DiffForm,
  DiffHeader,
  DiffMain,
  DiffSubtitle,
  DiffTitle,
  InputGrid,
  StatusText,
} from "./styles";
import { useDiffComparison } from "./useDiffComparison";

export const DiffPage = () => {
  const maxRenderableNodes = Number.isFinite(SUPPORTED_LIMIT) ? SUPPORTED_LIMIT : 1500;
  const { state, isRunning, setText, selectFile, compare } = useDiffComparison(maxRenderableNodes);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void compare();
  };

  return (
    <PageLayout>
      <Head>
        <title>JSON Diff | JSON Crack</title>
        <meta
          name="description"
          content="Compare Before and After JSON documents locally in your browser."
        />
        <link rel="canonical" href="https://jsoncrack.com/diff" />
      </Head>

      <DiffMain
        data-testid="diff-page"
        data-status={state.status}
        data-stage={state.stage ?? undefined}
      >
        <DiffHeader>
          <DiffTitle>JSON Diff</DiffTitle>
          <DiffSubtitle>
            Compare a Before and After JSON document locally in your browser. Paste JSON text or
            choose local .json files, then compare.
          </DiffSubtitle>
        </DiffHeader>

        <DiffForm aria-label="JSON diff inputs" onSubmit={handleSubmit}>
          <InputGrid>
            <DiffInputPanel
              side="before"
              label="Before"
              hint="Original JSON"
              value={state.beforeText}
              fileName={state.beforeFileName}
              errorMessage={getSideErrorMessage(state.error, "before")}
              disabled={isRunning}
              onChange={value => setText("before", value)}
              onSelectFile={file => {
                void selectFile("before", file);
              }}
            />
            <DiffInputPanel
              side="after"
              label="After"
              hint="Updated JSON"
              value={state.afterText}
              fileName={state.afterFileName}
              errorMessage={getSideErrorMessage(state.error, "after")}
              disabled={isRunning}
              onChange={value => setText("after", value)}
              onSelectFile={file => {
                void selectFile("after", file);
              }}
            />
          </InputGrid>

          <ActionsRow>
            <StatusText
              aria-live="polite"
              data-testid="diff-status"
              data-status={state.status}
              data-stage={state.stage ?? undefined}
            >
              {getComparisonStatusText(state)}
            </StatusText>
            <Button
              type="submit"
              color="brightBlue"
              size="md"
              radius="md"
              loading={isRunning}
              disabled={isRunning}
              data-testid="compare-button"
            >
              {isRunning ? "Comparing..." : "Compare"}
            </Button>
          </ActionsRow>
        </DiffForm>

        <DiffResult
          model={state.model}
          status={state.status}
          stage={state.stage}
          error={state.error}
          limit={state.limit}
          maxRenderableNodes={maxRenderableNodes}
        />
      </DiffMain>
    </PageLayout>
  );
};
