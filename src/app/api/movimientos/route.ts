import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const API_KEY = process.env.SHORTCUT_API_KEY;

export async function POST(req: NextRequest) {
  // Autenticación
  const auth = req.headers.get("x-api-key");
  if (auth !== API_KEY) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const { descripcion, monto, tipo, cuentaId, categoriaId, fecha } = body;

  if (!descripcion || !monto || !tipo || !cuentaId) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const movimiento = await prisma.movimiento.create({
    data: {
      descripcion,
      monto: parseFloat(monto),
      tipo,
      cuentaId,
      categoriaId: categoriaId || null,
      estado: "PAGADO",
      fecha: fecha ? new Date(fecha + "T12:00:00") : new Date(),
    },
  });

  return NextResponse.json({ ok: true, id: movimiento.id });
}