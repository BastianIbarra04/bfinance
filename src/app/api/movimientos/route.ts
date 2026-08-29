// app/api/movimientos/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TipoMovimiento } from "@prisma/client";
import { notificar } from "@/lib/notificaciones";
import { verificarPresupuestoYNotificar } from "@/lib/alertas-presupuesto";
import { determinarCiclo } from "@/lib/ciclos";

const API_KEY = process.env.API_KEY; // mismo env var que usas en /api/cuentas

function parseMonto(raw: string): number {
  // "$7.500" -> 7500  (formato CL: "." es separador de miles)
  const limpio = raw.replace(/[^0-9,]/g, "").replace(",", ".");
  return parseFloat(limpio);
}

function parseFechaShortcut(raw: string): Date {
  // "25-07-26, 22:42" -> dd-mm-yy, HH:mm
  const [fechaPart, horaPart] = raw.split(",").map(s => s.trim());
  const [dd, mm, yy] = fechaPart.split("-");
  const año = 2000 + parseInt(yy, 10);
  const [hh, min] = (horaPart ?? "12:00").split(":");
  return new Date(año, parseInt(mm, 10) - 1, parseInt(dd, 10), parseInt(hh, 10), parseInt(min, 10));
}

const PREFIJOS_BANCARIOS: RegExp[] = [
  /^COMPRA NACIONAL MD\s+/i,
  /^COMPRA INTERNACIONAL MD\s+/i,
  /^COMPRA\s+/i,
  /^MERCADOPAGO\s*\*/i,
  /^PAYU\s*\*/i,
  /^TUU\*/i,
  /^KIOSKOS\s+/i,
  /^HIP\s+/i,
  /^\d{2,6}\s*-\s*/,
  /^\d{9,10}\s+/,
];

const SUFIJOS_SUCURSAL = /\s+(EST\s+C\s+\w+|L\d+|\d{1,3})$/i;

function toTitleCase(s: string): string {
  return s
    .split(" ")
    .map(w => (w.length <= 3 && w === w.toUpperCase() ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(" ")
    .trim();
}

function limpiarNombreComercio(raw: string): string {
  let n = raw.trim().replace(/\s+/g, " ");

  for (const regex of PREFIJOS_BANCARIOS) {
    n = n.replace(regex, "");
  }

  const transfMatch = n.match(/^TRANSF\.?\s*A?\s*(.+)$/i);
  if (transfMatch) {
    return `Transferencia a ${toTitleCase(transfMatch[1])}`;
  }

  n = n.replace(SUFIJOS_SUCURSAL, "");

  for (const s of ["SPA", "LTDA", "EIRL", "S.A.", "SA", "LIMITADA"]) {
    n = n.replace(new RegExp(`\\s+${s}\\.?$`, "i"), "");
  }

  return toTitleCase(n);
}

export async function POST(req: NextRequest) {
  const auth = req.headers.get("x-api-key") ?? req.nextUrl.searchParams.get("api_key");
  if (!auth || auth !== API_KEY) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const { merchant, amount, date, tipo, categoriaId } = body;

  if (!merchant || !amount) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const cuenta = await prisma.cuenta.findFirst();
  if (!cuenta) {
    return NextResponse.json({ error: "No hay cuentas creadas" }, { status: 400 });
  }

  const monto = typeof amount === "string" ? parseMonto(amount) : amount;
  const fecha = typeof date === "string" && date.includes("-") && date.length > 8
    ? parseFechaShortcut(date)
    : new Date();

  const tipoFinal: TipoMovimiento = tipo === "INGRESO" ? TipoMovimiento.INGRESO : TipoMovimiento.GASTO;
  const descripcionLimpia = limpiarNombreComercio(merchant);

  let categoriaFinal: string | null = categoriaId || null;
  let nombreCategoria: string | null = null;

  if (!categoriaFinal) {
    const categorias = await prisma.categoria.findMany({ where: { tipo: tipoFinal } });
    const merchantLower = merchant.toLowerCase();
    const match = categorias.find(c =>
      c.palabrasClave.some(kw => merchantLower.includes(kw.toLowerCase()))
    );
    categoriaFinal = match?.id ?? null;
    nombreCategoria = match?.nombre ?? null;
  } else {
    const categoria = await prisma.categoria.findUnique({ where: { id: categoriaFinal } });
    nombreCategoria = categoria?.nombre ?? null;
  }

  // No usamos marcarInicioCiclo acá: crear ciclos nuevos queda reservado al
  // toggle explícito en la app, no a la importación automática de movimientos.
  const cicloId = await determinarCiclo(fecha);

  const movimiento = await prisma.movimiento.create({
    data: {
      descripcion: descripcionLimpia,
      monto,
      tipo: tipoFinal,
      cuentaId: cuenta.id,
      categoriaId: categoriaFinal,
      estado: "PAGADO",
      fecha,
      cicloId,
    },
  });

  if (tipoFinal === "GASTO" && categoriaFinal) {
    await verificarPresupuestoYNotificar(categoriaFinal, monto, fecha, cicloId);
  }

  const montoFmt = monto.toLocaleString("es-CL");
  await notificar(
    "MOVIMIENTO",
    categoriaFinal
      ? {
          title: `${tipoFinal === "GASTO" ? "Gasto" : "Ingreso"} registrado — ${nombreCategoria}`,
          body: `${descripcionLimpia} — $${montoFmt}`,
        }
      : {
          title: "Movimiento sin categoría",
          body: `${descripcionLimpia} — $${montoFmt}`,
        }
  );

  return NextResponse.json({
    ok: true,
    id: movimiento.id,
    categorizado: !!categoriaFinal,
  });
}