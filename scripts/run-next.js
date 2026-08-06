/**
 * Arranca Next.js con Aikido Zen cuando ZEN_ENABLED=true.
 *
 * Con Zen activo usa servidor standalone + precarga `@aikidosec/firewall`
 * (wrapRequire). Así se instrumenta better-sqlite3@12 y se detecta SQLi.
 * El build debe ser webpack (`next build --webpack`), no Turbopack.
 */
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ZEN_PRELOAD = "@aikidosec/firewall";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return;
  }
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    const labKeys = [
      "LAB_MODE",
      "IAST_ENABLED",
      "ZEN_ENABLED",
      "AIKIDO_TOKEN",
      "AIKIDO_BLOCK",
      "AIKIDO_DEBUG",
      "LAB_HOST",
      "LAB_PORT",
    ];
    if (labKeys.includes(key) || !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function stripAikidoRequire(nodeOptions) {
  if (!nodeOptions) {
    return "";
  }
  return nodeOptions
    .replace(/--require=@aikidosec\/firewall(?:\/instrument)?/g, "")
    .replace(/--require\s+@aikidosec\/firewall(?:\/instrument)?/g, "")
    .replace(/-r\s+@aikidosec\/firewall(?:\/instrument)?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function ensureStandaloneZenCopy() {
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
    return;
  }
  fs.mkdirSync(targetDir, { recursive: true });
  fs.cpSync(source, target, { recursive: true });
}

function run(command, args, env) {
  const child = spawn(command, args, {
    env,
    stdio: "inherit",
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}

loadEnvLocal();

const command = process.argv[2] || "dev";
const zenEnabled =
  String(process.env.ZEN_ENABLED || "false").toLowerCase() === "true";
const hostname = process.env.LAB_HOST || "127.0.0.1";
const port = process.env.LAB_PORT || process.env.PORT || "3000";

const env = { ...process.env };
env.NODE_OPTIONS = stripAikidoRequire(env.NODE_OPTIONS);
env.HOSTNAME = hostname;
env.PORT = port;

if (zenEnabled) {
  if (!process.env.AIKIDO_TOKEN || !process.env.AIKIDO_TOKEN.trim()) {
    console.log(
      "Aikido Zen está habilitado, pero no se configuró un token.",
    );
    console.log("El reporte al panel de Aikido no estará disponible.");
  } else {
    console.log("Aikido Zen habilitado (token configurado, valor oculto).");
  }
}

if (!zenEnabled) {
  console.log("Aikido Zen deshabilitado (ZEN_ENABLED=false).");
  const nextBin = path.join(
    process.cwd(),
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );
  const nextArgs =
    command === "dev"
      ? [nextBin, "dev", "-H", hostname, "-p", port]
      : command === "start"
        ? [nextBin, "start", "-H", hostname, "-p", port]
        : [nextBin, command];
  run(process.execPath, nextArgs, env);
} else {
  // Modo Zen: usar standalone (recomendación oficial Aikido para Next.js).
  const standaloneServer = path.join(
    process.cwd(),
    ".next",
    "standalone",
    "server.js",
  );

  if (!fs.existsSync(standaloneServer)) {
    console.log(
      "No hay build standalone. Ejecutando npm run build (requerido por Aikido Zen)...",
    );
    const build = spawnSync(
      process.platform === "win32" ? "npm.cmd" : "npm",
      ["run", "build"],
      { cwd: process.cwd(), stdio: "inherit", shell: process.platform === "win32", env },
    );
    if (build.status !== 0) {
      console.error("El build falló. No se puede iniciar Zen en modo standalone.");
      process.exit(build.status || 1);
    }
  }

  if (!fs.existsSync(standaloneServer)) {
    console.error("No se encontró .next/standalone/server.js tras el build.");
    process.exit(1);
  }

  ensureStandaloneZenCopy();

  // Copiar public y static si hace falta para standalone local.
  const standaloneDir = path.join(process.cwd(), ".next", "standalone");
  const staticSrc = path.join(process.cwd(), ".next", "static");
  const staticDst = path.join(standaloneDir, ".next", "static");
  if (fs.existsSync(staticSrc)) {
    fs.mkdirSync(path.dirname(staticDst), { recursive: true });
    fs.cpSync(staticSrc, staticDst, { recursive: true });
  }
  const publicSrc = path.join(process.cwd(), "public");
  const publicDst = path.join(standaloneDir, "public");
  if (fs.existsSync(publicSrc)) {
    fs.cpSync(publicSrc, publicDst, { recursive: true });
  }

  console.log(
    "Iniciando servidor standalone con Zen (vía oficial Next.js + Aikido)...",
  );
  console.log(`Escuchando en http://${hostname}:${port}`);

  run(
    process.execPath,
    ["--require", ZEN_PRELOAD, standaloneServer],
    env,
  );
}
