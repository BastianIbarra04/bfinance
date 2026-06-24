"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function agregarDeuda(fd: FormData) {
  await prisma.deuda.create({
    data: {
      nombre: fd.get("nombre") as string,
      tipo: fd.get("tipo") as "PERSONA" | "CUOTAS" | "TARJETA",
      montoTotal: parseFloat(fd.get("montoTotal") as string),
      cuotasMonto: parseFloat(fd.get("cuotasMonto") as string),
      cuotasTotal: parseInt(fd.get("cuotasTotal") as string),
      cuotasPagadas: parseInt(fd.get("cuotasPagadas") as string) || 0,
      diaPago: fd.get("diaPago") ? parseInt(fd.get("diaPago") as string) : null,
      fechaInicio: new Date((fd.get("fechaInicio") as string) + "T12:00:00"),
      nota: fd.get("nota") as string || null,
    },
  });
  revalidatePath("/cuotas");
}

export async function pagarCuota(id: string, cuotasPagadas: number) {
  const nuevasCuotas = cuotasPagadas + 1;
  const deuda = await prisma.deuda.findUnique({ where: { id } });
  if (!deuda) return;

  await prisma.deuda.update({
    where: { id },
    data: {
      cuotasPagadas: nuevasCuotas,
      archivada: nuevasCuotas >= deuda.cuotasTotal,
    },
  });
  revalidatePath("/cuotas");
}

export async function eliminarDeuda(id: string) {
  await prisma.deuda.delete({ where: { id } });
  revalidatePath("/cuotas");
}