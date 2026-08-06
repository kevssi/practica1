import fs from "node:fs";
import path from "node:path";
import {
  closeDatabase,
  ensureDataDirectory,
  getDatabase,
  getDatabasePath,
  resetDatabaseConnection,
} from "../src/lib/database";
import { clearTraces, getTracesPath } from "../src/security/iast/trace-store";

export const SEED_PRODUCTS = [
  { id: 1, name: "Laptop básica", category: "Computadoras", price: 8999.0 },
  { id: 2, name: "Teclado", category: "Periféricos", price: 499.0 },
  { id: 3, name: "Mouse", category: "Periféricos", price: 299.0 },
  { id: 4, name: "Monitor", category: "Pantallas", price: 3499.0 },
  { id: 5, name: "Audífonos", category: "Audio", price: 799.0 },
  { id: 6, name: "Memoria USB", category: "Almacenamiento", price: 199.0 },
  { id: 7, name: "Cámara web", category: "Video", price: 899.0 },
  { id: 8, name: "Bocinas", category: "Audio", price: 649.0 },
  { id: 9, name: "Tableta gráfica", category: "Creatividad", price: 1599.0 },
  { id: 10, name: "Micrófono", category: "Audio", price: 1199.0 },
];

function tryRemoveDatabaseFiles(dbPath: string): boolean {
  try {
    for (const suffix of ["", "-wal", "-shm"]) {
      const filePath = `${dbPath}${suffix}`;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    return true;
  } catch {
    // En Windows el archivo puede estar bloqueado por el servidor en ejecución.
    return false;
  }
}

export function resetLabData(): void {
  ensureDataDirectory();
  resetDatabaseConnection();

  const dbPath = getDatabasePath();
  const removed = tryRemoveDatabaseFiles(dbPath);

  const database = getDatabase();

  if (!removed) {
    database.exec("DROP TABLE IF EXISTS products;");
  }

  database.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL
    );
  `);

  database.exec("DELETE FROM products;");

  const insert = database.prepare(
    "INSERT INTO products (id, name, category, price) VALUES (@id, @name, @category, @price)",
  );

  const insertMany = database.transaction((rows: typeof SEED_PRODUCTS) => {
    for (const row of rows) {
      insert.run(row);
    }
  });

  insertMany(SEED_PRODUCTS);
  closeDatabase();
  clearTraces();

  const tracesPath = getTracesPath();
  fs.writeFileSync(tracesPath, "[]\n", "utf8");

  const gitkeep = path.join(path.dirname(dbPath), ".gitkeep");
  if (!fs.existsSync(gitkeep)) {
    fs.writeFileSync(gitkeep, "", "utf8");
  }
}
