import { ProductSearch } from "@/components/ProductSearch";
import { getLabMode } from "@/lib/environment";

export const dynamic = "force-dynamic";

export default function ProductosPage() {
  const labMode = getLabMode();

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">
          Búsqueda de productos
        </h1>
        <p className="text-slate-700">
          Introduzca el identificador de un producto. El modo actual determina
          si la consulta se concatena (vulnerable) o se parametriza (seguro).
        </p>
        <p className="text-sm text-slate-600">
          Modo actual:{" "}
          <span
            className={
              labMode === "SECURE" ? "font-semibold text-teal-700" : "font-semibold text-rose-700"
            }
          >
            {labMode}
          </span>
        </p>
      </section>
      <ProductSearch />
    </div>
  );
}
