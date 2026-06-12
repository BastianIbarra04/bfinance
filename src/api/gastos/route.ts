import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.API_KEY;

export async function POST(req: NextRequest) {
  // Seguridad básica
  const auth = req.headers.get("x-api-key");
  if (auth !== API_KEY) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const { descripcion, monto, tipo } = body;

  if (!descripcion || !monto || !tipo) {
    return NextResponse.json({ error: "Faltan campos" }, { status: 400 });
  }

  const cuenta = await prisma.cuenta.findFirst();
  if (!cuenta) {
    return NextResponse.json({ error: "No hay cuentas" }, { status: 404 });
  }

  const CategoriasList = await prisma.categoria.findFirst();
  if (!CategoriasList) {
    return NextResponse.json({ error: "No hay categorías" }, { status: 404 });
  }

  const movimiento = await prisma.movimiento.create({
    data: {
      descripcion,
      monto: parseFloat(monto),
      tipo: tipo.toUpperCase(),
      cuentaId: cuenta.id,
      categoriaId: CategoriasList.id
    },
  });

  return NextResponse.json({ ok: true, movimiento });
}