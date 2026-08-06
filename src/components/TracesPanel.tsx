"use client";

import { useState } from "react";
import type { IastTrace } from "@/security/iast/types";

type TracesPanelProps = {
  initialTraces: IastTrace[];
};

export function TracesPanel({ initialTraces }: TracesPanelProps) {
  const [traces, setTraces] = useState<IastTrace[]>(initialTraces);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadTraces() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/traces");
      const data = (await response.json()) as { traces: IastTrace[] };
      setTraces(data.traces ?? []);
    } catch {
      setMessage("No se pudieron cargar los registros.");
    } finally {
      setBusy(false);
    }
  }

  async function clearAll() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/traces/clear", { method: "POST" });
      if (response.ok) {
        setTraces([]);
        setMessage("Registros eliminados.");
      } else {
        setMessage("No se pudieron eliminar los registros.");
      }
    } finally {
      setBusy(false);
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(traces, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `iast-traces-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void loadTraces()}
          className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 hover:bg-slate-50"
          disabled={busy}
        >
          Actualizar
        </button>
        <button
          type="button"
          onClick={() => void clearAll()}
          className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800 hover:bg-rose-100"
          disabled={busy}
        >
          Limpiar registros
        </button>
        <button
          type="button"
          onClick={exportJson}
          className="rounded border border-teal-300 bg-teal-50 px-3 py-2 text-sm text-teal-900 hover:bg-teal-100"
        >
          Exportar JSON
        </button>
      </div>

      {message && <p className="text-sm text-slate-600">{message}</p>}
      {busy && <p className="text-sm text-slate-500">Cargando registros…</p>}

      {!busy && traces.length === 0 && (
        <p className="rounded border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          No hay registros. Realice una búsqueda en /productos.
        </p>
      )}

      <div className="space-y-4">
        {traces.map((trace) => (
          <article
            key={trace.traceId}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded px-2 py-1 font-medium ${
                  trace.severity === "HIGH"
                    ? "bg-rose-100 text-rose-800"
                    : trace.severity === "MEDIUM"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-slate-100 text-slate-700"
                }`}
              >
                {trace.severity}
              </span>
              <span className="rounded bg-slate-100 px-2 py-1 text-slate-700">
                {trace.result}
              </span>
              <span className="rounded bg-slate-100 px-2 py-1 text-slate-700">
                {trace.labMode}
              </span>
            </div>

            <dl className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Request ID</dt>
                <dd className="break-all font-mono text-xs">
                  {trace.requestId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Fecha</dt>
                <dd>{new Date(trace.timestamp).toLocaleString("es-MX")}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Endpoint</dt>
                <dd>
                  {trace.method} {trace.route}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Parámetro</dt>
                <dd>
                  {trace.source.parameter} ={" "}
                  <code className="rounded bg-slate-100 px-1 text-xs">
                    {trace.source.safePreview}
                  </code>
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Funciones recorridas</dt>
                <dd className="mt-1 font-mono text-xs text-slate-800">
                  {trace.flow.join(" → ")}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-slate-500">SQL sink</dt>
                <dd className="mt-1 break-all font-mono text-xs">
                  {trace.sink.description}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Validación</dt>
                <dd>
                  {trace.validation.performed
                    ? trace.validation.result
                    : "NO REALIZADA"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Explicación</dt>
                <dd>{trace.explanation}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
