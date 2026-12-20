import React from "react";
import type { DiffStatus } from "../diff/types";
import type { NodeData } from "../types";
import styles from "./Node.module.css";
import { TextRenderer } from "./TextRenderer";
import {
  getDiffDisplayText,
  getDiffStatusBackground,
  getDiffStatusColor,
  getTextColor,
} from "./nodeStyles";

type TextNodeProps = {
  node: NodeData;
  x: number;
  y: number;
  diffMode?: boolean;
};

const getDiffStatusSymbol = (status?: DiffStatus): string => {
  if (status === "added") return "+";
  if (status === "removed") return "-";
  if (status === "changed") return "~";
  if (status === "typeChanged") return "Δ";
  return "";
};

const TextNodeBase = ({ node, x, y, diffMode = false }: TextNodeProps) => {
  const { text, width, height } = node;
  const firstRow = text[0];

  if (!firstRow) return null;

  const value = firstRow.value;
  const diffText = diffMode ? getDiffDisplayText(node) : null;
  const displayValue = diffText ?? value;
  const diffStatus = diffMode ? (node.diffStatus ?? "unchanged") : "unchanged";
  const hasDiffStatus = diffStatus !== "unchanged";
  const diffSymbol = hasDiffStatus ? getDiffStatusSymbol(diffStatus) : "";
  const statusColor = hasDiffStatus ? getDiffStatusColor(diffStatus) : undefined;

  return (
    <foreignObject
      className={styles.foreignObject}
      data-id={`node-${node.id}`}
      width={width}
      height={height}
      x={0}
      y={0}
    >
      <span
        className={styles.textNodeWrapper}
        data-x={x}
        data-y={y}
        data-key={JSON.stringify(text)}
        data-diff-status={diffMode ? diffStatus : undefined}
        data-diff-path={diffMode ? node.diffPath : undefined}
        data-has-diff-descendant={diffMode && node.hasDiffDescendant ? "true" : undefined}
      >
        <span
          className={styles.key}
          style={{
            color: hasDiffStatus ? statusColor : getTextColor({ value, type: typeof value }),
            ...(hasDiffStatus && {
              background: getDiffStatusBackground(diffStatus),
              borderLeft: `3px ${diffStatus === "removed" ? "dashed" : "solid"} ${statusColor}`,
            }),
          }}
        >
          {diffSymbol ? <span className={styles.statusSymbol}>{diffSymbol}</span> : null}
          <TextRenderer disableLinks={diffMode}>{displayValue}</TextRenderer>
        </span>
      </span>
    </foreignObject>
  );
};

const propsAreEqual = (prev: TextNodeProps, next: TextNodeProps) => {
  return (
    prev.diffMode === next.diffMode &&
    prev.node.text === next.node.text &&
    prev.node.width === next.node.width &&
    prev.node.diffPath === next.node.diffPath &&
    prev.node.diffStatus === next.node.diffStatus &&
    prev.node.hasDiffDescendant === next.node.hasDiffDescendant &&
    prev.node.diffOldValue === next.node.diffOldValue &&
    prev.node.diffNewValue === next.node.diffNewValue &&
    prev.node.diffOldType === next.node.diffOldType &&
    prev.node.diffNewType === next.node.diffNewType
  );
};

export const TextNode = React.memo(TextNodeBase, propsAreEqual);
