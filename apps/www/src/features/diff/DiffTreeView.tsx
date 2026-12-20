import React from "react";
import { getVisibleDiffPaths } from "jsoncrack-react/diff";
import type { DiffModel, DiffNode, JsonValue, JsonValueType } from "jsoncrack-react/diff";
import { DIFF_STATUS_META } from "./palette";
import type { DirectDiffStatus } from "./palette";
import {
  TreeChildren,
  TreeFrame,
  TreeItem,
  TreeKey,
  TreeRootList,
  TreeRow,
  TreeSeparator,
  TreeStatusText,
  TreeSymbol,
  TreeValue,
} from "./styles";

interface DiffTreeViewProps {
  model: DiffModel;
  onlyChanges: boolean;
}

interface TreeNodeProps {
  node: DiffNode;
  visiblePaths: ReadonlySet<string>;
}

const formatValue = (value: JsonValue | undefined, type: JsonValueType | null): string => {
  if (value === undefined) return "";

  if (type === "object" && value !== null && typeof value === "object" && !Array.isArray(value)) {
    return `{${Object.keys(value).length} keys}`;
  }

  if (type === "array" && Array.isArray(value)) {
    return `[${value.length} items]`;
  }

  return JSON.stringify(value) ?? "";
};

const getNodeValueText = (node: DiffNode): string => {
  if (node.status === "added") {
    return formatValue(node.newValue, node.newType);
  }

  if (node.status === "removed") {
    return formatValue(node.oldValue, node.oldType);
  }

  if (node.status === "changed") {
    return `${formatValue(node.oldValue, node.oldType)} → ${formatValue(
      node.newValue,
      node.newType
    )}`;
  }

  if (node.status === "typeChanged") {
    return `${node.oldType ?? "unknown"} ${formatValue(
      node.oldValue,
      node.oldType
    )} → ${node.newType ?? "unknown"} ${formatValue(node.newValue, node.newType)}`;
  }

  return formatValue(node.newValue ?? node.oldValue, node.newType ?? node.oldType);
};

const TreeNode = ({ node, visiblePaths }: TreeNodeProps) => {
  const visibleChildren = node.children.filter(child => visiblePaths.has(child.path));
  const directStatus: DirectDiffStatus | undefined =
    node.status === "unchanged" ? undefined : node.status;
  const meta = directStatus ? DIFF_STATUS_META[directStatus] : null;
  const showDerived = node.isDerived && node.parentPath !== null;
  const displayKey = node.parentPath === null ? "/" : (node.key ?? "/");

  return (
    <TreeItem
      data-testid={`tree-node-${node.path}`}
      data-diff-path={node.path}
      data-diff-status={node.status}
      data-diff-derived={showDerived ? "true" : undefined}
    >
      <TreeRow $tone={directStatus} $derived={showDerived}>
        {meta ? (
          <TreeSymbol $tone={directStatus} aria-hidden="true">
            {meta.symbol}
          </TreeSymbol>
        ) : null}
        <TreeKey>{displayKey}</TreeKey>
        <TreeSeparator>:</TreeSeparator>
        <TreeValue>{getNodeValueText(node)}</TreeValue>
        {meta ? <TreeStatusText $tone={directStatus}>{meta.label}</TreeStatusText> : null}
        {showDerived ? <TreeStatusText>contains changes</TreeStatusText> : null}
      </TreeRow>
      {visibleChildren.length > 0 ? (
        <TreeChildren>
          {visibleChildren.map(child => (
            <TreeNode key={child.path} node={child} visiblePaths={visiblePaths} />
          ))}
        </TreeChildren>
      ) : null}
    </TreeItem>
  );
};

export const DiffTreeView = ({ model, onlyChanges }: DiffTreeViewProps) => {
  const visiblePaths = React.useMemo(
    () => getVisibleDiffPaths(model, onlyChanges),
    [model, onlyChanges]
  );

  return (
    <TreeFrame
      role="region"
      aria-label="Diff tree"
      data-testid="diff-tree"
      data-only-changes={onlyChanges ? "true" : "false"}
      onContextMenu={event => event.preventDefault()}
      onCopy={event => event.preventDefault()}
    >
      <TreeRootList>
        <TreeNode node={model.root} visiblePaths={visiblePaths} />
      </TreeRootList>
    </TreeFrame>
  );
};
