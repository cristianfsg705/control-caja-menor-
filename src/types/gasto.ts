export const PRESUPUESTO_MENSUAL_COP = 500_000;

export const CATEGORIAS = [
  'Papelería',
  'Cafetería',
  'Transporte',
  'Aseo',
] as const;

export type CategoriaGasto = (typeof CATEGORIAS)[number];

export interface Gasto {
  id: number;
  fecha: string; // YYYY-MM-DD
  concepto: string;
  categoria: CategoriaGasto;
  valor: number; // integer COP > 0
}

export interface NuevoGastoInput {
  fecha: string;
  concepto: string;
  categoria: CategoriaGasto;
  valor: number;
}

export interface ResumenCategoria {
  categoria: CategoriaGasto;
  total: number;
  cantidad: number;
  porcentajeDelGasto: number;
}

export interface ResumenMensual {
  mes: string; // YYYY-MM
  presupuesto: number;
  totalGastado: number;
  saldoDisponible: number;
  porcentajeConsumido: number;
  cantidadGastos: number;
  porCategoria: ResumenCategoria[];
}
