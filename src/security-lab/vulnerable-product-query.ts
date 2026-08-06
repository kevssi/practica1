/**
 * CONSULTA VULNERABLE — SOLO PARA USO EDUCATIVO
 *
 * Este archivo construye intencionalmente una consulta SQL mediante
 * concatenación de cadenas. El objetivo es demostrar SQL Injection
 * en un entorno controlado (localhost).
 *
 * Restricciones de seguridad del laboratorio:
 * - Usa únicamente la base SQLite local.
 * - No permite consultas múltiples (sin separador ";").
 * - No accede a archivos del sistema.
 * - No ejecuta comandos del sistema operativo.
 * - No incluye datos sensibles.
 */

import { getDatabase, type Product } from "@/lib/database";

export type VulnerableQueryResult = {
  products: Product[];
  sql: string;
};

/**
 * Detecta patrones claramente sospechosos sin intentar "arreglar" la
 * vulnerabilidad. Solo se usa para etiquetar el registro IAST educativo.
 */
export function looksSuspicious(rawId: string): boolean {
  const value = rawId.toLowerCase();
  return (
    value.includes("'") ||
    value.includes("--") ||
    value.includes(" or ") ||
    value.includes(" union ") ||
    value.includes(";") ||
    value.includes("/*")
  );
}

/**
 * Rechaza intentos de consultas múltiples por seguridad del laboratorio.
 * La vulnerabilidad de concatenación permanece, pero se evita abuso grave.
 */
function assertSingleStatement(rawId: string): void {
  if (rawId.includes(";")) {
    throw new Error("Consultas múltiples no están permitidas en este laboratorio.");
  }
}

export function vulnerableProductQuery(rawId: string): VulnerableQueryResult {
  assertSingleStatement(rawId);

  // INTENCIONALMENTE VULNERABLE: concatenación directa del parámetro.
  const sql = `SELECT id, name, category, price FROM products WHERE id = ${rawId}`;

  const database = getDatabase();
  const products = database.prepare(sql).all() as Product[];

  return { products, sql };
}
