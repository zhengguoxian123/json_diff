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

type ObjectNodeProps = {
  node: NodeData;
  x: number;
  y: number;
  diffMode?: boolean;
};

type RowProps = {
  row: NodeData["text"][number];
  x: number;
  y: number;
  index: number;
  diffMode: boolean;
};

const ROW_HEIGHT = 30;

const getDiffStatusSymbol = (status?: DiffStatus): string => {
  if (status === "added") return "+";
  if (status === "removed") return "-";
  if (status === "changed") return "~";
  if (status === "typeChanged") return "Δ";
  return "";
};

const Row = ({ row, x, y, index, diffMode }: RowProps) => {
  const rowPosition = index * ROW_HEIGHT;
  const diffStatus = diffMode ? (row.diffStatus ?? "unchanged") : "unchanged";
  const hasDiffStatus = diffStatus !== "unchanged";
  const diffSymbol = hasDiffStatus ? getDiffStatusSymbol(diffStatus) : "";
  const statusColor = hasDiffStatus ? getDiffStatusColor(diffStatus) : undefined;

  const getRowText = () => {
    if (diffMode) {
      const diffText = getDiffDisplayText(row);
      if (diffText !== null) return diffText;
    }

    if (row.type === "object") return `{${row.childrenCount ?? 0} keys}`;
    if (row.type === "array") return `[${row.childrenCount ?? 0} items]`;
    return row.value;
  };

  return (
    <span
      className={styles.row}
      style={{
        color: hasDiffStatus
          ? statusColor
          : getTextColor({ value: row.value, type: typeof row.value }),
        ...(hasDiffStatus && {
          background: getDiffStatusBackground(diffStatus),
          borderLeft: `3px ${diffStatus === "removed" ? "dashed" : "solid"} ${statusColor}`,
        }),
      }}
      data-key={`${row.key}: ${row.value}`}
      data-x={x}
      data-y={y + rowPosition}
      data-diff-status={diffMode ? diffStatus : undefined}
      data-diff-path={diffMode ? row.diffPath : undefined}
      data-has-diff-descendant={diffMode && row.hasDiffDescendant ? "true" : undefined}
    >
      {diffSymbol ? <span className={styles.statusSymbol}>{diffSymbol}</span> : null}
      <span
        className={styles.key}
        style={{
          color: hasDiffStatus ? statusColor : getTextColor({ type: "object", value: row.value }),
        }}
      >
        {row.key}:{" "}
      </span>
      <TextRenderer disableLinks={diffMode}>{getRowText()}</TextRenderer>
    </span>
  );
};

const ObjectNodeBase = ({ node, x, y, diffMode = false }: ObjectNodeProps) => (
  <foreignObject
    className={`${styles.foreignObject} ${styles.objectForeignObject}`}
    data-id={`node-${node.id}`}
    width={node.width}
    height={node.height}
    x={0}
    y={0}
    data-diff-status={diffMode ? (node.diffStatus ?? "unchanged") : undefined}
    data-diff-path={diffMode ? node.diffPath : undefined}
    data-has-diff-descendant={diffMode && node.hasDiffDescendant ? "true" : undefined}
  >
    {node.text.map((row, index) => (
      <Row key={`${node.id}-${index}`} row={row} x={x} y={y} index={index} diffMode={diffMode} />
    ))}
  </foreignObject>
);

const areRowTargetsEqual = (prevTargets?: string[], nextTargets?: string[]) => {
  if (prevTargets === nextTargets) return true;
  if (!prevTargets || !nextTargets) return false;
  if (prevTargets.length !== nextTargets.length) return false;

  for (let i = 0; i < prevTargets.length; i += 1) {
    if (prevTargets[i] !== nextTargets[i]) return false;
  }

  return true;
};

const areRowsEqual = (prevRows: NodeData["text"], nextRows: NodeData["text"]) => {
  if (prevRows === nextRows) return true;
  if (prevRows.length !== nextRows.length) return false;

  for (let i = 0; i < prevRows.length; i += 1) {
    const prevRow = prevRows[i];
    const nextRow = nextRows[i];

    if (
      prevRow.key !== nextRow.key ||
      prevRow.value !== nextRow.value ||
      prevRow.type !== nextRow.type ||
      prevRow.childrenCount !== nextRow.childrenCount ||
      !areRowTargetsEqual(prevRow.to, nextRow.to) ||
      prevRow.diffPath !== nextRow.diffPath ||
      prevRow.diffStatus !== nextRow.diffStatus ||
      prevRow.hasDiffDescendant !== nextRow.hasDiffDescendant ||
      prevRow.diffOldValue !== nextRow.diffOldValue ||
      prevRow.diffNewValue !== nextRow.diffNewValue ||
      prevRow.diffOldType !== nextRow.diffOldType ||
      prevRow.diffNewType !== nextRow.diffNewType
    ) {
      return false;
    }
  }

  return true;
};

const propsAreEqual = (prev: ObjectNodeProps, next: ObjectNodeProps) => {
  return (
    prev.diffMode === next.diffMode &&
    prev.node.width === next.node.width &&
    prev.node.height === next.node.height &&
    prev.node.diffPath === next.node.diffPath &&
    prev.node.diffStatus === next.node.diffStatus &&
    prev.node.hasDiffDescendant === next.node.hasDiffDescendant &&
    prev.node.diffOldValue === next.node.diffOldValue &&
    prev.node.diffNewValue === next.node.diffNewValue &&
    prev.node.diffOldType === next.node.diffOldType &&
    prev.node.diffNewType === next.node.diffNewType &&
    areRowsEqual(prev.node.text, next.node.text)
  );
};

export const ObjectNode = React.memo(ObjectNodeBase, propsAreEqual);
