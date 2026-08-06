import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { getLabMode, isIastEnabled } from "@/lib/environment";
import {
  addTraceStep,
  finishTrace,
  markSqlSink,
  markValidation,
  startTrace,
} from "@/security/iast/trace";
import type { TraceDraft } from "@/security/iast/types";
import { secureProductQuery } from "@/security-lab/secure-product-query";
import {
  looksSuspicious,
  vulnerableProductQuery,
} from "@/security-lab/vulnerable-product-query";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function createRequestId(): string {
  return crypto.randomUUID();
}

export async function GET(request: NextRequest) {
  const requestId = createRequestId();
  const labMode = getLabMode();
  const iastEnabled = isIastEnabled();
  const idParam = request.nextUrl.searchParams.get("id");

  if (idParam === null || idParam === "") {
    return NextResponse.json(
      {
        error: "Parámetro id requerido.",
        requestId,
        labMode,
      },
      { status: 400, headers: { "x-request-id": requestId } },
    );
  }

  let draft: TraceDraft | null = null;

  if (iastEnabled) {
    draft = startTrace({
      method: "GET",
      route: "/api/products",
      parameter: "id",
      rawValue: idParam,
      labMode,
      requestId,
    });
  }

  try {
    if (labMode === "SECURE") {
      if (draft) {
        addTraceStep(draft, "validateProductId");
      }

      try {
        const result = secureProductQuery(idParam);

        if (draft) {
          markValidation(draft, "VALID");
          addTraceStep(draft, "secureProductQuery");
          addTraceStep(draft, "preparedStatement");
          addTraceStep(draft, "database.all");
          markSqlSink(
            draft,
            "Consulta parametrizada: SELECT ... WHERE id = ?",
          );
          finishTrace(draft, {
            result: "NORMAL_FLOW",
            severity: "INFO",
            explanation:
              "La entrada fue validada y la consulta se ejecutó con parámetros.",
          });
        }

        return NextResponse.json(
          {
            products: result.products,
            count: result.products.length,
            requestId,
            labMode,
            queryDescription: "parametrizada",
          },
          { headers: { "x-request-id": requestId } },
        );
      } catch (error) {
        if (error instanceof ZodError) {
          if (draft) {
            markValidation(draft, "INVALID");
            markSqlSink(draft, "Consulta no ejecutada por validación fallida");
            finishTrace(draft, {
              result: "VALIDATION_REJECTED",
              severity: "LOW",
              explanation:
                "La validación rechazó el parámetro antes de llegar a la base de datos.",
            });
          }

          return NextResponse.json(
            {
              error: "Identificador de producto inválido.",
              details: error.issues.map((issue) => issue.message),
              requestId,
              labMode,
            },
            { status: 400, headers: { "x-request-id": requestId } },
          );
        }
        throw error;
      }
    }

    // Modo vulnerable
    if (draft) {
      addTraceStep(draft, "getProductId");
      addTraceStep(draft, "vulnerableProductQuery");
    }

    const result = vulnerableProductQuery(idParam);

    if (draft) {
      addTraceStep(draft, "database.prepare");
      addTraceStep(draft, "database.all");
      markValidation(draft, "NOT_PERFORMED");
      markSqlSink(draft, `Consulta concatenada: ${result.sql}`);

      const suspicious = looksSuspicious(idParam);
      finishTrace(draft, {
        result: suspicious ? "SUSPICIOUS_FLOW" : "NORMAL_FLOW",
        severity: suspicious ? "HIGH" : "INFO",
        explanation: suspicious
          ? "La entrada presenta indicios de SQL Injection y se concatenó en la consulta."
          : "Flujo normal en modo vulnerable: el valor se concatenó sin validación.",
      });
    }

    return NextResponse.json(
      {
        products: result.products,
        count: result.products.length,
        requestId,
        labMode,
        queryDescription: "concatenada",
      },
      { headers: { "x-request-id": requestId } },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error al consultar productos.";

    // Aikido Zen (AIKIDO_BLOCK=true) bloquea el ataque lanzando un Error.
    // En el panel de Aikido verás ese evento con un stack hacia esta ruta:
    // no es un fallo de la app, es el RASP deteniendo la consulta.
    const zenBlocked =
      typeof message === "string" &&
      message.startsWith("Zen has blocked");

    if (draft) {
      markSqlSink(
        draft,
        zenBlocked
          ? "Consulta bloqueada por Aikido Zen (RASP)"
          : "Error al ejecutar la consulta SQL",
      );
      finishTrace(draft, {
        result: zenBlocked ? "SUSPICIOUS_FLOW" : "ERROR",
        severity: zenBlocked ? "HIGH" : "MEDIUM",
        explanation: zenBlocked
          ? "Aikido Zen detectó SQL Injection y bloqueó la ejecución (AIKIDO_BLOCK=true)."
          : "La consulta falló durante la ejecución.",
      });
    }

    if (zenBlocked) {
      return NextResponse.json(
        {
          error:
            "Ataque bloqueado por Aikido Zen (RASP). Revisa Attacks/Events en el panel de Aikido.",
          blockedBy: "aikido-zen",
          requestId,
          labMode,
        },
        { status: 403, headers: { "x-request-id": requestId } },
      );
    }

    // No exponer detalles internos al cliente.
    const safeMessage = message.includes("múltiples")
      ? message
      : "No se pudo completar la búsqueda.";

    return NextResponse.json(
      {
        error: safeMessage,
        requestId,
        labMode,
      },
      { status: 500, headers: { "x-request-id": requestId } },
    );
  }
}
