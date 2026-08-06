"use client";

import { useState, type FormEvent } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
};

type SearchResponse = {
  products?: Product[];
  count?: number;
  requestId?: string;
  labMode?: "VULNERABLE" | "SECURE";
  queryDescription?: string;
  error?: string;
  details?: string[];
};

export function ProductSearch() {
  const [productId, setProductId] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        `/api/products?id=${encodeURIComponent(productId)}`,
      );
      const data = (await response.json()) as SearchResponse;
      setResult(data);
    } catch {
      setResult({
        error: "No se pudo contactar al servidor.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end"
      >
        <label className="flex-1 text-sm text-slate-700">
          Identificador del producto
          <input
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-teal-600"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            placeholder="Ejemplo: 1"
            name="id"
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {loading ? "Buscando…" : "Buscar"}
        </button>
      </form>

      {result && (
        <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap gap-4 text-sm text-slate-700">
            <p>
              <span className="font-medium text-slate-500">Modo:</span>{" "}
              <span
                className={
                  result.labMode === "SECURE"
                    ? "text-teal-700"
                    : "text-rose-700"
                }
              >
                {result.labMode ?? "desconocido"}
              </span>
            </p>
            <p>
              <span className="font-medium text-slate-500">Request ID:</span>{" "}
              <code className="text-xs">{result.requestId ?? "—"}</code>
            </p>
            {result.queryDescription && (
              <p>
                <span className="font-medium text-slate-500">Consulta:</span>{" "}
                {result.queryDescription}
              </p>
            )}
          </div>

          {result.error ? (
            <div className="rounded border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              <p className="font-medium">{result.error}</p>
              {result.details && result.details.length > 0 && (
                <ul className="mt-2 list-disc pl-5">
                  {result.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="px-2 py-2 font-medium">ID</th>
                    <th className="px-2 py-2 font-medium">Nombre</th>
                    <th className="px-2 py-2 font-medium">Categoría</th>
                    <th className="px-2 py-2 font-medium">Precio</th>
                  </tr>
                </thead>
                <tbody>
                  {(result.products ?? []).length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-2 py-4 text-center text-slate-500"
                      >
                        Sin resultados.
                      </td>
                    </tr>
                  ) : (
                    (result.products ?? []).map((product) => (
                      <tr
                        key={`${product.id}-${product.name}`}
                        className="border-b border-slate-100 text-slate-800"
                      >
                        <td className="px-2 py-2">{product.id}</td>
                        <td className="px-2 py-2">{product.name}</td>
                        <td className="px-2 py-2">{product.category}</td>
                        <td className="px-2 py-2">
                          ${product.price.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
