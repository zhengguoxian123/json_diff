import type { JsonValue, JsonValueType, StrictJsonParseResult } from "./types";

export function getJsonValueType(value: JsonValue): JsonValueType {
  if (value === null) {
    return "null";
  }

  if (Array.isArray(value)) {
    return "array";
  }

  const valueType = typeof value;

  if (valueType === "string") {
    return "string";
  }

  if (valueType === "number") {
    return "number";
  }

  if (valueType === "boolean") {
    return "boolean";
  }

  return "object";
}

export function parseStrictJson(text: string): StrictJsonParseResult {
  if (typeof text !== "string") {
    return { ok: false, error: "JSON input must be a string" };
  }

  try {
    const value = JSON.parse(text) as JsonValue;
    return { ok: true, value };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Invalid JSON",
    };
  }
}
