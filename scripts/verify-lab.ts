import fs from "node:fs";
import path from "node:path";
import { getDatabase, getDatabasePath, closeDatabase } from "../src/lib/database";
import { getTracesPath, readTraces } from "../src/security/iast/trace-store";
import { getLabStatus } from "../src/lib/environment";

function loadEnvLocal(): void {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    console.warn("Advertencia: no se encontró .env.local");
    return;
  }

  const labKeys = new Set([
    "LAB_MODE",
    "IAST_ENABLED",
    "ZEN_ENABLED",
    "AIKIDO_TOKEN",
    "AIKIDO_BLOCK",
    "AIKIDO_DEBUG",
    "LAB_HOST",
    "LAB_PORT",
  ]);

  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (labKeys.has(key) || !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function verifyLab(): Promise<void> {
  loadEnvLocal();

  const errors: string[] = [];
  const dbPath = getDatabasePath();

  if (!fs.existsSync(dbPath)) {
    errors.push("No existe la base de datos. Ejecute: npm run lab:reset");
  } else {
    try {
      const database = getDatabase();
      const table = database
        .prepare(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='products'",
        )
        .get() as { name?: string } | undefined;
      if (!table?.name) {
        errors.push("Falta la tabla products.");
      } else {
        const count = database
          .prepare("SELECT COUNT(*) AS total FROM products")
          .get() as { total: number };
        if (count.total !== 10) {
          errors.push(`Se esperaban 10 productos, hay ${count.total}.`);
        }
      }
      closeDatabase();
    } catch (error) {
      errors.push(
        `Error al leer la base de datos: ${error instanceof Error ? error.message : "desconocido"}`,
      );
    }
  }

  const tracesPath = getTracesPath();
  if (!fs.existsSync(tracesPath)) {
    errors.push("No existe data/iast-traces.json");
  } else {
    try {
      readTraces();
    } catch {
      errors.push("El archivo de registros está corrupto.");
    }
  }

  const status = getLabStatus();
  if (status.labMode !== "VULNERABLE" && status.labMode !== "SECURE") {
    errors.push(`LAB_MODE inválido: ${status.labMode}`);
  }

  console.log("=== Verificación SecureMarket Lab ===");
  console.log(`Modo actual: ${status.labMode}`);
  console.log(`IAST: ${status.iastEnabled ? "habilitado" : "deshabilitado"}`);
  console.log(`Zen: ${status.zenEnabled ? "habilitado" : "deshabilitado"}`);
  console.log(
    `Zen bloqueo: ${status.aikidoBlock ? "activo" : "detección / desactivado"}`,
  );
  console.log(
    `Token Aikido configurado: ${status.aikidoTokenConfigured ? "sí" : "no"}`,
  );
  console.log(`Host esperado: ${status.hostname}:${status.port}`);

  // Endpoint funcional (si el servidor está corriendo).
  try {
    const response = await fetch(
      `http://${status.hostname}:${status.port}/api/products?id=1`,
    );
    if (!response.ok) {
      console.log(
        `Endpoint /api/products: respondió HTTP ${response.status} (servidor activo).`,
      );
    } else {
      const body = (await response.json()) as { count?: number };
      console.log(
        `Endpoint /api/products: OK (productos: ${body.count ?? "?"}).`,
      );
    }
  } catch {
    console.log(
      "Endpoint /api/products: no disponible (inicie la app con npm run dev).",
    );
  }

  if (errors.length > 0) {
    console.error("\nProblemas encontrados:");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log("\nVerificación completada sin errores críticos.");
}

void verifyLab();
