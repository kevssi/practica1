/**
 * CONSULTA SEGURA — CORRECCIÓN DEL LABORATORIO
 *
 * Valida el identificador con Zod y ejecuta una consulta parametrizada.
 * Esta es la corrección que deben aplicar/revalidar los alumnos.
 */

import { z } from "zod";
import { getDatabase, type Product } from "@/lib/database";

export const MAX_PRODUCT_ID = 10_000;

export const productIdSchema = z.coerce
  .number()
  .int("El identificador debe ser un número entero.")
  .positive("El identificador debe ser un número positivo.")
  .max(MAX_PRODUCT_ID, `El identificador no puede ser mayor que ${MAX_PRODUCT_ID}.`);

export type SecureQueryResult = {
  products: Product[];
  sql: string;
  validatedId: number;
};

export function validateProductId(rawId: string): number {
  return productIdSchema.parse(rawId);
}

export function secureProductQuery(rawId: string): SecureQueryResult {
  const validatedId = validateProductId(rawId);

  const sql = "SELECT id, name, category, price FROM products WHERE id = ?";
  const database = getDatabase();
  const statement = database.prepare(sql);
  const products = statement.all(validatedId) as Product[];

  return { products, sql, validatedId };
}
