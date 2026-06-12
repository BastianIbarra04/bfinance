"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function agregarMovimiento(fd: FormData) {
  const descripcion = fd.get("descripcion") as string;
  const monto = parseFloat(fd.get("monto") as string);
  const tipo = fd.get("tipo") as "INGRESO" | "GASTO";
    const categoriaId = fd.get("categoriaId") as string | null;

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