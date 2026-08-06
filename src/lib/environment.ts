export type LabMode = "VULNERABLE" | "SECURE";

function readFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === "") {
    return fallback;
  }
  return value.toLowerCase() === "true";
}

export function getLabMode(): LabMode {
  const mode = (process.env.LAB_MODE ?? "VULNERABLE").toUpperCase();
  if (mode === "SECURE") {
    return "SECURE";
  }
  return "VULNERABLE";
}

export function isIastEnabled(): boolean {
  return readFlag(process.env.IAST_ENABLED, true);
}

export function isZenEnabled(): boolean {
  return readFlag(process.env.ZEN_ENABLED, false);
}

export function isAikidoBlockEnabled(): boolean {
  return readFlag(process.env.AIKIDO_BLOCK, false);
}

export function hasAikidoToken(): boolean {
  return Boolean(process.env.AIKIDO_TOKEN?.trim());
}

export function getLabStatus() {
  return {
    labMode: getLabMode(),
    iastEnabled: isIastEnabled(),
    zenEnabled: isZenEnabled(),
    aikidoBlock: isAikidoBlockEnabled(),
    aikidoTokenConfigured: hasAikidoToken(),
    hostname: process.env.LAB_HOST ?? "127.0.0.1",
    port: process.env.LAB_PORT ?? process.env.PORT ?? "3000",
  };
}
