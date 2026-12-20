import React from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { LimitBox, LimitContent, LimitIcon, LimitText, LimitTitle } from "./styles";
import type { DiffNodeLimit } from "./types";

export const DiffLimitExceeded = ({ nodeCount, limit }: DiffNodeLimit) => {
  return (
    <LimitBox
      role="alert"
      data-testid="diff-limit-error"
      data-node-count={nodeCount}
      data-node-limit={limit}
    >
      <LimitIcon aria-hidden="true">
        <LuTriangleAlert size={22} />
      </LimitIcon>
      <LimitContent>
        <LimitTitle>Diff result exceeds the node limit</LimitTitle>
        <LimitText>
          The merged diff graph contains {nodeCount} nodes, which exceeds the {limit}-node limit. No
          graph is rendered.
        </LimitText>
      </LimitContent>
    </LimitBox>
  );
};
