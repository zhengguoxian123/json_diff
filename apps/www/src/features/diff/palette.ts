import type { DiffStatus } from "jsoncrack-react/diff";

export type DirectDiffStatus = Exclude<DiffStatus, "unchanged">;

export interface DiffStatusMeta {
  symbol: string;
  label: string;
  color: string;
  background: string;
  dashed: boolean;
}

export const DIRECT_DIFF_STATUSES: DirectDiffStatus[] = [
  "added",
  "removed",
  "changed",
  "typeChanged",
];

export const DIFF_STATUS_META: Record<DirectDiffStatus, DiffStatusMeta> = {
  added: {
    symbol: "+",
    label: "Added",
    color: "#22c55e",
    background: "rgba(34, 197, 94, 0.12)",
    dashed: false,
  },
  removed: {
    symbol: "-",
    label: "Removed",
    color: "#ef4444",
    background: "rgba(239, 68, 68, 0.12)",
    dashed: true,
  },
  changed: {
    symbol: "~",
    label: "Changed",
    color: "#eab308",
    background: "rgba(234, 179, 8, 0.12)",
    dashed: false,
  },
  typeChanged: {
    symbol: "Δ",
    label: "Type changed",
    color: "#f97316",
    background: "rgba(249, 115, 22, 0.12)",
    dashed: false,
  },
};
