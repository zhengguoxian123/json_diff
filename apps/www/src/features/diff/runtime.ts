import type { DiffModel } from "jsoncrack-react";
import type { DiffSide, DiffStage, DiffWorkerRequest, DiffWorkerResponse } from "./types";

export const DIFF_STAGE_TIMEOUT_MS = 10_000;

export interface DiffWorkerLike {
  onmessage: ((event: MessageEvent<DiffWorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage: (message: DiffWorkerRequest) => void;
  terminate: () => void;
}

export interface DiffTimerApi {
  setTimeout: (handler: () => void, timeout: number) => unknown;
  clearTimeout: (handle: unknown) => void;
}

export interface DiffRuntimeOptions {
  createWorker?: () => DiffWorkerLike;
  timers?: DiffTimerApi;
  timeoutMs?: number;
  onStage?: (stage: "after" | "diff") => void;
}

export type DiffRuntimeOutcome =
  | { kind: "result"; model: DiffModel }
  | { kind: "parse-errors"; errors: Partial<Record<DiffSide, string>> }
  | { kind: "timeout"; stage: DiffStage; message: string }
  | { kind: "diff-error"; message: string }
  | { kind: "cancelled" };

export interface DiffRuntimeRun {
  promise: Promise<DiffRuntimeOutcome>;
  cancel: () => void;
}

const defaultTimers: DiffTimerApi = {
  setTimeout: (handler, timeout) => globalThis.setTimeout(handler, timeout),
  clearTimeout: handle => globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

const createDefaultWorker = (): DiffWorkerLike =>
  new Worker(new URL("./diff.worker.ts", import.meta.url)) as unknown as DiffWorkerLike;

const getTimeoutMessage = (stage: DiffStage): string => {
  if (stage === "before") {
    return "Before JSON parsing timed out after 10 seconds.";
  }

  if (stage === "after") {
    return "After JSON parsing timed out after 10 seconds.";
  }

  return "Diff calculation timed out after 10 seconds.";
};

export function runDiffComparison(
  beforeText: string,
  afterText: string,
  options: DiffRuntimeOptions = {}
): DiffRuntimeRun {
  const createWorker = options.createWorker ?? createDefaultWorker;
  const timers = options.timers ?? defaultTimers;
  const timeoutMs = options.timeoutMs ?? DIFF_STAGE_TIMEOUT_MS;

  let worker: DiffWorkerLike;

  try {
    worker = createWorker();
  } catch {
    return {
      promise: Promise.resolve({
        kind: "diff-error",
        message: "Unable to start the local comparison worker.",
      }),
      cancel: () => undefined,
    };
  }

  let settled = false;
  let timerHandle: unknown = null;
  let settle: ((outcome: DiffRuntimeOutcome) => void) | null = null;

  const promise = new Promise<DiffRuntimeOutcome>(resolve => {
    const clearTimer = () => {
      if (timerHandle !== null) {
        timers.clearTimeout(timerHandle);
        timerHandle = null;
      }
    };

    const finish = (outcome: DiffRuntimeOutcome) => {
      if (settled) return;
      settled = true;
      clearTimer();
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      resolve(outcome);
    };

    settle = finish;

    const armTimeout = (stage: DiffStage) => {
      clearTimer();
      timerHandle = timers.setTimeout(() => {
        finish({ kind: "timeout", stage, message: getTimeoutMessage(stage) });
      }, timeoutMs);
    };

    worker.onmessage = event => {
      if (settled) return;

      const response = event.data;

      if (response.type === "stage") {
        armTimeout(response.stage);
        options.onStage?.(response.stage);
        return;
      }

      if (response.type === "result") {
        finish({ kind: "result", model: response.model });
        return;
      }

      if (response.type === "parse-errors") {
        finish({ kind: "parse-errors", errors: response.errors });
        return;
      }

      finish({ kind: "diff-error", message: response.message });
    };

    worker.onerror = () => {
      finish({
        kind: "diff-error",
        message: "The local comparison worker could not complete the calculation.",
      });
    };

    armTimeout("before");

    try {
      worker.postMessage({ type: "compare", beforeText, afterText });
    } catch {
      finish({
        kind: "diff-error",
        message: "Unable to start the local comparison worker.",
      });
    }
  });

  return {
    promise,
    cancel: () => {
      settle?.({ kind: "cancelled" });
    },
  };
}
