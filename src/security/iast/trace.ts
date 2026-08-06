import { randomUUID } from "node:crypto";
import { appendTrace } from "./trace-store";
import type { IastTrace, TraceDraft } from "./types";

const PREVIEW_LIMIT = 100;

export function createSafePreview(value: string): string {
  const sanitized = value.replace(/[\u0000-\u001F\u007F]/g, "");
  if (sanitized.length <= PREVIEW_LIMIT) {
    return sanitized;
  }
  return `${sanitized.slice(0, PREVIEW_LIMIT)}…`;
}

export function startTrace(input: {
  method: string;
  route: string;
  parameter: string;
  rawValue: string;
  labMode: IastTrace["labMode"];
  requestId?: string;
}): TraceDraft {
  const requestId = input.requestId ?? randomUUID();
  return {
    traceId: randomUUID(),
    requestId,
    timestamp: new Date().toISOString(),
    method: input.method,
    route: input.route,
    source: {
      type: "QUERY",
      parameter: input.parameter,
      safePreview: createSafePreview(input.rawValue),
    },
    flow: ["Route Handler"],
    validation: {
      performed: false,
      result: "NOT_PERFORMED",
    },
    labMode: input.labMode,
  };
}

export function addTraceStep(draft: TraceDraft, step: string): void {
  draft.flow.push(step);
}

export function markValidation(
  draft: TraceDraft,
  result: "VALID" | "INVALID" | "NOT_PERFORMED",
): void {
  draft.validation = {
    performed: result !== "NOT_PERFORMED",
    result,
  };
}

export function markSqlSink(draft: TraceDraft, description: string): void {
  draft.sink = {
    type: "SQL_QUERY",
    description: createSafePreview(description),
  };
}

export function finishTrace(
  draft: TraceDraft,
  outcome: {
    result: IastTrace["result"];
    severity: IastTrace["severity"];
    explanation: string;
  },
): IastTrace {
  const trace: IastTrace = {
    traceId: draft.traceId,
    requestId: draft.requestId,
    timestamp: draft.timestamp,
    method: draft.method,
    route: draft.route,
    source: draft.source,
    flow: draft.flow,
    sink: draft.sink ?? {
      type: "SQL_QUERY",
      description: "Consulta no registrada",
    },
    validation: draft.validation,
    labMode: draft.labMode,
    result: outcome.result,
    severity: outcome.severity,
    explanation: outcome.explanation,
  };

  appendTrace(trace);
  return trace;
}
