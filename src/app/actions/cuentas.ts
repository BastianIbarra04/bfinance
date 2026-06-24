"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function agregarCuenta(fd: FormData) {
  const nombre = fd.get("nombre") as string;
  const saldo = parseFloat(fd.get("saldoInicial") as string) || 0;
  const tipo = fd.get("tipo") as "DEBITO" | "CREDITO" | "PREPAGO" | "EFECTIVO";

  await prisma.cuenta.create({
    data: { nombre, saldoInicial: saldo,  tipo },
  });

  revalidatePath("/cuentas");
}


export async function editarCuenta(fd: FormData) {
  const id = fd.get("id") as string;
  const nombre = fd.get("nombre") as string;
  const saldo = parseFloat(fd.get("saldo") as string) || 0;

  console.log("editarCuenta →", { id, nombre, saldo });
  
  await prisma.cuenta.update({
    where: { id },
    data: { nombre, saldoInicial: saldo },
  });

  revalidatePath("/cuentas");
}


export async function eliminarCuenta(id: string) {
  await prisma.cuenta.delete({
    where: { id },
  });

  revalidatePath("/cuentas");
}