import { Download, Plus } from 'lucide-react';

interface TopBarProps {
  onRegistrarClick: () => void;
  onExportCSV: () => void;
  hasGastosMes: boolean;
}

export function TopBar({
  onRegistrarClick,
  onExportCSV,
  hasGastosMes,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#resumen"
          className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900"
        >
          Caja Menor
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#resumen"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline underline-offset-4"
          >
            Resumen mensual
          </a>
          <a
            href="#categorias"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline underline-offset-4"
          >
            Categorías
          </a>
          <a
            href="#movimientos"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline underline-offset-4"
          >
            Movimientos
          </a>
          <button
            type="button"
            onClick={onExportCSV}
            disabled={!hasGastosMes}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-900 hover:underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRegistrarClick}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Registrar gasto</span>
          </button>
        </div>
      </div>
    </header>
  );
}
