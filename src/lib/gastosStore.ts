import { supabase } from '../supabase.ts';
import {
  CATEGORIAS,
  PRESUPUESTO_MENSUAL_COP,
  type CategoriaGasto,
  type Gasto,
  type NuevoGastoInput,
  type ResumenCategoria,
  type ResumenMensual,
} from '../types/gasto.ts';

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function getTodayColombiaDateString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function getCurrentMonthKey(): string {
  return getTodayColombiaDateString().slice(0, 7);
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return getCurrentMonthKey();
  }
  const date = new Date(year, month - 1 + delta, 1);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
  return `${nextYear}-${nextMonth}`;
}

export function getMonthDateRange(monthKey: string): {
  start: string;
  end: string;
} {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    const fallback = getCurrentMonthKey();
    return getMonthDateRange(fallback);
  }
  const lastDay = new Date(year, month, 0).getDate();
  return {
    start: `${yStr}-${String(month).padStart(2, '0')}-01`,
    end: `${yStr}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return monthKey;
  }
  return `${MONTH_NAMES_ES[month - 1]} ${year}`;
}

export function formatCOP(value: number): string {
  const rounded = Math.round(value);
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(rounded);
}

export function formatDateCO(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function isValidCategoria(value: string): value is CategoriaGasto {
  return (CATEGORIAS as readonly string[]).includes(value);
}

function mapDbRowToGasto(row: {
  id: number | string;
  fecha: string;
  concepto: string;
  categoria: string;
  valor: number | string;
}): Gasto {
  const categoriaVal = isValidCategoria(row.categoria) ? row.categoria : 'Papelería';
  return {
    id: Number(row.id),
    fecha: String(row.fecha).slice(0, 10),
    concepto: String(row.concepto),
    categoria: categoriaVal,
    valor: Math.round(Number(row.valor)),
  };
}

export type ValidationResult =
  | { ok: true; data: NuevoGastoInput }
  | { ok: false; field?: keyof NuevoGastoInput; message: string };

export function validateNuevoGastoInput(input: {
  fecha: string;
  concepto: string;
  categoria: string;
  valor: number;
}): ValidationResult {
  if (!input.fecha || !isValidIsoDate(input.fecha)) {
    return {
      ok: false,
      field: 'fecha',
      message: 'La fecha es obligatoria y debe tener un formato válido.',
    };
  }

  const trimmedConcepto = input.concepto.trim();
  if (trimmedConcepto.length === 0) {
    return {
      ok: false,
      field: 'concepto',
      message: 'El concepto es obligatorio y no puede estar vacío.',
    };
  }

  if (!isValidCategoria(input.categoria)) {
    return {
      ok: false,
      field: 'categoria',
      message: 'Selecciona una categoría válida: Papelería, Cafetería, Transporte o Aseo.',
    };
  }

  if (!Number.isInteger(input.valor) || input.valor <= 0) {
    return {
      ok: false,
      field: 'valor',
      message: 'El valor debe ser un número entero en pesos mayor que $0.',
    };
  }

  return {
    ok: true,
    data: {
      fecha: input.fecha,
      concepto: trimmedConcepto,
      categoria: input.categoria,
      valor: input.valor,
    },
  };
}

export async function fetchGastosByMonth(monthKey: string): Promise<Gasto[]> {
  const { start, end } = getMonthDateRange(monthKey);
  const { data, error } = await supabase
    .from('gastos')
    .select('id, fecha, concepto, categoria, valor')
    .gte('fecha', start)
    .lte('fecha', end)
    .order('fecha', { ascending: false })
    .order('id', { ascending: false });

  if (error) {
    throw new Error(error.message || 'No se pudieron consultar los gastos en Supabase.');
  }

  return (data ?? []).map(mapDbRowToGasto);
}

export async function insertGastoInSupabase(
  input: NuevoGastoInput
): Promise<Gasto> {
  const targetMonth = input.fecha.slice(0, 7);
  const monthGastos = await fetchGastosByMonth(targetMonth);
  const gastadoMes = monthGastos.reduce((sum, g) => sum + g.valor, 0);
  const disponibleMes = PRESUPUESTO_MENSUAL_COP - gastadoMes;

  if (input.valor > disponibleMes) {
    throw new Error(
      `No se puede registrar el gasto: supera el saldo disponible de ${formatCOP(Math.max(0, disponibleMes))} COP para ${formatMonthLabel(targetMonth).toLowerCase()}.`
    );
  }

  const { data, error } = await supabase
    .from('gastos')
    .insert([
      {
        fecha: input.fecha,
        concepto: input.concepto,
        categoria: input.categoria,
        valor: input.valor,
      },
    ])
    .select('id, fecha, concepto, categoria, valor')
    .single();

  if (error || !data) {
    throw new Error(
      error?.message || 'No se pudo registrar el gasto en la base de datos.'
    );
  }

  return mapDbRowToGasto(data);
}

export async function deleteGastoInSupabase(id: number): Promise<void> {
  const { error } = await supabase.from('gastos').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'No se pudo eliminar el gasto.');
  }
}

export function buildResumenMensual(
  gastosMes: Gasto[],
  monthKey: string
): ResumenMensual {
  const totalGastado = gastosMes.reduce((sum, g) => sum + g.valor, 0);
  const saldoDisponible = PRESUPUESTO_MENSUAL_COP - totalGastado;
  const porcentajeConsumido = Math.min(
    100,
    Math.max(0, Math.round((totalGastado / PRESUPUESTO_MENSUAL_COP) * 100))
  );

  const porCategoria: ResumenCategoria[] = CATEGORIAS.map((categoria) => {
    const items = gastosMes.filter((g) => g.categoria === categoria);
    const total = items.reduce((sum, g) => sum + g.valor, 0);
    const porcentajeDelGasto =
      totalGastado > 0 ? Math.round((total / totalGastado) * 100) : 0;
    return {
      categoria,
      total,
      cantidad: items.length,
      porcentajeDelGasto,
    };
  });

  return {
    mes: monthKey,
    presupuesto: PRESUPUESTO_MENSUAL_COP,
    totalGastado,
    saldoDisponible,
    porcentajeConsumido,
    cantidadGastos: gastosMes.length,
    porCategoria,
  };
}

export function exportGastosCSV(gastosMes: Gasto[], monthKey: string): void {
  const headers = ['ID', 'Fecha', 'Concepto', 'Categoría', 'Valor (COP)'];
  const sorted = [...gastosMes].sort(
    (a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id
  );
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = sorted.map((g) =>
    [g.id, g.fecha, g.concepto, g.categoria, g.valor].map(escapeCell).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `caja-menor-${monthKey}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
