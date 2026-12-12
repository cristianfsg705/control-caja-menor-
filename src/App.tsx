import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal.tsx';
import { GastosTable, type SortOrder } from './components/GastosTable.tsx';
import { RegistrarGastoForm } from './components/RegistrarGastoForm.tsx';
import { ResumenMensualSection } from './components/ResumenMensualSection.tsx';
import { TopBar } from './components/TopBar.tsx';
import {
  buildResumenMensual,
  deleteGastoInSupabase,
  exportGastosCSV,
  fetchGastosByMonth,
  getCurrentMonthKey,
  insertGastoInSupabase,
} from './lib/gastosStore.ts';
import type { CategoriaGasto, Gasto, NuevoGastoInput } from './types/gasto.ts';

export default function App() {
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    getCurrentMonthKey()
  );
  const [gastosMes, setGastosMes] = useState<Gasto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<CategoriaGasto | 'Todas'>(
    'Todas'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('fecha-desc');

  const [gastoToDelete, setGastoToDelete] = useState<Gasto | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const conceptoInputRef = useRef<HTMLInputElement | null>(null);

  const loadMonthGastos = useCallback(async (monthKey: string) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const rows = await fetchGastosByMonth(monthKey);
      setGastosMes(rows);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error al conectar con Supabase.';
      setFetchError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMonthGastos(selectedMonth);
  }, [selectedMonth, loadMonthGastos]);

  const resumen = useMemo(
    () => buildResumenMensual(gastosMes, selectedMonth),
    [gastosMes, selectedMonth]
  );

  const filteredGastos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = gastosMes.filter((g) => {
      if (categoryFilter !== 'Todas' && g.categoria !== categoryFilter) {
        return false;
      }
      if (query && !g.concepto.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'fecha-asc') {
        return a.fecha.localeCompare(b.fecha) || a.id - b.id;
      }
      if (sortOrder === 'valor-desc') {
        return b.valor - a.valor || b.fecha.localeCompare(a.fecha);
      }
      return b.fecha.localeCompare(a.fecha) || b.id - a.id;
    });
  }, [gastosMes, categoryFilter, searchQuery, sortOrder]);

  const handleFocusForm = () => {
    const el = document.getElementById('registrar-gasto');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      conceptoInputRef.current?.focus();
    }, 180);
  };

  const handleCreateGasto = async (input: NuevoGastoInput) => {
    const created = await insertGastoInSupabase(input);
    const createdMonth = created.fecha.slice(0, 7);
    if (createdMonth !== selectedMonth) {
      setCategoryFilter('Todas');
      setSelectedMonth(createdMonth);
    } else {
      await loadMonthGastos(selectedMonth);
    }
  };

  const handleConfirmDelete = async (id: number) => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteGastoInSupabase(id);
      setGastoToDelete(null);
      await loadMonthGastos(selectedMonth);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el gasto.';
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleCategoryFilter = (cat: CategoriaGasto) => {
    setCategoryFilter((prev) => (prev === cat ? 'Todas' : cat));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        onRegistrarClick={handleFocusForm}
        onExportCSV={() => exportGastosCSV(gastosMes, selectedMonth)}
        hasGastosMes={gastosMes.length > 0}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <ResumenMensualSection
          selectedMonth={selectedMonth}
          onSelectMonth={(month) => {
            setSelectedMonth(month);
            setCategoryFilter('Todas');
          }}
          resumen={resumen}
          activeCategoryFilter={categoryFilter}
          onToggleCategoryFilter={handleToggleCategoryFilter}
        />

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <RegistrarGastoForm
              selectedMonth={selectedMonth}
              gastosMes={gastosMes}
              onCreateGasto={handleCreateGasto}
              conceptoInputRef={conceptoInputRef}
            />
          </div>

          <div className="lg:col-span-8">
            <GastosTable
              selectedMonth={selectedMonth}
              gastosMes={gastosMes}
              filteredGastos={filteredGastos}
              isLoading={isLoading}
              errorMessage={fetchError}
              onRetry={() => void loadMonthGastos(selectedMonth)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              sortOrder={sortOrder}
              onSortOrderChange={setSortOrder}
              onRequestDelete={(gasto) => {
                setDeleteError(null);
                setGastoToDelete(gasto);
              }}
              onFocusForm={handleFocusForm}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Control de Caja Menor · Fondo mensual $500.000 COP</span>
          <span>Zona horaria Colombia (America/Bogota)</span>
        </div>
      </footer>

      <ConfirmDeleteModal
        gasto={gastoToDelete}
        isDeleting={isDeleting}
        deleteError={deleteError}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteError(null);
            setGastoToDelete(null);
          }
        }}
        onConfirm={(id) => void handleConfirmDelete(id)}
      />
    </div>
  );
}
