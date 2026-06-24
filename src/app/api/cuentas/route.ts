import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const API_KEY = process.env.SHORTCUT_API_KEY;

export async function GET(req: NextRequest) {
  console.log("Headers recibidos:", Object.fromEntries(req.headers.entries()));
  console.log("API_KEY esperada:", process.env.SHORTCUT_API_KEY);
  console.log("API_KEY recibida:", req.headers.get("x-api-key"));
  const auth = req.headers.get("x-api-key") ?? req.nextUrl.searchParams.get("api_key");
  if (!auth || auth !== API_KEY) {
    return NextResponse.json({ error: "No autorizado llegas aqui" }, { status: 401 });
  }

  const cuentas = await prisma.cuenta.findMany({
    select: { id: true, nombre: true, tipo: true },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(cuentas);
}