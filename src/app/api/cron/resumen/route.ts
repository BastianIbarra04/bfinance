// Endpoint pensado para un cron (Vercel Cron u otro) que corra una vez al día.
// Internamente decide si toca mandar el resumen semanal (domingos) y/o el
// mensual (día 1 de cada mes), así un solo disparo diario alcanza para
// ambos — útil porque el plan Hobby de Vercel solo permite crons 1x/día.
import { NextRequest, NextResponse } from "next/server";
import { enviarPushATodos } from "@/lib/push";
import { generarResumenSemanal, generarResumenMensual } from "@/lib/resumenes";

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
      await enviarPushATodos(resumen);
      enviados.push("semanal");
    }
  }

  if (ahora.getDate() === 1) {
    const resumen = await generarResumenMensual(ahora);
    if (resumen) {
      await enviarPushATodos(resumen);
      enviados.push("mensual");
    }
  }

  return NextResponse.json({ ok: true, enviados });
}
