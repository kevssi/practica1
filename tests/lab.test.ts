import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ZodError } from "zod";
import {
  closeDatabase,
  getDatabase,
  resetDatabaseConnection,
} from "../src/lib/database";
import {
  createSafePreview,
  startTrace,
  addTraceStep,
  markValidation,
  markSqlSink,
  finishTrace,
} from "../src/security/iast/trace";
import {
  clearTraces,
  getMaxTraces,
  readTraces,
  writeTraces,
  getTracesPath,
} from "../src/security/iast/trace-store";
import { vulnerableProductQuery } from "../src/security-lab/vulnerable-product-query";
import {
  secureProductQuery,
  validateProductId,
} from "../src/security-lab/secure-product-query";
import type { IastTrace } from "../src/security/iast/types";
import { resetLabData } from "../scripts/lab-data";

function resetLabFixture() {
  resetDatabaseConnection();
  resetLabData();
  resetDatabaseConnection();
}

describe("SecureMarket Lab", () => {
  beforeEach(() => {
    process.env.LAB_MODE = "VULNERABLE";
    process.env.IAST_ENABLED = "true";
    resetLabFixture();
  });

  it("busca un producto normal en modo vulnerable", () => {
    const result = vulnerableProductQuery("1");
    expect(result.products).toHaveLength(1);
    expect(result.products[0]?.name).toBe("Laptop básica");
    expect(result.sql).toContain("WHERE id = 1");
  });

  it("genera un registro IAST educativo", () => {
    clearTraces();
    const draft = startTrace({
      method: "GET",
      route: "/api/products",
      parameter: "id",
      rawValue: "1",
      labMode: "VULNERABLE",
    });
    addTraceStep(draft, "getProductId");
    addTraceStep(draft, "vulnerableProductQuery");
    markValidation(draft, "NOT_PERFORMED");
    markSqlSink(draft, "SELECT ... WHERE id = 1");
    finishTrace(draft, {
      result: "NORMAL_FLOW",
      severity: "INFO",
      explanation: "Flujo normal",
    });

    const traces = readTraces();
    expect(traces).toHaveLength(1);
    expect(traces[0]?.flow[0]).toBe("Route Handler");
    expect(traces[0]?.source.parameter).toBe("id");
  });

  it("sanitiza y limita la vista previa del valor", () => {
    const longValue = `${"A".repeat(120)}\n\tsecreto`;
    const preview = createSafePreview(longValue);
    expect(preview.length).toBeLessThanOrEqual(101);
    expect(preview).not.toContain("\n");
    expect(preview.endsWith("…")).toBe(true);
  });

  it("valida identificadores en modo seguro", () => {
    expect(validateProductId("3")).toBe(3);
    expect(() => validateProductId("abc")).toThrow(ZodError);
    expect(() => validateProductId("-1")).toThrow(ZodError);
    expect(() => validateProductId("99999")).toThrow(ZodError);
  });

  it("ejecuta una consulta parametrizada", () => {
    const result = secureProductQuery("2");
    expect(result.validatedId).toBe(2);
    expect(result.sql).toContain("?");
    expect(result.products[0]?.name).toBe("Teclado");
  });

  it("rechaza valores inválidos en modo seguro", () => {
    expect(() => secureProductQuery("1 OR 1=1")).toThrow(ZodError);
    expect(() => secureProductQuery("")).toThrow();
  });

  it("limita el almacenamiento a 200 registros", () => {
    const fakeTraces: IastTrace[] = Array.from({ length: 210 }, (_, index) => ({
      traceId: `t-${index}`,
      requestId: `r-${index}`,
      timestamp: new Date().toISOString(),
      method: "GET",
      route: "/api/products",
      source: { type: "QUERY", parameter: "id", safePreview: String(index) },
      flow: ["Route Handler"],
      sink: { type: "SQL_QUERY", description: "test" },
      validation: { performed: false, result: "NOT_PERFORMED" },
      labMode: "VULNERABLE",
      result: "NORMAL_FLOW",
      severity: "INFO",
      explanation: "test",
    }));

    writeTraces(fakeTraces);
    const stored = readTraces();
    expect(stored.length).toBe(getMaxTraces());
    expect(getMaxTraces()).toBe(200);
  });

  it("reinicia la base de datos con diez productos", () => {
    resetLabFixture();
    const database = getDatabase();
    const count = database
      .prepare("SELECT COUNT(*) AS total FROM products")
      .get() as { total: number };
    expect(count.total).toBe(10);
    closeDatabase();

    expect(
      fs.existsSync(path.join(process.cwd(), "data", "securemarket.db")),
    ).toBe(true);
    expect(fs.existsSync(getTracesPath())).toBe(true);
    expect(readTraces()).toEqual([]);
  });
});
