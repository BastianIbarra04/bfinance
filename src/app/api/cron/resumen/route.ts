// Endpoint pensado para un cron (Vercel Cron u otro) que corra una vez al día.
// Internamente decide si toca mandar el resumen semanal (domingos) y/o el de
// un ciclo que se acaba de cerrar — así un solo disparo diario alcanza para
// ambos, útil porque el plan Hobby de Vercel solo permite crons 1x/día. El
// resumen de ciclo ya no depende del día 1 del mes: se dispara el día
// siguiente a que un ciclo cierre, sea cual sea esa fecha.
import { NextRequest, NextResponse } from "next/server";
import { notificar } from "@/lib/notificaciones";
import { generarResumenSemanal, generarResumenCiclo } from "@/lib/resumenes";
import { obtenerCicloRecienCerrado } from "@/lib/ciclos";

const API_KEY = process.env.API_KEY;
const CRON_SECRET = process.env.CRON_SECRET;

function autorizado(req: NextRequest): boolean {
  // Vercel Cron agrega automáticamente este header si defines CRON_SECRET
  // en las variables de entorno del proyecto.
  const authHeader = req.headers.get("authorization");
  if (CRON_SECRET && authHeader === `Bearer ${CRON_SECRET}`) return true;

  // Fallback para disparar el endpoint a mano o desde otro cron externo.
  const apiKey = req.headers.get("x-api-key") ?? req.nextUrl.searchParams.get("api_key");
  if (API_KEY && apiKey === API_KEY) return true;

  return false;
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const ahora = new Date();
  const enviados: string[] = [];

  if (ahora.getDay() === 0) {
    const resumen = await generarResumenSemanal(ahora);
    if (resumen) {
      await notificar("RESUMEN_SEMANAL", resumen);
      enviados.push("semanal");
    }
  }

  const cicloCerrado = await obtenerCicloRecienCerrado(ahora);
  if (cicloCerrado) {
    const resumen = await generarResumenCiclo(cicloCerrado);
    if (resumen) {
      await notificar("RESUMEN_CICLO", resumen);
      enviados.push("ciclo");
    }
  }

  return NextResponse.json({ ok: true, enviados });
}
