import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import {
  formatCOP,
  formatMonthLabel,
  getTodayColombiaDateString,
  validateNuevoGastoInput,
} from '../lib/gastosStore.ts';
import {
  CATEGORIAS,
  PRESUPUESTO_MENSUAL_COP,
  type CategoriaGasto,
  type Gasto,
  type NuevoGastoInput,
} from '../types/gasto.ts';

interface RegistrarGastoFormProps {
  selectedMonth: string;
  gastosMes: Gasto[];
  onCreateGasto: (input: NuevoGastoInput) => Promise<void>;
  conceptoInputRef: RefObject<HTMLInputElement | null>;
}

function getDefaultDateForMonth(monthKey: string): string {
  const todayColombia = getTodayColombiaDateString();
  if (todayColombia.startsWith(monthKey)) {
    return todayColombia;
  }
  return `${monthKey}-01`;
}

export function RegistrarGastoForm({
  selectedMonth,
  gastosMes,
  onCreateGasto,
  conceptoInputRef,
}: RegistrarGastoFormProps) {
  const [fecha, setFecha] = useState<string>(() =>
    getDefaultDateForMonth(selectedMonth)
  );
  const [concepto, setConcepto] = useState<string>('');
  const [categoria, setCategoria] = useState<CategoriaGasto>('Papelería');
  const [valorRaw, setValorRaw] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<keyof NuevoGastoInput | null>(null);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  useEffect(() => {
    setFecha((prev) => {
      if (prev.startsWith(selectedMonth)) return prev;
      return getDefaultDateForMonth(selectedMonth);
    });
  }, [selectedMonth]);

  useEffect(() => {
    if (!savedFeedback) return;
    const timer = window.setTimeout(() => setSavedFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [savedFeedback]);

  const targetMonth = /^\d{4}-\d{2}-\d{2}$/.test(fecha)
    ? fecha.slice(0, 7)
    : selectedMonth;
  const isSameAsSelectedMonth = targetMonth === selectedMonth;
  const spentInSelectedMonth = gastosMes.reduce((sum, g) => sum + g.valor, 0);
  const availableInSelectedMonth = Math.max(
    0,
    PRESUPUESTO_MENSUAL_COP - spentInSelectedMonth
  );

  const numericValor = valorRaw === '' ? 0 : Number(valorRaw);

  const handleValorChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    setValorRaw(digitsOnly);
    if (errorField === 'valor') {
      setErrorMsg(null);
      setErrorField(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSavedFeedback(null);

    const parsedValor = valorRaw === '' ? 0 : Number.parseInt(valorRaw, 10);
    const validation = validateNuevoGastoInput({
      fecha,
      concepto,
      categoria,
      valor: parsedValor,
    });

    if (!validation.ok) {
      setErrorMsg(validation.message);
      setErrorField(validation.field ?? null);
      return;
    }

    if (isSameAsSelectedMonth && validation.data.valor > availableInSelectedMonth) {
      setErrorMsg(
        `No se puede registrar el gasto: supera el saldo disponible de ${formatCOP(availableInSelectedMonth)} COP para ${formatMonthLabel(selectedMonth).toLowerCase()}.`
      );
      setErrorField('valor');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setErrorField(null);

    try {
      await onCreateGasto(validation.data);
      setConcepto('');
      setValorRaw('');
      setSavedFeedback(
        `Gasto guardado: ${validation.data.concepto} (${formatCOP(validation.data.valor)})`
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al registrar el gasto.';
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <aside
      id="registrar-gasto"
      aria-labelledby="form-heading"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 id="form-heading" className="text-lg font-semibold text-slate-900">
          Registrar gasto
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Todos los campos son obligatorios. El valor debe ser en pesos COP mayor que $0.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {/* Fecha */}
        <div>
          <label
            htmlFor="gasto-fecha"
            className="block text-sm font-medium text-slate-700"
          >
            Fecha
          </label>
          <input
            id="gasto-fecha"
            name="fecha"
            type="date"
            required
            disabled={isSubmitting}
            value={fecha}
            onChange={(e) => {
              setFecha(e.target.value);
              if (errorField === 'fecha' || errorField === 'valor') {
                setErrorMsg(null);
                setErrorField(null);
              }
            }}
            aria-invalid={errorField === 'fecha'}
            className={`mt-1.5 block min-h-[42px] w-full rounded-lg border bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 disabled:bg-slate-50 disabled:text-slate-500 ${
              errorField === 'fecha' ? 'border-red-500' : 'border-slate-300'
            }`}
          />
        </div>

        {/* Concepto */}
        <div>
          <label
            htmlFor="gasto-concepto"
            className="block text-sm font-medium text-slate-700"
          >
            Concepto
          </label>
          <input
            ref={conceptoInputRef}
            id="gasto-concepto"
            name="concepto"
            type="text"
            required
            disabled={isSubmitting}
            maxLength={140}
            placeholder="Ej. Resma papel carta, café oficina, taxi diligencia"
            value={concepto}
            onChange={(e) => {
              setConcepto(e.target.value);
              if (errorField === 'concepto') {
                setErrorMsg(null);
                setErrorField(null);
              }
            }}
            aria-invalid={errorField === 'concepto'}
            className={`mt-1.5 block min-h-[42px] w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 disabled:bg-slate-50 disabled:text-slate-500 ${
              errorField === 'concepto' ? 'border-red-500' : 'border-slate-300'
            }`}
          />
        </div>

        {/* Categoría */}
        <fieldset disabled={isSubmitting}>
          <legend className="block text-sm font-medium text-slate-700">
            Categoría
          </legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {CATEGORIAS.map((cat) => {
              const selected = categoria === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoria(cat);
                    if (errorField === 'categoria') {
                      setErrorMsg(null);
                      setErrorField(null);
                    }
                  }}
                  aria-pressed={selected}
                  className={`min-h-[40px] whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Valor */}
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="gasto-valor"
              className="block text-sm font-medium text-slate-700"
            >
              Valor (COP)
            </label>
            {numericValor > 0 && (
              <span className="font-mono text-xs font-medium tabular-nums text-slate-600">
                {formatCOP(numericValor)}
              </span>
            )}
          </div>
          <div className="relative mt-1.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-sm text-slate-500"
            >
              $
            </span>
            <input
              id="gasto-valor"
              name="valor"
              type="text"
              inputMode="numeric"
              required
              disabled={isSubmitting}
              placeholder="25000"
              value={valorRaw}
              onChange={(e) => handleValorChange(e.target.value)}
              aria-invalid={errorField === 'valor'}
              className={`block min-h-[42px] w-full rounded-lg border bg-white py-2 pl-7 pr-12 font-mono text-sm tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 disabled:bg-slate-50 disabled:text-slate-500 ${
                errorField === 'valor' ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-slate-400"
            >
              COP
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {isSameAsSelectedMonth ? (
              <>
                Disponible en {formatMonthLabel(targetMonth).toLowerCase()}:{' '}
                <span className="font-mono font-medium text-slate-700">
                  {formatCOP(availableInSelectedMonth)}
                </span>
              </>
            ) : (
              <>
                Se validará contra el cupo de {formatMonthLabel(targetMonth).toLowerCase()}.
              </>
            )}
          </p>
        </div>

        {/* Validation / Server Error */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success Feedback */}
        {savedFeedback && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800"
          >
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>{savedFeedback}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] w-full whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? 'Guardando...' : 'Guardar gasto'}
        </button>
      </form>
    </aside>
  );
}
