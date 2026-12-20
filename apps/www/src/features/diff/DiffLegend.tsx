import React from "react";
import { DIFF_STATUS_META, DIRECT_DIFF_STATUSES } from "./palette";
import { LegendHeading, LegendItem, LegendSection, LegendSwatch } from "./styles";

export const DiffLegend = () => {
  return (
    <LegendSection aria-label="Difference legend" data-testid="diff-legend">
      <LegendHeading>Legend</LegendHeading>
      {DIRECT_DIFF_STATUSES.map(status => {
        const meta = DIFF_STATUS_META[status];

        return (
          <LegendItem key={status} data-testid={`legend-${status}`}>
            <LegendSwatch
              $color={meta.color}
              $background={meta.background}
              $dashed={meta.dashed}
              aria-hidden="true"
            >
              {meta.symbol}
            </LegendSwatch>
            <span>{meta.label}</span>
          </LegendItem>
        );
      })}
    </LegendSection>
  );
};
