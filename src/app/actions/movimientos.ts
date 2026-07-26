"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { TipoMovimiento } from "@prisma/client";

export async function agregarMovimiento(fd: FormData) {
  const descripcion = fd.get("descripcion") as string;
  const monto = parseFloat(fd.get("monto") as string);
  const tipo = fd.get("tipo") as TipoMovimiento;
  const categoriaId = fd.get("categoriaId") as string | null;
  const fechaStr = fd.get("fecha") as string;
  const fecha = fechaStr ? new Date(fechaStr + "T12:00:00") : new Date(); // ← T12:00:00 evita el problema de timezone

  const cuenta = await prisma.cuenta.findFirst();
  if (!cuenta) throw new Error("No hay cuentas creadas");

  await prisma.movimiento.create({
    data: {
      descripcion,
      monto,
      tipo,
      categoriaId,
      estado: "PAGADO",
      cuentaId: cuenta.id,
      fecha,
    },
  });

  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function obtenerCategorias() {
    const cat = await prisma.categoria.findMany();
    const categorias = cat.map(c => ({ id: c.id, nombre: c.nombre }));
    return categorias;
}

export async function eliminarMovimiento(id: string) {
  await prisma.movimiento.delete({ where: { id } });
  console.log("Movimiento eliminado:", id);
  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function editarMovimiento(id: string, fd: FormData) {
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

  await prisma.movimiento.update({
    where: { id },
    data: { descripcion, monto, tipo, categoriaId, fecha },
  });

  revalidatePath("/movimientos");
  revalidatePath("/");
}