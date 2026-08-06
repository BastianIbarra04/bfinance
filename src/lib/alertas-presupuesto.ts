// lib/alertas-presupuesto.ts
import { prisma } from "@/lib/prisma";
import { enviarPushATodos } from "@/lib/push";

const UMBRAL_CERCA = 0.8; // 80% del límite

/**
 * Revisa si el gasto que se acaba de registrar cruzó el 80% o el 100%
 * del límite mensual de su categoría, y si es así envía una notificación
 * push. Es "sin estado": compara el total del mes antes y después de
 * este movimiento, así que solo notifica una vez por umbral por mes
 * (la próxima compra en la misma categoría ya no vuelve a cruzar el umbral).
 *
 * Se ignoran categorías sin límite, categorías de ingreso, y movimientos
 * sin categoría.
 */
export async function verificarPresupuestoYNotificar(
  categoriaId: string | null,
  montoNuevo: number,
  fecha: Date
) {
  if (!categoriaId || montoNuevo <= 0) return;

  const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
  if (!categoria || categoria.tipo !== "GASTO" || !categoria.limiteMensual || categoria.limiteMensual <= 0) {
    return;
  }

  const inicioMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
  const finMes = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0, 23, 59, 59);

  const { _sum } = await prisma.movimiento.aggregate({
    _sum: { monto: true },
    where: {
      categoriaId,
      tipo: "GASTO",
      fecha: { gte: inicioMes, lte: finMes },
    },
  });

  const totalActual = _sum.monto ?? 0; // ya incluye el movimiento recién creado
  const totalAntes = totalActual - montoNuevo;
  const limite = categoria.limiteMensual;

  const pctAntes = totalAntes / limite;
  const pctActual = totalActual / limite;
  const fmt = (n: number) => Math.round(n).toLocaleString("es-CL");

  if (pctAntes < 1 && pctActual >= 1) {
    await enviarPushATodos({
      title: `Te pasaste del presupuesto de ${categoria.nombre}`,
      body: `Llevas $${fmt(totalActual)} de $${fmt(limite)} este mes.`,
    });
  } else if (pctAntes < UMBRAL_CERCA && pctActual >= UMBRAL_CERCA) {
    await enviarPushATodos({
      title: `Estás cerca del límite en ${categoria.nombre}`,
      body: `Llevas $${fmt(totalActual)} de $${fmt(limite)} (${Math.round(pctActual * 100)}%).`,
    });
  }
}
