import Link from "next/link";

export function SecurityBanner() {
  return (
    <div
      role="alert"
      className="border-b border-amber-700/40 bg-amber-100 px-4 py-3 text-center text-sm text-amber-950"
    >
      <p className="font-semibold tracking-wide">
        LABORATORIO EDUCATIVO VULNERABLE
      </p>
      <p>
        Úsese únicamente en localhost o en una red autorizada por el docente.
      </p>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          SecureMarket SQL Injection Lab
        </Link>
        <nav className="flex flex-wrap gap-4 text-sm text-slate-700">
          <Link className="hover:text-teal-800" href="/productos">
            Productos
          </Link>
          <Link className="hover:text-teal-800" href="/laboratorio/registros">
            Panel IAST
          </Link>
        </nav>
      </div>
    </header>
  );
}
