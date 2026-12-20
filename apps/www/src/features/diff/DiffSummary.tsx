import React from "react";
import type { DiffCounts } from "jsoncrack-react/diff";
import { DIFF_STATUS_META } from "./palette";
import type { DirectDiffStatus } from "./palette";
import {
  SummaryGrid,
  SummaryHeading,
  SummaryItem,
  SummaryLabel,
  SummarySection,
  SummarySymbol,
  SummaryValue,
} from "./styles";

interface DiffSummaryProps {
  summary: DiffCounts;
}

const SUMMARY_ITEMS: Array<{
  key: "total" | DirectDiffStatus;
  label: string;
  symbol?: string;
}> = [
  { key: "total", label: "Total" },
  { key: "added", label: "Added", symbol: DIFF_STATUS_META.added.symbol },
  { key: "removed", label: "Removed", symbol: DIFF_STATUS_META.removed.symbol },
  { key: "changed", label: "Changed", symbol: DIFF_STATUS_META.changed.symbol },
  {
    key: "typeChanged",
    label: "Type changed",
    symbol: DIFF_STATUS_META.typeChanged.symbol,
  },
];

export const DiffSummary = ({ summary }: DiffSummaryProps) => {
  return (
    <SummarySection aria-label="Difference summary" data-testid="diff-summary">
      <SummaryHeading>Difference summary</SummaryHeading>
      <SummaryGrid>
        {SUMMARY_ITEMS.map(item => {
          const tone = item.key === "total" ? undefined : item.key;

          return (
            <SummaryItem key={item.key} $tone={tone} data-testid={`summary-${item.key}`}>
              <SummaryLabel>
                {item.symbol ? (
                  <SummarySymbol $tone={tone} aria-hidden="true">
                    {item.symbol}
                  </SummarySymbol>
                ) : null}
                {item.label}
              </SummaryLabel>
              <SummaryValue data-testid={`summary-${item.key}-value`}>
                {summary[item.key]}
              </SummaryValue>
            </SummaryItem>
          );
        })}
      </SummaryGrid>
    </SummarySection>
  );
};
