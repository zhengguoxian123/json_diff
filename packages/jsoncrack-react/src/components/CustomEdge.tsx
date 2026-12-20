import React from "react";
import type { ViewPort } from "react-zoomable-ui";
import type { EdgeProps } from "reaflow";
import { Edge } from "reaflow";
import type { EdgeData } from "../types";
import { getDiffStatusColor } from "./nodeStyles";

type QueryRoot = {
  querySelector: (selector: string) => Element | null;
};

type CustomEdgeProps = EdgeProps & {
  viewPort: ViewPort | null;
  edgeTargetById: Map<string, string>;
  hostElement: QueryRoot | null;
  diffMode?: boolean;
};

const isQueryRoot = (value: unknown): value is QueryRoot => {
  return (
    typeof value === "object" &&
    value !== null &&
    "querySelector" in value &&
    typeof (value as QueryRoot).querySelector === "function"
  );
};

const CustomEdgeBase = ({
  viewPort,
  edgeTargetById,
  hostElement,
  diffMode = false,
  ...props
}: CustomEdgeProps) => {
  const [hovered, setHovered] = React.useState(false);
  const edgeData = props.properties as EdgeData | undefined;
  const edgeId = edgeData?.id;

  const handleClick = React.useCallback(() => {
    const targetNodeId = edgeId ? edgeTargetById.get(edgeId) : undefined;
    if (!targetNodeId) return;

    const queryRoot = isQueryRoot(hostElement)
      ? hostElement
      : typeof document !== "undefined"
        ? document
        : null;
    if (!queryRoot) return;

    const targetNodeDom = queryRoot.querySelector(
      `[data-id$="node-${targetNodeId}"]`
    ) as HTMLElement | null;

    if (targetNodeDom?.parentElement) {
      viewPort?.camera.centerFitElementIntoView(targetNodeDom.parentElement, {
        elementExtraMarginForZoom: 150,
      });
    }
  }, [hostElement, edgeId, edgeTargetById, viewPort]);

  if (diffMode) {
    const diffStatus = edgeData?.diffStatus ?? "unchanged";
    const stroke =
      diffStatus === "unchanged" ? "var(--edge-stroke)" : getDiffStatusColor(diffStatus);

    return (
      <Edge
        {...props}
        containerClassName={`edge-${props.id}`}
        style={{
          stroke,
          strokeWidth: diffStatus === "unchanged" ? 1.5 : 2,
          ...(diffStatus === "removed" && { strokeDasharray: "6 4" }),
          pointerEvents: "none",
        }}
      />
    );
  }

  return (
    <Edge
      containerClassName={`edge-${props.id}`}
      onClick={handleClick}
      onEnter={() => setHovered(true)}
      onLeave={() => setHovered(false)}
      style={{
        stroke: hovered ? "#3B82F6" : "var(--edge-stroke)",
        strokeWidth: 1.5,
      }}
      {...props}
    />
  );
};

export const CustomEdge = React.memo(CustomEdgeBase);
