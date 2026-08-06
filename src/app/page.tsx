import Link from "next/link";
import { LabStatusCard } from "@/components/LabStatusCard";
import { getLabStatus } from "@/lib/environment";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const status = getLabStatus();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-800">
          Seguridad en el Desarrollo de Aplicaciones
        </p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          SecureMarket SQL Injection Lab
        </h1>
        <p className="max-w-3xl text-slate-700">
          Laboratorio mínimo centrado en una sola vulnerabilidad: SQL Injection
          en la búsqueda de productos por identificador. Permite observar el
          ciclo detectar → proteger → corregir → revalidar con IAST educativo,
          OWASP ZAP, SQLMap y Aikido Zen.
        </p>
      </section>

      <LabStatusCard
        labMode={status.labMode}
        iastEnabled={status.iastEnabled}
        zenEnabled={status.zenEnabled}
        aikidoBlock={status.aikidoBlock}
        aikidoTokenConfigured={status.aikidoTokenConfigured}
      />

      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/productos"
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-600"
        >
          <h2 className="font-semibold text-slate-900">Búsqueda de productos</h2>
          <p className="mt-2 text-sm text-slate-600">
            Endpoint vulnerable o seguro según LAB_MODE.
          </p>
        </Link>
        <Link
          href="/laboratorio/registros"
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-600"
        >
          <h2 className="font-semibold text-slate-900">Panel IAST</h2>
          <p className="mt-2 text-sm text-slate-600">
            Recorrido interno de la entrada hasta el SQL sink.
          </p>
        </Link>
      </section>
    </div>
  );
}
