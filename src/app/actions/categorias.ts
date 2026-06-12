"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function agregarCategoria(fd: FormData) {
  const nombre = fd.get("nombre") as string;
  const limiteMensual = parseFloat(fd.get("limiteMensual") as string || "0");
  const tipo = fd.get("tipo") as "INGRESO" | "GASTO";

  await prisma.categoria.create({
    data: {
      nombre,
    limiteMensual,
    tipo,
    },
  });

  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function editarCategoria(fd: FormData) {
  const id = fd.get("id") as string;
  const nombre = fd.get("nombre") as string;
  const limiteMensual = parseFloat(fd.get("limiteMensual") as string);
  const tipo = fd.get("tipo") as "INGRESO" | "GASTO";

  console.log("editarCategoria →", { id, nombre, limiteMensual, tipo });
  
  await prisma.categoria.update({
    where: { id },
    data: { nombre, limiteMensual, tipo },
  });

  console.log("Categoría actualizada:", id, nombre, limiteMensual);

  revalidatePath("/movimientos");
  revalidatePath("/");
}

export async function eliminarCategoria(id: string) {
  await prisma.categoria.delete({
    where: { id },
  });

  revalidatePath("/movimientos");
  revalidatePath("/");
}