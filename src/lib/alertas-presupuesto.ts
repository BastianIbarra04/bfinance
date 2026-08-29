// lib/alertas-presupuesto.ts
import { prisma } from "@/lib/prisma";
import { notificar } from "@/lib/notificaciones";

const UMBRAL_CERCA = 0.8; // 80% del límite

/**
 * Revisa si el gasto que se acaba de registrar cruzó el 80% o el 100%
 * del límite de su categoría (por ciclo financiero, no por mes calendario),
 * y si es así envía una notificación push. Es "sin estado": compara el total
 * del período antes y después de este movimiento, así que solo notifica una
 * vez por umbral por período (la próxima compra en la misma categoría ya no
 * vuelve a cruzar el umbral).
 *
 * `cicloId` es el ciclo ya asignado al movimiento (ver determinarCiclo). Si
 * es null — todavía no existe ningún ciclo — cae de vuelta a mes calendario
 * usando `fecha`, igual que el resto de la app mientras se migra.
 *
 * Se ignoran categorías sin límite, categorías de ingreso, y movimientos
 * sin categoría.
 */
export async function verificarPresupuestoYNotificar(
  categoriaId: string | null,
  montoNuevo: number,
  fecha: Date,
  cicloId: string | null
) {
  if (!categoriaId || montoNuevo <= 0) return;

  const categoria = await prisma.categoria.findUnique({ where: { id: categoriaId } });
  if (!categoria || categoria.tipo !== "GASTO" || !categoria.limiteMensual || categoria.limiteMensual <= 0) {
    return;
  }

  const rangoPeriodo = cicloId
    ? { cicloId }
    : {
        fecha: {
          gte: new Date(fecha.getFullYear(), fecha.getMonth(), 1),
          lte: new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0, 23, 59, 59),
        },
      };

  const { _sum } = await prisma.movimiento.aggregate({
    _sum: { monto: true },
    where: {
      categoriaId,
      tipo: "GASTO",
      ...rangoPeriodo,
    },
  });

  const totalActual = _sum.monto ?? 0; // ya incluye el movimiento recién creado
  const totalAntes = totalActual - montoNuevo;
  const limite = categoria.limiteMensual;

  const pctAntes = totalAntes / limite;
  const pctActual = totalActual / limite;
  const fmt = (n: number) => Math.round(n).toLocaleString("es-CL");
  const etiquetaPeriodo = cicloId ? "este ciclo" : "este mes";

  if (pctAntes < 1 && pctActual >= 1) {
    await notificar("PRESUPUESTO_SUPERADO", {
      title: `Te pasaste del presupuesto de ${categoria.nombre}`,
      body: `Llevas $${fmt(totalActual)} de $${fmt(limite)} en ${etiquetaPeriodo}.`,
    });
  } else if (pctAntes < UMBRAL_CERCA && pctActual >= UMBRAL_CERCA) {
    await notificar("PRESUPUESTO_CERCA", {
      title: `Estás cerca del límite en ${categoria.nombre}`,
      body: `Llevas $${fmt(totalActual)} de $${fmt(limite)} (${Math.round(pctActual * 100)}%) en ${etiquetaPeriodo}.`,
    });
  }
}
