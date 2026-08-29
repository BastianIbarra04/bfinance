// lib/ciclos.ts
import { prisma } from "@/lib/prisma";

/**
 * Busca a qué ciclo pertenece una fecha: el que la cubre (fechaInicio <= fecha
 * <= fechaFin) o, si no tiene fechaFin todavía, el ciclo abierto que ya empezó.
 * Si ninguno la cubre (ej. fecha anterior al primer ciclo, o aún no existe
 * ningún ciclo), devuelve null — nunca se crea un ciclo automáticamente fuera
 * del flujo explícito de "marcar inicio de nuevo ciclo".
 */
export async function determinarCiclo(fecha: Date): Promise<string | null> {
  const ciclo = await prisma.ciclo.findFirst({
    where: {
      fechaInicio: { lte: fecha },
      OR: [{ fechaFin: null }, { fechaFin: { gte: fecha } }],
    },
    orderBy: { fechaInicio: "desc" },
  });
  return ciclo?.id ?? null;
}

function nombreAutogenerado(fecha: Date): string {
  const nombre = fecha.toLocaleDateString("es-CL", { month: "long", year: "numeric" });
  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
}

/**
 * Devuelve el ciclo que cubre hoy y el ciclo inmediatamente anterior, para
 * las vistas que comparan "este período" vs "el período anterior" (dashboard,
 * resúmenes). Si `actual` es null significa que todavía no se ha marcado
 * ningún ciclo — quien llame a esto debe usar mes calendario como respaldo
 * en ese caso.
 *
 * Antes esto buscaba literalmente "el ciclo con fechaFin null" (el abierto),
 * lo que se rompía si alguien le ponía una fechaFin a mano al ciclo vigente
 * (ej. editándolo en /ciclos para dejar programado cuándo termina) — el
 * dashboard caía a mes calendario aunque el ciclo actual siguiera vigente.
 * Ahora usa la misma lógica que determinarCiclo: el ciclo cuyo rango de
 * fechas efectivamente cubre hoy, tenga o no fechaFin todavía.
 */
export async function obtenerCiclosRecientes() {
  const ahora = new Date();

  const actual = await prisma.ciclo.findFirst({
    where: {
      fechaInicio: { lte: ahora },
      OR: [{ fechaFin: null }, { fechaFin: { gte: ahora } }],
    },
    orderBy: { fechaInicio: "desc" },
  });

  const anterior = actual
    ? await prisma.ciclo.findFirst({
        where: { fechaInicio: { lt: actual.fechaInicio } },
        orderBy: { fechaInicio: "desc" },
      })
    : await prisma.ciclo.findFirst({
        where: { fechaFin: { not: null } },
        orderBy: { fechaInicio: "desc" },
      });

  return { actual, anterior };
}

/**
 * Busca un ciclo cuyo fechaFin haya caído "ayer" respecto a `fecha` — es decir,
 * un ciclo que se acaba de cerrar. Pensado para el cron diario del resumen: en
 * vez de asumir que los períodos terminan el día 1 de cada mes, detecta
 * cuando realmente terminó un ciclo (que puede ser cualquier día).
 */
export async function obtenerCicloRecienCerrado(fecha: Date) {
  const dia = new Date(fecha);
  dia.setDate(dia.getDate() - 1);
  const inicioDia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, 0, 0);
  const finDia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 23, 59, 59, 999);
  return prisma.ciclo.findFirst({ where: { fechaFin: { gte: inicioDia, lte: finDia } } });
}

function finDelDiaAnterior(fecha: Date): Date {
  const d = new Date(fecha);
  d.setDate(d.getDate() - 1);
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Cierra el ciclo que estaba vigente justo antes de `fecha` y abre uno nuevo
 * que empieza ahí. Devuelve el id del ciclo nuevo, para asignárselo al
 * movimiento que disparó la marca (ej. el sueldo).
 *
 * Es independiente del orden en que se marquen los ciclos: sirve tanto para
 * el flujo normal (marcar el sueldo de este mes, que es lo más reciente) como
 * para insertar retroactivamente un ciclo histórico en medio de ciclos que ya
 * existen (ej. marcar el sueldo de hace 2 meses después de ya haber marcado
 * el de este mes). En ambos casos busca el ciclo inmediatamente anterior y el
 * inmediatamente siguiente a `fecha` por fechaInicio, no "el ciclo abierto" a
 * secas — así nunca dos ciclos quedan abiertos (fechaFin null) a la vez.
 */
export async function marcarInicioCiclo(fecha: Date): Promise<string> {
  const [cicloAnterior, cicloSiguiente] = await Promise.all([
    prisma.ciclo.findFirst({
      where: { fechaInicio: { lt: fecha } },
      orderBy: { fechaInicio: "desc" },
    }),
    prisma.ciclo.findFirst({
      where: { fechaInicio: { gt: fecha } },
      orderBy: { fechaInicio: "asc" },
    }),
  ]);

  if (cicloAnterior) {
    await prisma.ciclo.update({
      where: { id: cicloAnterior.id },
      data: { fechaFin: finDelDiaAnterior(fecha) },
    });
  }

  const nuevoCiclo = await prisma.ciclo.create({
    data: {
      nombre: nombreAutogenerado(fecha),
      fechaInicio: fecha,
      // Si ya existe un ciclo que arranca después de esta fecha, el nuevo no
      // queda abierto: termina justo antes de que empiece ese siguiente.
      fechaFin: cicloSiguiente ? finDelDiaAnterior(cicloSiguiente.fechaInicio) : null,
    },
  });

  return nuevoCiclo.id;
}
