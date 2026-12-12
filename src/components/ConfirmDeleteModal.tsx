import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { formatCOP, formatDateCO } from '../lib/gastosStore.ts';
import type { Gasto } from '../types/gasto.ts';

interface ConfirmDeleteModalProps {
  gasto: Gasto | null;
  isDeleting: boolean;
  deleteError: string | null;
  onCancel: () => void;
  onConfirm: (id: number) => void;
}

export function ConfirmDeleteModal({
  gasto,
  isDeleting,
  deleteError,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!gasto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gasto, isDeleting, onCancel]);

  if (!gasto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delete-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                ¿Eliminar este gasto?
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Esta acción quitará el registro y devolverá el valor al saldo disponible del mes.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            aria-label="Cerrar diálogo"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Expense detail summary */}
        <dl className="mt-5 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Concepto</dt>
            <dd className="text-right font-medium text-slate-900">
              {gasto.concepto}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Categoría</dt>
            <dd className="text-slate-800">{gasto.categoria}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Fecha</dt>
            <dd className="font-mono text-xs tabular-nums text-slate-700">
              {formatDateCO(gasto.fecha)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500">Valor</dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900">
              {formatCOP(gasto.valor)}
            </dd>
          </div>
        </dl>

        {deleteError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {deleteError}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="min-h-[40px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(gasto.id)}
            className="min-h-[40px] whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? 'Eliminando...' : 'Eliminar gasto'}
          </button>
        </div>
      </div>
    </div>
  );
}
