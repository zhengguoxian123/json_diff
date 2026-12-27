import { compareJsonValues, parseStrictJson } from "jsoncrack-react/diff";
import type { DiffSide, DiffWorkerRequest, DiffWorkerResponse } from "./types";

interface DiffWorkerScope {
  onmessage: ((event: MessageEvent<DiffWorkerRequest>) => void) | null;
  postMessage: (message: DiffWorkerResponse) => void;
}

export function handleDiffWorkerRequest(
  request: DiffWorkerRequest,
  post: (message: DiffWorkerResponse) => void,
  compare: typeof compareJsonValues = compareJsonValues
): void {
  if (!request || request.type !== "compare") {
    return;
  }

  const beforeResult = parseStrictJson(request.beforeText);

  post({ type: "stage", stage: "after" });

  const afterResult = parseStrictJson(request.afterText);
  const errors: Partial<Record<DiffSide, string>> = {};

  if (!beforeResult.ok) {
    errors.before = beforeResult.error;
  }

  if (!afterResult.ok) {
    errors.after = afterResult.error;
  }

  if (!beforeResult.ok || !afterResult.ok) {
    post({ type: "parse-errors", errors });
    return;
  }

  post({ type: "stage", stage: "diff" });

  try {
    const model = compare(beforeResult.value, afterResult.value);
    post({ type: "result", model });
  } catch (error) {
    post({
      type: "diff-error",
      message: error instanceof Error ? error.message : "Unable to calculate differences.",
    });
  }
}

if (typeof self !== "undefined") {
  const scope = self as unknown as DiffWorkerScope;

  scope.onmessage = event => {
    handleDiffWorkerRequest(event.data, message => scope.postMessage(message));
  };
}
