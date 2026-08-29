"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { TipoMovimiento } from "@prisma/client";
import { verificarPresupuestoYNotificar } from "@/lib/alertas-presupuesto";
import { determinarCiclo, marcarInicioCiclo } from "@/lib/ciclos";

async function agregarKeywordSiFalta(categoriaId: string, descripcion: string) {
  const keyword = descripcion.trim().toLowerCase();
  if (!keyword) return;

  const categoria = await prisma.categoria.findUnique({
    where: { id: categoriaId },
    select: { palabrasClave: true },
  });
  if (!categoria) return;

  const yaExiste = categoria.palabrasClave.some(
    (kw) => keyword.includes(kw.toLowerCase()) || kw.toLowerCase().includes(keyword)
  );
  if (yaExiste) return;

  await prisma.categoria.update({
    where: { id: categoriaId },
    data: { palabrasClave: { push: keyword } },
  });
}

export async function agregarMovimiento(fd: FormData) {
  const descripcion = fd.get("descripcion") as string;
  const monto = parseFloat(fd.get("monto") as string);

  const tipoRaw = fd.get("tipo") as string;
  if (tipoRaw !== "INGRESO" && tipoRaw !== "GASTO") {
    throw new Error("Tipo de movimiento inválido");
  }
  const tipo: TipoMovimiento = tipoRaw;

  const categoriaIdRaw = fd.get("categoriaId") as string | null;
  const categoriaId = categoriaIdRaw && categoriaIdRaw.trim() !== "" ? categoriaIdRaw : null;

  const fechaStr = fd.get("fecha") as string;
  const fecha = fechaStr ? new Date(fechaStr + "T12:00:00") : new Date();

  const cuenta = await prisma.cuenta.findFirst();
  if (!cuenta) throw new Error("No hay cuentas creadas");

  const marcarNuevoCiclo = fd.get("inicioCiclo") === "on";
  const cicloId = marcarNuevoCiclo
    ? await marcarInicioCiclo(fecha)
    : await determinarCiclo(fecha);

  await prisma.movimiento.create({
    data: { descripcion, monto, tipo, categoriaId, estado: "PAGADO", cuentaId: cuenta.id, fecha, cicloId },
  });

  // Movimiento creado manualmente ya con categoría: igual sirve reforzar el aprendizaje
  if (categoriaId) {
    await agregarKeywordSiFalta(categoriaId, descripcion);
  }

  if (tipo === "GASTO") {
    await verificarPresupuestoYNotificar(categoriaId, monto, fecha, cicloId);
  }

  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function obtenerCategorias() {
    const cat = await prisma.categoria.findMany();
    const categorias = cat.map(c => ({
      id: c.id,
      nombre: c.nombre,
      tipo: c.tipo,
      icono: c.icono,
      color: c.color,
    }));
    return categorias;
}

export async function eliminarMovimiento(id: string) {
  await prisma.movimiento.delete({ where: { id } });
  console.log("Movimiento eliminado:", id);
  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function editarMovimiento(id: string, fd: FormData) {
  const anterior = await prisma.movimiento.findUnique({
    where: { id },
    select: { categoriaId: true, monto: true },
  });

  const descripcion = fd.get("descripcion") as string;
  const monto = parseFloat(fd.get("monto") as string);

  const tipoRaw = fd.get("tipo") as string;
  if (tipoRaw !== "INGRESO" && tipoRaw !== "GASTO") {
    throw new Error("Tipo de movimiento inválido");
  }
  const tipo: TipoMovimiento = tipoRaw;

  const categoriaIdRaw = fd.get("categoriaId") as string | null;
  const categoriaId = categoriaIdRaw && categoriaIdRaw.trim() !== "" ? categoriaIdRaw : null;

  const fechaStr = fd.get("fecha") as string;
  const fecha = fechaStr ? new Date(fechaStr + "T12:00:00") : new Date();

  const marcarNuevoCiclo = fd.get("inicioCiclo") === "on";
  const cicloId = marcarNuevoCiclo
    ? await marcarInicioCiclo(fecha)
    : await determinarCiclo(fecha);

  await prisma.movimiento.update({
    where: { id },
    data: { descripcion, monto, tipo, categoriaId, fecha, cicloId },
  });

  // Solo aprende si pasó de "sin categoría" a "categorizado" — evita ruido en ediciones normales
  if (categoriaId && !anterior?.categoriaId) {
    await agregarKeywordSiFalta(categoriaId, descripcion);
  }

  if (tipo === "GASTO" && categoriaId) {
    // Si cambió de categoría, todo el monto cuenta como "nuevo" para la categoría actual.
    // Si es la misma categoría, solo el incremento respecto al monto anterior.
    const cambioCategoria = categoriaId !== anterior?.categoriaId;
    const delta = cambioCategoria ? monto : monto - (anterior?.monto ?? 0);
    if (delta > 0) {
      await verificarPresupuestoYNotificar(categoriaId, delta, fecha, cicloId);
    }
  }

  revalidatePath("/movimientos");
  revalidatePath("/");
}