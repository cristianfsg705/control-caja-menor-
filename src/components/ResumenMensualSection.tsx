import { ChevronLeft, ChevronRight, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import {
  formatCOP,
  formatMonthLabel,
  getCurrentMonthKey,
  shiftMonthKey,
} from '../lib/gastosStore.ts';
import type { CategoriaGasto, ResumenMensual } from '../types/gasto.ts';

interface ResumenMensualSectionProps {
  selectedMonth: string;
  onSelectMonth: (monthKey: string) => void;
  resumen: ResumenMensual;
  activeCategoryFilter: CategoriaGasto | 'Todas';
  onToggleCategoryFilter: (categoria: CategoriaGasto) => void;
}

export function ResumenMensualSection({
  selectedMonth,
  onSelectMonth,
  resumen,
  activeCategoryFilter,
  onToggleCategoryFilter,
}: ResumenMensualSectionProps) {
  const currentMonth = getCurrentMonthKey();
  const isCurrentMonth = selectedMonth === currentMonth;

  const isExhausted = resumen.saldoDisponible <= 0;
  const isLowBalance = !isExhausted && resumen.saldoDisponible < 100_000;

  const statusMeta = isExhausted
    ? {
        label: 'Fondo agotado',
        textClass: 'text-red-700',
        barClass: 'bg-red-600',
        Icon: XCircle,
      }
    : isLowBalance
      ? {
          label: 'Saldo bajo',
          textClass: 'text-amber-700',
          barClass: 'bg-amber-500',
          Icon: AlertTriangle,
        }
      : {
          label: 'Disponible',
          textClass: 'text-emerald-700',
          barClass: 'bg-emerald-600',
          Icon: CheckCircle2,
        };

  const StatusIcon = statusMeta.Icon;

  return (
    <section id="resumen" aria-labelledby="resumen-heading" className="space-y-6">
      {/* Month Selection Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="resumen-heading"
            className="text-balance text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Control de Caja Menor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Asignación fija de {formatCOP(resumen.presupuesto)} COP al mes ·{' '}
            <span>{resumen.cantidadGastos}</span>{' '}
            <span>{resumen.cantidadGastos === 1 ? 'gasto registrado' : 'gastos registrados'}</span>
          </p>
        </div>

        {/* Interactive Month Navigator */}
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => onSelectMonth(shiftMonthKey(selectedMonth, -1))}
              aria-label="Mes anterior"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center border-r border-slate-200 text-slate-600 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <label className="relative flex min-h-[40px] items-center px-3.5">
              <span className="sr-only">Seleccionar mes</span>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) {
                    onSelectMonth(e.target.value);
                  }
                }}
                aria-label="Mes seleccionado"
                className="sr-only"
              />
              <span className="whitespace-nowrap font-display text-sm font-semibold text-slate-900">
                {formatMonthLabel(selectedMonth)}
              </span>
            </label>

            <button
              type="button"
              onClick={() => onSelectMonth(shiftMonthKey(selectedMonth, 1))}
              aria-label="Mes siguiente"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center border-l border-slate-200 text-slate-600 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) {
                onSelectMonth(e.target.value);
              }
            }}
            aria-label="Elegir mes en calendario"
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-mono tabular-nums text-slate-700 focus-visible:outline-2 focus-visible:outline-slate-900"
          />

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => onSelectMonth(currentMonth)}
              className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              Mes actual
            </button>
          )}
        </div>
      </div>

      {/* Unified Monthly Summary Surface (Single-Elevation, Zero Nested Cards) */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {/* Saldo disponible */}
          <div className="p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-600">
                Saldo disponible
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </span>
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {formatCOP(resumen.saldoDisponible)}
            </p>
            <div className="mt-4">
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={resumen.porcentajeConsumido}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Porcentaje consumido de la caja menor"
              >
                <div
                  className={`h-full transition-transform duration-200 ${statusMeta.barClass}`}
                  style={{ width: `${resumen.porcentajeConsumido}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 tabular-nums">
                {resumen.porcentajeConsumido}% del cupo utilizado en{' '}
                {formatMonthLabel(selectedMonth).toLowerCase()}
              </p>
            </div>
          </div>

          {/* Total gastado */}
          <div className="p-6">
            <span className="text-sm font-medium text-slate-600">
              Total gastado
            </span>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {formatCOP(resumen.totalGastado)}
            </p>
            <p className="mt-4 text-xs text-slate-500 tabular-nums">
              {resumen.cantidadGastos}{' '}
              {resumen.cantidadGastos === 1 ? 'comprobante' : 'comprobantes'}{' '}
              <span aria-hidden="true">·</span>{' '}
              Promedio{' '}
              {resumen.cantidadGastos > 0
                ? formatCOP(Math.round(resumen.totalGastado / resumen.cantidadGastos))
                : formatCOP(0)}
            </p>
          </div>

          {/* Cupo mensual */}
          <div className="p-6">
            <span className="text-sm font-medium text-slate-600">
              Caja menor mensual
            </span>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {formatCOP(resumen.presupuesto)}
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Tope fijo mensual <span aria-hidden="true">·</span> Pesos colombianos (COP)
            </p>
          </div>
        </div>

        {/* Category Breakdown Section inside same surface separated by hairline divider */}
        <div id="categorias" className="border-t border-slate-200 p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Total por categoría
            </h2>
            <p className="text-xs text-slate-500">
              Haz clic en una categoría para filtrar los movimientos del mes
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resumen.porCategoria.map((item) => {
              const isActive = activeCategoryFilter === item.categoria;
              return (
                <button
                  key={item.categoria}
                  type="button"
                  onClick={() => onToggleCategoryFilter(item.categoria)}
                  aria-pressed={isActive}
                  className={`group flex flex-col justify-between rounded-lg border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isActive
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-800">
                      {item.categoria}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {item.porcentajeDelGasto}%
                    </span>
                  </div>

                  <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-slate-900">
                    {formatCOP(item.total)}
                  </p>

                  <div className="mt-3 space-y-1.5">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full ${isActive ? 'bg-slate-900' : 'bg-slate-400 group-hover:bg-slate-600'}`}
                        style={{ width: `${item.porcentajeDelGasto}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.cantidad}{' '}
                      {item.cantidad === 1 ? 'gasto' : 'gastos'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
