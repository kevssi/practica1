export type IastTrace = {
  traceId: string;
  requestId: string;
  timestamp: string;
  method: string;
  route: string;

  source: {
    type: "QUERY";
    parameter: string;
    safePreview: string;
  };

  flow: string[];

  sink: {
    type: "SQL_QUERY";
    description: string;
  };

  validation: {
    performed: boolean;
    result: "VALID" | "INVALID" | "NOT_PERFORMED";
  };

  labMode: "VULNERABLE" | "SECURE";

  result:
    | "NORMAL_FLOW"
    | "SUSPICIOUS_FLOW"
    | "VALIDATION_REJECTED"
    | "ERROR";

  severity: "INFO" | "LOW" | "MEDIUM" | "HIGH";

  explanation: string;
};

export type TraceDraft = {
  traceId: string;
  requestId: string;
  timestamp: string;
  method: string;
  route: string;
  source: IastTrace["source"];
  flow: string[];
  sink?: IastTrace["sink"];
  validation: IastTrace["validation"];
  labMode: IastTrace["labMode"];
  result?: IastTrace["result"];
  severity?: IastTrace["severity"];
  explanation?: string;
};
