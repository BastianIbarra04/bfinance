import { prisma } from "@/lib/prisma";
import MovimientosList from "@/components/movimientos/MovimientosList";
import { obtenerCategorias } from "../actions/movimientos";
import { obtenerCiclos } from "../actions/ciclos";

export default async function Movimientos({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string; q?: string; ciclo?: string; categoria?: string }>;
}) {

  const params = await searchParams;
  const categorias = await obtenerCategorias();
  const ciclos = await obtenerCiclos();
  const ahora = new Date();

  // El ciclo "vigente" es el que cubre hoy por fecha, no solo el que no
  // tiene fechaFin — un ciclo puede tener una fechaFin explícita (puesta a
  // mano en /ciclos) y seguir siendo el vigente hasta que esa fecha llegue.
  const cicloVigente =
    ciclos.find(
      (c) => new Date(c.fechaInicio) <= ahora && (!c.fechaFin || new Date(c.fechaFin) >= ahora)
    ) ?? null;

  // La vista de Movimientos siempre se agrupa por ciclo. Sin parámetro ⇒
  // ciclo vigente por defecto; "" explícito ⇒ "todos los ciclos" (sin
  // acotar fecha); un id ⇒ ese ciclo puntual.
  const cicloId = params.ciclo === undefined ? cicloVigente?.id ?? null : params.ciclo || null;
  const todosLosCiclos = params.ciclo === "";

  // Si todavía no existe ningún ciclo (antes de marcar el primero), cae de
  // vuelta al mes calendario actual para no mostrar la lista vacía sin
  // explicación — no es un modo que el usuario pueda elegir, es solo el
  // respaldo mientras no haya ciclos.
  const sinCiclos = ciclos.length === 0;
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  const finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59);

  const movimientos = await prisma.movimiento.findMany({
    where: {
      ...(sinCiclos
        ? { fecha: { gte: inicioMes, lte: finMes } }
        : cicloId
          ? { cicloId }
          : todosLosCiclos
            ? {}
            : { cicloId: null }),
      ...(params.tipo && params.tipo !== "TODOS"
        ? { tipo: params.tipo as "INGRESO" | "GASTO" }
        : {}),
      ...(params.q
        ? { descripcion: { contains: params.q, mode: "insensitive" } }
        : {}),
      ...(params.categoria === "null"
        ? { categoriaId: null }
        : params.categoria
          ? { categoriaId: params.categoria }
          : {}),
    },
    orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
    include: { categoria: true, cuenta: true },
  });

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <MovimientosList
        movimientos={movimientos}
        categorias={categorias}
        ciclos={ciclos}
        cicloActual={cicloId ?? ""}
        sinCiclos={sinCiclos}
        categoriaActual={params.categoria ?? ""}
      />
    </div>
  );
}

