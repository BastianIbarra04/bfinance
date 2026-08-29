// lib/resumenes.ts
import { prisma } from "@/lib/prisma";

const fmt = (n: number) => Math.round(n).toLocaleString("es-CL");

/**
 * Resumen de los últimos 7 días de gasto. Pensado para correr los domingos.
 * Devuelve null si no hubo gastos (evita mandar un push vacío).
 */
export async function generarResumenSemanal(ahora: Date) {
  const finSemana = new Date(ahora);
  finSemana.setHours(23, 59, 59, 999);
  const inicioSemana = new Date(ahora);
  inicioSemana.setDate(inicioSemana.getDate() - 6);
  inicioSemana.setHours(0, 0, 0, 0);

  const movimientos = await prisma.movimiento.findMany({
    where: { fecha: { gte: inicioSemana, lte: finSemana }, tipo: "GASTO" },
    include: { categoria: true },
  });

  const total = movimientos.reduce((acc, m) => acc + m.monto, 0);
  if (total === 0) return null;

  const porCategoria = movimientos.reduce((acc, m) => {
    const nombre = m.categoria?.nombre ?? "Sin categoría";
    acc[nombre] = (acc[nombre] ?? 0) + m.monto;
    return acc;
  }, {} as Record<string, number>);

  const [topNombre, topMonto] = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];

  return {
    title: "Resumen semanal",
    body: `Gastaste $${fmt(total)} esta semana. Lo más alto: ${topNombre} ($${fmt(topMonto)}).`,
  };
}

/**
 * Resumen de un ciclo financiero que se acaba de cerrar (ver
 * obtenerCicloRecienCerrado en lib/ciclos.ts). Reemplaza al resumen mensual
 * calendario: como el fin de un ciclo puede caer cualquier día, este resumen
 * se dispara cuando el ciclo realmente cierra, no el día 1 del mes.
 * Devuelve null si no hubo movimientos en ese ciclo.
 */
export async function generarResumenCiclo(ciclo: { id: string; nombre: string }) {
  const [movimientos, categoriasConLimite] = await Promise.all([
    prisma.movimiento.findMany({ where: { cicloId: ciclo.id } }),
    prisma.categoria.findMany({ where: { limiteMensual: { not: null }, tipo: "GASTO" } }),
  ]);

  const gastos = movimientos.filter(m => m.tipo === "GASTO").reduce((a, m) => a + m.monto, 0);
  const ingresos = movimientos.filter(m => m.tipo === "INGRESO").reduce((a, m) => a + m.monto, 0);
  if (gastos === 0 && ingresos === 0) return null;

  const gastadoPorCategoria = movimientos
    .filter(m => m.tipo === "GASTO" && m.categoriaId)
    .reduce((acc, m) => {
      acc[m.categoriaId!] = (acc[m.categoriaId!] ?? 0) + m.monto;
      return acc;
    }, {} as Record<string, number>);

  const pasados = categoriasConLimite.filter(
    c => (gastadoPorCategoria[c.id] ?? 0) > c.limiteMensual!
  ).length;

  let body = `Gastaste $${fmt(gastos)}${ingresos > 0 ? ` e ingresaste $${fmt(ingresos)}` : ""} en ${ciclo.nombre}.`;
  if (pasados > 0) {
    body += ` Te pasaste del presupuesto en ${pasados} ${pasados === 1 ? "categoría" : "categorías"}.`;
  }

  return { title: `Resumen de ${ciclo.nombre}`, body };
}
