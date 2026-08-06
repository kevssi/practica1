import { getDatabasePath } from "../src/lib/database";
import { getTracesPath } from "../src/security/iast/trace-store";
import { resetLabData, SEED_PRODUCTS } from "./lab-data";

resetLabData();

console.log("Laboratorio restablecido correctamente.");
console.log(`- Base de datos: ${getDatabasePath()}`);
console.log(`- Productos insertados: ${SEED_PRODUCTS.length}`);
console.log(`- Registros IAST: ${getTracesPath()} (vacío)`);
