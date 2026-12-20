import React from "react";
import type { NodeProps } from "reaflow";
import { Node } from "reaflow";
import type { NodeData } from "../types";
import { ObjectNode } from "./ObjectNode";
import { TextNode } from "./TextNode";
import { getDiffStatusColor } from "./nodeStyles";

type CustomNodeProps = NodeProps<NodeData> & {
  onNodeClick?: (node: NodeData) => void;
  diffMode?: boolean;
};

const CustomNodeBase = ({ onNodeClick, diffMode = false, ...nodeProps }: CustomNodeProps) => {
  const nodeData = nodeProps.properties as NodeData;
  const handleNodeClick = React.useCallback(
    (_: React.MouseEvent<SVGGElement, MouseEvent>, data: NodeData) => {
      onNodeClick?.(data);
    },
    [onNodeClick]
  );

  const diffStatus = diffMode ? (nodeData.diffStatus ?? "unchanged") : "unchanged";
  const diffStroke = getDiffStatusColor(diffStatus);
  const nodeStyle = diffMode
    ? {
        fill: "var(--node-fill)",
        stroke: diffStroke,
        strokeWidth: diffStatus === "unchanged" ? 1 : 2,
        ...(diffStatus === "removed" && { strokeDasharray: "6 4" }),
        pointerEvents: "none" as const,
      }
    : {
        fill: "var(--node-fill)",
        stroke: "var(--node-stroke)",
        strokeWidth: 1,
      };

  return (
    <Node
      {...nodeProps}
      onClick={diffMode ? undefined : (handleNodeClick as any)}
      animated={false}
      label={null as any}
      onEnter={
        diffMode
          ? undefined
          : event => {
              event.currentTarget.style.stroke = "#3B82F6";
            }
      }
      onLeave={
        diffMode
          ? undefined
          : event => {
              event.currentTarget.style.stroke = "var(--node-stroke)";
            }
      }
      style={nodeStyle}
    >
      {({ x, y }) => {
        const hasKey = nodeData.text[0]?.key;
        if (!hasKey) {
          return <TextNode node={nodeData} x={x} y={y} diffMode={diffMode} />;
        }

        return <ObjectNode node={nodeData} x={x} y={y} diffMode={diffMode} />;
      }}
    </Node>
  );
};

export const CustomNode = React.memo(CustomNodeBase);
