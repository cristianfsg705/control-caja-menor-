import {
  AlertCircle,
  ArrowUpDown,
  ReceiptText,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { formatCOP, formatDateCO, formatMonthLabel } from '../lib/gastosStore.ts';
import { CATEGORIAS, type CategoriaGasto, type Gasto } from '../types/gasto.ts';

export type SortOrder = 'fecha-desc' | 'fecha-asc' | 'valor-desc';

interface GastosTableProps {
  selectedMonth: string;
  gastosMes: Gasto[];
  filteredGastos: Gasto[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: CategoriaGasto | 'Todas';
  onCategoryFilterChange: (cat: CategoriaGasto | 'Todas') => void;
  sortOrder: SortOrder;
  onSortOrderChange: (order: SortOrder) => void;
  onRequestDelete: (gasto: Gasto) => void;
  onFocusForm: () => void;
}

export function GastosTable({
  selectedMonth,
  gastosMes,
  filteredGastos,
  isLoading,
  errorMessage,
  onRetry,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  sortOrder,
  onSortOrderChange,
  onRequestDelete,
  onFocusForm,
}: GastosTableProps) {
  const subtotalFiltrado = filteredGastos.reduce((sum, g) => sum + g.valor, 0);
  const hasFilters = searchQuery.trim().length > 0 || categoryFilter !== 'Todas';

  return (
    <section
      id="movimientos"
      aria-labelledby="movimientos-heading"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Table Header & Controls */}
      <div className="space-y-4 border-b border-slate-200 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="movimientos-heading"
              className="text-lg font-semibold text-slate-900"
            >
              Movimientos de {formatMonthLabel(selectedMonth).toLowerCase()}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {isLoading
                ? 'Cargando movimientos...'
                : `Mostrando ${filteredGastos.length} de ${gastosMes.length} ${
                    gastosMes.length === 1 ? 'gasto' : 'gastos'
                  }`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-gastos" className="sr-only">
              Ordenar gastos
            </label>
            <div className="relative flex items-center">
              <ArrowUpDown
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-500"
                aria-hidden="true"
              />
              <select
                id="sort-gastos"
                value={sortOrder}
                onChange={(e) => onSortOrderChange(e.target.value as SortOrder)}
                className="min-h-[40px] rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-slate-900 cursor-pointer"
              >
                <option value="fecha-desc">Más recientes</option>
                <option value="fecha-asc">Más antiguos</option>
                <option value="valor-desc">Mayor valor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search + Category Segmented Filter */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por concepto..."
              aria-label="Buscar gastos por concepto"
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus-visible:outline-2 focus-visible:outline-slate-900"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar por categoría"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {(['Todas', ...CATEGORIAS] as const).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryFilterChange(cat)}
                  className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Loading / Error / Empty / Populated States */}
      {isLoading ? (
        <div className="divide-y divide-slate-100" aria-busy="true">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 px-6 py-3.5"
            >
              <div className="flex items-center gap-6">
                <div className="h-4 w-20 rounded bg-slate-100" />
                <div className="h-4 w-44 rounded bg-slate-100" />
                <div className="hidden h-4 w-20 rounded bg-slate-100 sm:block" />
              </div>
              <div className="h-4 w-24 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : errorMessage ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No se pudieron cargar los gastos
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reintentar</span>
          </button>
        </div>
      ) : gastosMes.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            Sin gastos en {formatMonthLabel(selectedMonth).toLowerCase()}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            El sobre digital está al 100% con $500.000 COP disponibles. Registra el primer recibo para llevar el control exacto.
          </p>
          <button
            type="button"
            onClick={onFocusForm}
            className="mt-5 min-h-[40px] whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 cursor-pointer"
          >
            Registrar primer gasto
          </button>
        </div>
      ) : filteredGastos.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            Sin coincidencias
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            No hay gastos que coincidan con los filtros seleccionados.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryFilterChange('Todas');
              }}
              className="mt-4 min-h-[40px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 cursor-pointer"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-2.5 pl-6 pr-3 whitespace-nowrap">
                    Fecha
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Concepto
                  </th>
                  <th scope="col" className="px-3 py-2.5 whitespace-nowrap">
                    Categoría
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2.5 text-right whitespace-nowrap"
                  >
                    Valor
                  </th>
                  <th
                    scope="col"
                    className="py-2.5 pl-3 pr-6 text-right whitespace-nowrap"
                  >
                    Acción
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGastos.map((gasto) => (
                  <tr
                    key={gasto.id}
                    className="transition-colors duration-150 hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap py-2.5 pl-6 pr-3 font-mono text-xs tabular-nums text-slate-600">
                      {formatDateCO(gasto.fecha)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-900">
                      <span
                        className="block max-w-[320px] truncate"
                        title={gasto.concepto}
                      >
                        {gasto.concepto}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      {gasto.categoria}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-medium tabular-nums text-slate-900">
                      {formatCOP(gasto.valor)}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => onRequestDelete(gasto)}
                        aria-label={`Eliminar gasto ${gasto.concepto}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Eliminar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Ledger Footer Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/50 px-6 py-3 text-xs text-slate-600">
            <span className="tabular-nums">
              {hasFilters ? 'Subtotal filtrado' : 'Total del mes'} (
              {filteredGastos.length}{' '}
              {filteredGastos.length === 1 ? 'registro' : 'registros'})
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
              {formatCOP(subtotalFiltrado)}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
