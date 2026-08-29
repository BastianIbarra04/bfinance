"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function obtenerNotificaciones() {
  return prisma.notificacion.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function contarNoLeidas() {
  return prisma.notificacion.count({ where: { leida: false } });
}

export async function marcarLeida(id: string) {
  try {
    await prisma.notificacion.update({ where: { id }, data: { leida: true } });
  } catch {
    // si ya no existe, no hay nada que marcar — no es un error real
  }
  revalidatePath("/notificaciones");
  revalidatePath("/");
}

export async function marcarTodasLeidas() {
  await prisma.notificacion.updateMany({ where: { leida: false }, data: { leida: true } });
  revalidatePath("/notificaciones");
  revalidatePath("/");
}
