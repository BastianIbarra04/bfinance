"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

// P2025 = "el registro que quería actualizar/borrar ya no existe". Puede pasar
// si el cliente tenía abierto un ciclo que se borró en otra pestaña, o si se
// corrió prisma/resetear-ciclos.sql mientras la página seguía abierta. En vez
// de tirar un error 500, lo tratamos como éxito: el estado final que el
// usuario quería (que ese ciclo no exista / quede con esos datos) ya se dio.
function esRegistroInexistente(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

export async function obtenerCiclos() {
  const ciclos = await prisma.ciclo.findMany({
    orderBy: { fechaInicio: "desc" },
    include: { _count: { select: { movimientos: true } } },
  });

  return ciclos.map(c => ({
    id: c.id,
    nombre: c.nombre,
    fechaInicio: c.fechaInicio,
    fechaFin: c.fechaFin,
    cantidadMovimientos: c._count.movimientos,
  }));
}

export async function renombrarCiclo(id: string, nombre: string) {
  const nombreLimpio = nombre.trim();
  if (!nombreLimpio) return;

  try {
    await prisma.ciclo.update({
      where: { id },
      data: { nombre: nombreLimpio },
    });
  } catch (error) {
    if (!esRegistroInexistente(error)) throw error;
  }

  revalidatePath("/ciclos");
  revalidatePath("/movimientos");
  revalidatePath("/");
}

/**
 * Edita nombre y fechas de un ciclo a mano. Pensado para corregir un ciclo
 * que quedó mal (ej. fechas incorrectas) sin tener que borrar y rehacer todo.
 * `fechaFin` vacío = ciclo abierto.
 */
export async function editarCiclo(fd: FormData) {
  const id = fd.get("id") as string;
  const nombre = (fd.get("nombre") as string).trim();
  const fechaInicioStr = fd.get("fechaInicio") as string;
  const fechaFinStr = fd.get("fechaFin") as string;

  if (!id || !nombre || !fechaInicioStr) return;

  try {
    await prisma.ciclo.update({
      where: { id },
      data: {
        nombre,
        fechaInicio: new Date(fechaInicioStr + "T00:00:00"),
        fechaFin: fechaFinStr ? new Date(fechaFinStr + "T23:59:59") : null,
      },
    });
  } catch (error) {
    if (!esRegistroInexistente(error)) throw error;
  }

  revalidatePath("/ciclos");
  revalidatePath("/movimientos");
  revalidatePath("/");
}

/**
 * Borra un ciclo. Los movimientos que lo tenían asignado quedan con
 * cicloId = null (onDelete: SetNull en el schema) — no se pierde ningún
 * movimiento, solo queda sin ciclo hasta que corras "Recalcular".
 */
export async function eliminarCiclo(id: string) {
  try {
    await prisma.ciclo.delete({ where: { id } });
  } catch (error) {
    if (!esRegistroInexistente(error)) throw error;
  }

  revalidatePath("/ciclos");
  revalidatePath("/movimientos");
  revalidatePath("/");
}

/**
 * Recalcula el ciclo de TODOS los movimientos (no solo los que están sin
 * ciclo) según sus fechas y los límites actuales de cada Ciclo, usando la
 * misma lógica que se usa al crear/editar un movimiento. No crea ciclos
 * nuevos — solo reasigna. Útil tanto para el backfill inicial como para
 * corregir asignaciones que quedaron mal si se editaron fechas de ciclos.
 *
 * Antes esto hacía un `await` por movimiento (N idas y vueltas a la base,
 * una por una) — con más de unos pocos movimientos se sentía lento de
 * verdad. Ahora carga los ciclos una sola vez, calcula todo en memoria y
 * agrupa los ids por el cicloId que les corresponde, para hacer un solo
 * `updateMany` por grupo (tantas queries como ciclos distintos, no como
 * movimientos).
 */
export async function recalcularCiclos() {
  const [movimientos, ciclos] = await Promise.all([
    prisma.movimiento.findMany({ select: { id: true, fecha: true, cicloId: true } }),
    prisma.ciclo.findMany({ orderBy: { fechaInicio: "desc" } }),
  ]);

  const grupos = new Map<string, string[]>(); // key: cicloId ó "null"
  for (const m of movimientos) {
    const cicloCorrespondiente = ciclos.find(
      (c) => c.fechaInicio <= m.fecha && (c.fechaFin === null || c.fechaFin >= m.fecha)
    );
    const key = cicloCorrespondiente?.id ?? "null";
    if ((cicloCorrespondiente?.id ?? null) === m.cicloId) continue; // ya está bien asignado

    if (!grupos.has(key)) grupos.set(key, []);
    grupos.get(key)!.push(m.id);
  }

  const actualizados = Array.from(grupos.values()).reduce((n, ids) => n + ids.length, 0);

  if (grupos.size > 0) {
    await prisma.$transaction(
      Array.from(grupos.entries()).map(([key, ids]) =>
        prisma.movimiento.updateMany({
          where: { id: { in: ids } },
          data: { cicloId: key === "null" ? null : key },
        })
      )
    );
  }

  revalidatePath("/ciclos");
  revalidatePath("/movimientos");
  revalidatePath("/");

  return { revisados: movimientos.length, asignados: actualizados };
}
