// lib/notificaciones.ts
import { prisma } from "@/lib/prisma";
import { enviarPushATodos } from "@/lib/push";

// Coincide con el enum TipoNotificacion en schema.prisma. Se define acá como
// unión de strings (no importado del cliente de Prisma) para no depender de
// que el cliente generado ya conozca el modelo Notificacion.
export type TipoNotificacion =
  | "PRESUPUESTO_CERCA"
  | "PRESUPUESTO_SUPERADO"
  | "RESUMEN_SEMANAL"
  | "RESUMEN_CICLO"
  | "MOVIMIENTO";

/**
 * Punto único para disparar una notificación: guarda un registro en
 * Notificacion (para tener historial revisable en /notificaciones, no solo
 * el push que desaparece en cuanto se cierra) y además manda el push como
 * antes. Todo lo que antes llamaba a enviarPushATodos directamente ahora
 * pasa por acá con un `tipo` para poder filtrar/mostrar el historial.
 */
export async function notificar(
  tipo: TipoNotificacion,
  payload: { title: string; body: string }
) {
  await prisma.notificacion.create({
    data: {
      tipo,
      titulo: payload.title,
      cuerpo: payload.body,
    },
  });

  await enviarPushATodos(payload);
}
