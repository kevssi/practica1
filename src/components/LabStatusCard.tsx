type LabStatusProps = {
  labMode: "VULNERABLE" | "SECURE";
  iastEnabled: boolean;
  zenEnabled: boolean;
  aikidoBlock: boolean;
  aikidoTokenConfigured: boolean;
};

export function LabStatusCard({
  labMode,
  iastEnabled,
  zenEnabled,
  aikidoBlock,
  aikidoTokenConfigured,
}: LabStatusProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold text-slate-900">
        Estado del laboratorio
      </h2>
      <dl className="grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
        <div>
          <dt className="font-medium text-slate-500">Modo</dt>
          <dd
            className={
              labMode === "VULNERABLE" ? "text-rose-700" : "text-teal-700"
            }
          >
            {labMode}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">IAST educativo</dt>
          <dd>{iastEnabled ? "Activo" : "Inactivo"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">Aikido Zen</dt>
          <dd>
            {!zenEnabled
              ? "Desactivado"
              : aikidoBlock
                ? "Bloqueo"
                : "Detección"}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-slate-500">Token Aikido</dt>
          <dd>{aikidoTokenConfigured ? "Configurado" : "No configurado"}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-slate-500">
        Los cambios en variables de entorno requieren reiniciar la aplicación.
      </p>
    </section>
  );
}
