import fs from "node:fs";
import path from "node:path";
import type { IastTrace } from "./types";

const MAX_TRACES = 200;
const TRACES_PATH = path.join(process.cwd(), "data", "iast-traces.json");

function ensureStoreFile(): void {
  const dir = path.dirname(TRACES_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(TRACES_PATH)) {
    fs.writeFileSync(TRACES_PATH, "[]\n", "utf8");
  }
}

export function getTracesPath(): string {
  return TRACES_PATH;
}

export function readTraces(): IastTrace[] {
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(TRACES_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as IastTrace[];
  } catch {
    // Recuperación si el JSON se corrompe.
    fs.writeFileSync(TRACES_PATH, "[]\n", "utf8");
    return [];
  }
}

export function writeTraces(traces: IastTrace[]): void {
  ensureStoreFile();
  const limited = traces.slice(0, MAX_TRACES);
  const tempPath = `${TRACES_PATH}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(limited, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, TRACES_PATH);
}

export function appendTrace(trace: IastTrace): void {
  const traces = readTraces();
  traces.unshift(trace);
  writeTraces(traces);
}

export function clearTraces(): void {
  writeTraces([]);
}

export function getMaxTraces(): number {
  return MAX_TRACES;
}
