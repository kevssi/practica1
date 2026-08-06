import { TracesPanel } from "@/components/TracesPanel";
import { readTraces } from "@/security/iast/trace-store";

export const dynamic = "force-dynamic";

export default function RegistrosPage() {
  const traces = readTraces();

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">
          Panel IAST educativo
        </h1>
        <p className="text-slate-700">
          Este módulo representa de forma educativa algunos conceptos de IAST.
          No sustituye un producto IAST profesional. No se registran tokens,
          cookies, contraseñas ni variables de entorno.
        </p>
      </section>
      <TracesPanel initialTraces={traces} />
    </div>
  );
}
