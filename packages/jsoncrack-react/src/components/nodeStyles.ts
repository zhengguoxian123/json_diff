import type { DiffStatus, JsonValue, JsonValueType } from "../diff/types";

type TextColorOptions = {
  type?: string;
  value?: string | number | null | boolean;
};

export const getTextColor = ({ type, value }: TextColorOptions) => {
  if (value === null) return "var(--node-null)";
  if (type === "object") return "var(--node-key)";
  if (type === "number") return "var(--node-integer)";
  if (value === true) return "var(--node-bool-true)";
  if (value === false) return "var(--node-bool-false)";
  return "var(--node-value)";
};

export const getDiffStatusColor = (status?: DiffStatus) => {
  if (status === "added") return "#22c55e";
  if (status === "removed") return "#ef4444";
  if (status === "changed") return "#eab308";
  if (status === "typeChanged") return "#f97316";
  return "var(--node-stroke)";
};

export const getDiffStatusBackground = (status?: DiffStatus) => {
  if (status === "added") return "rgba(34, 197, 94, 0.12)";
  if (status === "removed") return "rgba(239, 68, 68, 0.12)";
  if (status === "changed") return "rgba(234, 179, 8, 0.12)";
  if (status === "typeChanged") return "rgba(249, 115, 22, 0.12)";
  return "transparent";
};

export const formatDiffValue = (
  value: JsonValue | undefined,
  type?: JsonValueType | null
): string => {
  if (value === undefined) return "";
  if (type === "object" && value !== null && typeof value === "object" && !Array.isArray(value)) {
    return `{${Object.keys(value).length} keys}`;
  }
  if (type === "array" && Array.isArray(value)) {
    return `[${value.length} items]`;
  }
  return JSON.stringify(value);
};

type DiffMetadata = {
  diffStatus?: DiffStatus;
  diffOldValue?: JsonValue;
  diffNewValue?: JsonValue;
  diffOldType?: JsonValueType | null;
  diffNewType?: JsonValueType | null;
};

export const getDiffDisplayText = (metadata: DiffMetadata): string | null => {
  if (metadata.diffStatus === "added") {
    return formatDiffValue(metadata.diffNewValue, metadata.diffNewType);
  }
  if (metadata.diffStatus === "removed") {
    return formatDiffValue(metadata.diffOldValue, metadata.diffOldType);
  }
  if (metadata.diffStatus === "changed") {
    return `${formatDiffValue(metadata.diffOldValue, metadata.diffOldType)} → ${formatDiffValue(
      metadata.diffNewValue,
      metadata.diffNewType
    )}`;
  }
  if (metadata.diffStatus === "typeChanged") {
    return `${metadata.diffOldType ?? "unknown"} ${formatDiffValue(
      metadata.diffOldValue,
      metadata.diffOldType
    )} → ${metadata.diffNewType ?? "unknown"} ${formatDiffValue(
      metadata.diffNewValue,
      metadata.diffNewType
    )}`;
  }
  return null;
};
