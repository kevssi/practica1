/**
 * Instalación inicial del laboratorio (Windows / macOS / Linux).
 * Uso: npm run lab:setup
 *
 * No inicia el servidor: el usuario debe ejecutar npm run dev manualmente.
 */
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = process.cwd();
const MIN_NODE_MAJOR = 20;
const MIN_NODE_MINOR = 9;

function fail(message) {
  console.error(`\n[ERROR] ${message}\n`);
  process.exit(1);
}

function info(message) {
  console.log(`• ${message}`);
}

function warn(message) {
  console.warn(`! ${message}`);
}

function runNpm(args) {
  const isWin = process.platform === "win32";
  const result = spawnSync(isWin ? "npm.cmd" : "npm", args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: isWin,
    env: process.env,
  });
  if (result.error || result.status !== 0) {
    fail(`Falló: npm ${args.join(" ")}`);
  }
}

function checkNodeVersion() {
  const [majorRaw, minorRaw] = process.versions.node.split(".");
  const major = Number(majorRaw);
  const minor = Number(minorRaw);
  info(`Node.js detectado: v${process.versions.node}`);
  info(`Plataforma: ${process.platform} (${process.arch})`);

  if (
    major < MIN_NODE_MAJOR ||
    (major === MIN_NODE_MAJOR && minor < MIN_NODE_MINOR)
  ) {
    fail(
      `Se requiere Node.js ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR} o superior.\n` +
        `Descargue LTS desde https://nodejs.org/ y abra una terminal nueva.`,
    );
  }
}

function ensureEnvLocal() {
  const example = path.join(ROOT, ".env.example");
  const local = path.join(ROOT, ".env.local");

  if (!fs.existsSync(example)) {
    fail("No se encontró .env.example en el proyecto.");
  }

  if (!fs.existsSync(local)) {
    fs.copyFileSync(example, local);
    info("Se creó .env.local a partir de .env.example");
  } else {
    info(".env.local ya existe (no se sobrescribió)");
  }
}

function ensureDataDir() {
  const dataDir = path.join(ROOT, "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    info("Se creó la carpeta data/");
  }
  const gitkeep = path.join(dataDir, ".gitkeep");
  if (!fs.existsSync(gitkeep)) {
    fs.writeFileSync(gitkeep, "", "utf8");
  }
}

function verifyBetterSqlite3() {
  try {
    require("better-sqlite3");
    info("Módulo better-sqlite3 cargado correctamente");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("\n[ERROR] No se pudo cargar better-sqlite3.");
    console.error(detail);
    console.error("\nSolución típica:");
    if (process.platform === "win32") {
      console.error(
        "- Instale Visual Studio Build Tools (Desktop development with C++)",
      );
    } else if (process.platform === "darwin") {
      console.error("- Ejecute: xcode-select --install");
    } else {
      console.error("- Ejecute: sudo apt install build-essential python3");
    }
    console.error("- Luego: npm rebuild better-sqlite3");
    console.error("- O de nuevo: npm run lab:setup\n");
    console.error("Guía: docs/INSTALACION.md\n");
    process.exit(1);
  }
}

function assertProjectFiles() {
  const required = [
    "package.json",
    "package-lock.json",
    ".env.example",
    "next.config.ts",
    "src/app/page.tsx",
    "scripts/reset-lab.ts",
  ];
  for (const relative of required) {
    if (!fs.existsSync(path.join(ROOT, relative))) {
      fail(
        `Falta el archivo requerido: ${relative}\n` +
          `Verifique que copió el proyecto completo.`,
      );
    }
  }
  info("Archivos esenciales del proyecto presentes");
}

function main() {
  console.log("\n=== SecureMarket Lab — instalación fácil ===\n");
  console.log(
    "LABORATORIO EDUCATIVO VULNERABLE — solo localhost o red autorizada.\n",
  );

  assertProjectFiles();
  checkNodeVersion();
  ensureEnvLocal();
  ensureDataDir();

  info("Instalando dependencias (npm install)...");
  try {
    runNpm(["install"]);
  } catch {
    // runNpm already exits
  }

  verifyBetterSqlite3();

  info("Restableciendo base de datos y registros...");
  runNpm(["run", "lab:reset"]);

  info("Verificando laboratorio...");
  runNpm(["run", "lab:verify"]);

  const envLocal = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8");
  if (/ZEN_ENABLED\s*=\s*"?true"?/i.test(envLocal)) {
    warn(
      "ZEN_ENABLED=true: el primer npm run dev puede ejecutar un build standalone (varios minutos).",
    );
  }

  console.log("\n=== Instalación completada ===\n");
  console.log("Ahora inicie el servidor usted (manual):");
  console.log("  npm run dev\n");
  console.log("Luego abra:");
  console.log("  http://127.0.0.1:3000\n");
  console.log("Documentación:");
  console.log("  docs/INSTALACION.md");
  console.log("  INSTRUCCIONES-OTRA-MAQUINA.md");
  console.log("  docs/INSTRUCTIVO-PRACTICAS.md\n");
}

main();
