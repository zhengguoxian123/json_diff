import { compareJsonValues, parseStrictJson } from "jsoncrack-react/diff";
import type { DiffWorkerRequest, DiffWorkerResponse } from "./types";

interface DiffWorkerScope {
  onmessage: ((event: MessageEvent<DiffWorkerRequest>) => void) | null;
  postMessage: (message: DiffWorkerResponse) => void;
}

const scope = self as unknown as DiffWorkerScope;

scope.onmessage = event => {
  const request = event.data;

  if (!request || request.type !== "compare") {
    return;
  }

  const beforeResult = parseStrictJson(request.beforeText);

  if (!beforeResult.ok) {
    scope.postMessage({ type: "parse-error", side: "before", message: beforeResult.error });
    return;
  }

  scope.postMessage({ type: "stage", stage: "after" });

  const afterResult = parseStrictJson(request.afterText);

  if (!afterResult.ok) {
    scope.postMessage({ type: "parse-error", side: "after", message: afterResult.error });
    return;
  }

  scope.postMessage({ type: "stage", stage: "diff" });

  try {
    const model = compareJsonValues(beforeResult.value, afterResult.value);
    scope.postMessage({ type: "result", model });
  } catch (error) {
    scope.postMessage({
      type: "diff-error",
      message: error instanceof Error ? error.message : "Unable to calculate differences.",
    });
  }
};
