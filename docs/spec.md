# Spec: Control de caja menor

## Problema
Una oficina tiene $500.000 COP al mes de caja menor y nunca sabe cuánto queda.

## Datos (tabla gastos en Supabase)
fecha, concepto, categoría (Papelería, Cafetería, Transporte, Aseo) y valor en pesos.

## Funciones
1. Registrar un gasto.
2. Eliminar un gasto, pidiendo confirmación.
3. Ver total gastado, saldo disponible y total por categoría del mes.

## Regla de la base de datos
No se permite valor cero o negativo: CHECK (valor > 0).

## Cómo comprobar
- Con los datos de prueba: gastado $120.000 y saldo $380.000.
- Registrar un gasto y recargar: sigue guardado.
- Eliminar: pide confirmación; al cancelar no se borra.
- Registrar 0 o -5000: se rechaza.

## Técnica
React + Vite y Supabase, para computador y celular.
