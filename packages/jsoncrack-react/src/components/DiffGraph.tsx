"use client";

import React from "react";
import type { ViewPort } from "react-zoomable-ui";
import { JSONCrack } from "../JSONCrackComponent";
import type { JSONCrackRef } from "../JSONCrackComponent";
import type { DiffModel } from "../diff";
import { filterDiffGraph, isNodeLimitExceeded, mapDiffToGraph } from "../diff/graph";
import { getVisibleDiffPaths } from "../diff/visible";
import type { CanvasThemeMode, GraphData, LayoutDirection } from "../types";

export interface DiffGraphProps {
  model: DiffModel;
  maxRenderableNodes: number;
  onlyChanges?: boolean;
  theme?: CanvasThemeMode;
  layoutDirection?: LayoutDirection;
  showControls?: boolean;
  showGrid?: boolean;
  trackpadZoom?: boolean;
  centerOnLayout?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onParse?: (graph: GraphData) => void;
  onViewportCreate?: (viewPort: ViewPort) => void;
  renderNodeLimitExceeded?: (nodeCount: number, maxRenderableNodes: number) => React.ReactNode;
}

const DiffGraphBase = React.forwardRef<JSONCrackRef, DiffGraphProps>(
  (
    {
      model,
      maxRenderableNodes,
      onlyChanges = true,
      theme,
      layoutDirection,
      showControls,
      showGrid,
      trackpadZoom,
      centerOnLayout,
      className,
      style,
      onParse,
      onViewportCreate,
      renderNodeLimitExceeded,
    },
    ref
  ) => {
    const fullGraph = React.useMemo(() => mapDiffToGraph(model), [model]);
    const aboveLimit = React.useMemo(
      () => isNodeLimitExceeded(fullGraph, maxRenderableNodes),
      [fullGraph, maxRenderableNodes]
    );
    const renderedGraph = React.useMemo(() => {
      if (aboveLimit) return fullGraph;
      return filterDiffGraph(fullGraph, getVisibleDiffPaths(model, onlyChanges));
    }, [aboveLimit, fullGraph, model, onlyChanges]);

    return (
      <JSONCrack
        ref={ref}
        graph={renderedGraph}
        diff
        maxRenderableNodes={maxRenderableNodes}
        theme={theme}
        layoutDirection={layoutDirection}
        showControls={showControls}
        showGrid={showGrid}
        trackpadZoom={trackpadZoom}
        centerOnLayout={centerOnLayout}
        className={className}
        style={style}
        onParse={onParse}
        onViewportCreate={onViewportCreate}
        renderNodeLimitExceeded={renderNodeLimitExceeded}
      />
    );
  }
);

DiffGraphBase.displayName = "DiffGraph";

export const DiffGraph = React.memo(DiffGraphBase);
