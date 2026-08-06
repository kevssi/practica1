import { clearTraces, getTracesPath } from "../src/security/iast/trace-store";

clearTraces();
console.log(`Registros IAST eliminados: ${getTracesPath()}`);
