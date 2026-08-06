/**
 * Copia @aikidosec/firewall al directorio standalone tras el build.
 * Requerido por la documentación oficial de Aikido Zen para Next.js.
 */
const fs = require("node:fs");
const path = require("node:path");

const source = path.join(
  process.cwd(),
  "node_modules",
  "@aikidosec",
  "firewall",
);
const targetDir = path.join(
  process.cwd(),
  ".next",
  "standalone",
  "node_modules",
  "@aikidosec",
);
const target = path.join(targetDir, "firewall");

if (!fs.existsSync(source)) {
  console.warn("No se encontró @aikidosec/firewall; se omite postbuild.");
  process.exit(0);
}

if (!fs.existsSync(path.join(process.cwd(), ".next", "standalone"))) {
  console.warn("No existe .next/standalone; se omite la copia de Zen.");
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(source, target, { recursive: true });
console.log("Aikido Zen copiado a .next/standalone/node_modules/@aikidosec/firewall");
