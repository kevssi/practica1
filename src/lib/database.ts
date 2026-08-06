import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "securemarket.db");

let database: Database.Database | null = null;

export function getDatabasePath(): string {
  return DB_PATH;
}

export function getDataDirectory(): string {
  return DATA_DIR;
}

export function ensureDataDirectory(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getDatabase(): Database.Database {
  if (database) {
    return database;
  }

  ensureDataDirectory();
  database = new Database(DB_PATH);
  database.pragma("journal_mode = WAL");
  return database;
}

export function closeDatabase(): void {
  if (database) {
    database.close();
    database = null;
  }
}

export function resetDatabaseConnection(): void {
  closeDatabase();
}
