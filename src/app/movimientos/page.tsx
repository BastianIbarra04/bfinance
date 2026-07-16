import { prisma } from "@/lib/prisma";
import MovimientosList from "@/components/movimientos/MovimientosList";
import { obtenerCategorias } from "../actions/movimientos";

export default async function Movimientos({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string; tipo?: string; q?: string }>;
}) {

  const params = await searchParams;
  const categorias = await obtenerCategorias();
  console.log(categorias);  
  const ahora = new Date();
  const mes = params.mes ? parseInt(params.mes) : ahora.getMonth();
  const anio = ahora.getFullYear();

  const movimientos = await prisma.movimiento.findMany({
    where: {
      fecha: {
        gte: new Date(anio, mes, 1),
        lte: new Date(anio, mes + 1, 0, 23, 59, 59),
      },
      ...(params.tipo && params.tipo !== "TODOS"
        ? { tipo: params.tipo as "INGRESO" | "GASTO" }
        : {}),
      ...(params.q
        ? { descripcion: { contains: params.q, mode: "insensitive" } }
        : {}),
    },
    orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
    include: { categoria: true, cuenta: true },
  });

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <MovimientosList movimientos={movimientos} mesActual={mes} categorias={categorias} />
    </div>
  );
}

