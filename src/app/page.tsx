import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Saludo from "@/components/Saludo";
import GraficoGastos from "@/components/GraficoGastos";
import { getIconoCategoria } from "@/lib/categoria-icons";
import { obtenerCiclosRecientes } from "@/lib/ciclos";
import { contarNoLeidas } from "@/app/actions/notificaciones";
import { Bell } from "lucide-react";

export default async function Home() {
  const ahora = new Date();

  // Todo el panel se agrupa por ciclo financiero (ver /ciclos), no por mes
  // calendario. Si todavía no existe ningún ciclo abierto (antes de marcar el
  // primero), cae de vuelta a mes calendario para que el dashboard no quede
  // vacío mientras el usuario migra su historial.
  const { actual: cicloActual, anterior: cicloAnterior } = await obtenerCiclosRecientes();
  const usaCiclos = !!cicloActual;

  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  const finMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59);
  const inicioMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth() - 1, 1);
  const finMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth(), 0, 23, 59, 59);

  const rangoActual = usaCiclos
    ? { gte: cicloActual!.fechaInicio, lte: ahora }
    : { gte: inicioMes, lte: finMes };

  const rangoAnterior = usaCiclos
    ? (cicloAnterior ? { gte: cicloAnterior.fechaInicio, lte: cicloAnterior.fechaFin! } : null)
    : { gte: inicioMesAnterior, lte: finMesAnterior };

  const [cuentas, categorias, movimientosPeriodo, movimientosPeriodoAnterior, ultimosMovimientos, todosMovimientos, pendientesCount, notificacionesNoLeidas] = await Promise.all([
    prisma.cuenta.findMany(),
    prisma.categoria.findMany({ where: { limiteMensual: { not: null }, tipo: "GASTO" } }),
    prisma.movimiento.findMany({
      where: { fecha: rangoActual },
      include: { categoria: true },
    }),
    rangoAnterior
      ? prisma.movimiento.findMany({ where: { fecha: rangoAnterior } })
      : Promise.resolve([]),
    prisma.movimiento.findMany({
      orderBy: { fecha: "desc" },
      take: 3,
      include: { categoria: true },
    }),
    prisma.movimiento.findMany(),
    prisma.movimiento.count({ where: { categoriaId: null } }),
    contarNoLeidas(),
  ]);

  const saldoTotal = cuentas.reduce((acc, c) => {
    const movsCuenta = todosMovimientos.filter(m => m.cuentaId === c.id);
    const ingresos = movsCuenta.filter(m => m.tipo === "INGRESO").reduce((a, m) => a + m.monto, 0);
    const gastos = movsCuenta.filter(m => m.tipo === "GASTO").reduce((a, m) => a + m.monto, 0);
    return acc + c.saldoInicial + ingresos - gastos;
  }, 0);
  const ingresosPeriodo = movimientosPeriodo.filter(m => m.tipo === "INGRESO").reduce((acc, m) => acc + m.monto, 0);
  const gastosPeriodo = movimientosPeriodo.filter(m => m.tipo === "GASTO").reduce((acc, m) => acc + m.monto, 0);
  const gastosPeriodoAnterior = movimientosPeriodoAnterior.filter(m => m.tipo === "GASTO").reduce((acc, m) => acc + m.monto, 0);
  const ingresosPeriodoAnterior = movimientosPeriodoAnterior.filter(m => m.tipo === "INGRESO").reduce((acc, m) => acc + m.monto, 0);

  const diffGastos = gastosPeriodoAnterior > 0
    ? Math.round(((gastosPeriodo - gastosPeriodoAnterior) / gastosPeriodoAnterior) * 100)
    : 0;
  const diffIngresos = ingresosPeriodoAnterior > 0
    ? Math.round(((ingresosPeriodo - ingresosPeriodoAnterior) / ingresosPeriodoAnterior) * 100)
    : 0;

  // Presupuesto por categoría: gasto real del período (ciclo o mes) vs limiteMensual
  const gastosPorCategoriaId = movimientosPeriodo
    .filter(m => m.tipo === "GASTO")
    .reduce((acc, m) => {
      if (!m.categoriaId) return acc;
      acc[m.categoriaId] = (acc[m.categoriaId] ?? 0) + m.monto;
      return acc;
    }, {} as Record<string, number>);

  const presupuestos = categorias
    .map(c => ({
      id: c.id,
      nombre: c.nombre,
      limite: c.limiteMensual!,
      gastado: gastosPorCategoriaId[c.id] ?? 0,
      icono: c.icono,
      color: c.color,
    }))
    .filter(p => p.gastado > 0)
    .sort((a, b) => b.gastado - a.gastado);

  // Agrupar gastos por categoría para el gráfico
  const gastosPorCategoria = movimientosPeriodo
    .filter(m => m.tipo === "GASTO")
    .reduce((acc, m) => {
      const nombre = m.categoria?.nombre ?? "Sin categoría";
      acc[nombre] = (acc[nombre] ?? 0) + m.monto;
      return acc;
    }, {} as Record<string, number>);

  const dataGrafico = Object.entries(gastosPorCategoria)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const fmt = (n: number) => n.toLocaleString("es-CL");
  const fmtCorto = (d: Date) => new Date(d).toLocaleDateString("es-CL", { day: "numeric", month: "short" });
  const periodoNombre = usaCiclos
    ? cicloActual!.nombre
    : ahora.toLocaleDateString("es-CL", { month: "long" });
  const periodoAnteriorNombre = usaCiclos
    ? (cicloAnterior?.nombre ?? "")
    : new Date(ahora.getFullYear(), ahora.getMonth() - 1).toLocaleDateString("es-CL", { month: "long" });

  // El nombre del período ("Agosto 2026") se ve igual sea ciclo o mes
  // calendario de respaldo, así que no basta para confirmar cuál se está
  // usando. Este texto muestra el rango de fechas real para que quede claro.
  const rangoTexto = usaCiclos
    ? `Ciclo desde ${fmtCorto(rangoActual.gte)}`
    : `Mes calendario · ${fmtCorto(rangoActual.gte)} – ${fmtCorto(rangoActual.lte)}`;

  return (
    <div className="flex flex-col gap-4 p-4 max-w-sm mx-auto">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Saludo />
          <p className="text-[11px] text-gray-400 mt-0.5">{rangoTexto}</p>
        </div>
        <Link
          href="/notificaciones"
          className="relative w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm shrink-0"
        >
          <Bell className="w-4 h-4 text-gray-600" />
          {notificacionesNoLeidas > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-medium flex items-center justify-center">
              {notificacionesNoLeidas > 9 ? "9+" : notificacionesNoLeidas}
            </span>
          )}
        </Link>
      </div>

      {/* Alerta de pendientes por categorizar */}
      {pendientesCount > 0 && (
        <Link
          href="/movimientos?categoria=null"
          className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3"
        >
          <p className="text-sm text-amber-800">
            {pendientesCount === 1
              ? "1 movimiento sin categoría"
              : `${pendientesCount} movimientos sin categoría`}
          </p>
          <span className="text-xs text-amber-600 font-medium">Revisar →</span>
        </Link>
      )}

      {/* Saldo total */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4">
        <p className="text-xs text-gray-500 mb-1">Saldo total</p>
        <p className="text-3xl font-medium">${fmt(saldoTotal)}</p>
      </div>

      {/* Ingresos / Gastos con comparación */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 border border-green-100 rounded-xl p-4">
          <p className="text-xs text-green-600 mb-1">↓ Ingresos</p>
          <p className="text-xl font-medium text-green-900">${fmt(ingresosPeriodo)}</p>
          {diffIngresos !== 0 && periodoAnteriorNombre && (
            <p className={`text-[11px] mt-1 ${diffIngresos > 0 ? "text-green-600" : "text-red-500"}`}>
              {diffIngresos > 0 ? "↑" : "↓"} {Math.abs(diffIngresos)}% vs {periodoAnteriorNombre}
            </p>
          )}
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-4">
          <p className="text-xs text-red-500 mb-1">↑ Gastos</p>
          <p className="text-xl font-medium text-red-900">${fmt(gastosPeriodo)}</p>
          {diffGastos !== 0 && periodoAnteriorNombre && (
            <p className={`text-[11px] mt-1 ${diffGastos > 0 ? "text-red-500" : "text-green-600"}`}>
              {diffGastos > 0 ? "↑" : "↓"} {Math.abs(diffGastos)}% vs {periodoAnteriorNombre}
            </p>
          )}
        </div>
      </div>

      {/* Presupuestos por categoría */}
      {presupuestos.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Categorías</p>
          <div className="flex flex-col gap-4">
            {presupuestos.map((p) => {
              const { Icon, color } = getIconoCategoria({ nombre: p.nombre, icono: p.icono, color: p.color });
              const pct = p.limite > 0 ? Math.min((p.gastado / p.limite) * 100, 100) : 0;
              const sobrepasado = p.gastado > p.limite;
              const barColor = sobrepasado ? "#ef4444" : color;
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${color}1A` }}
                  >
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-gray-500 truncate mb-1">{p.nombre}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-700 shrink-0">${fmt(p.gastado)}</span>
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: barColor }}
                        />
                      </div>
                      <span className="text-xs text-gray-400 shrink-0">${fmt(p.limite)}</span>
                    </div>
                  </div>
                  <Bell className="w-4 h-4 text-gray-300 shrink-0" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gráfico */}
      {dataGrafico.length > 0 && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Gastos por categoría — {periodoNombre}</p>
          <GraficoGastos data={dataGrafico} />
        </div>
      )}

      {/* Últimos movimientos */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm text-gray-500 font-medium">Últimos movimientos</p>
          <Link href="/movimientos" className="text-xs text-blue-500">Ver todos →</Link>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl divide-y divide-gray-50">
          {ultimosMovimientos.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-6">Sin movimientos aún</p>
          )}
          {ultimosMovimientos.map((m) => (
            <div key={m.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1">
                <p className="text-sm font-medium">{m.descripcion}</p>
                <p className="text-xs text-gray-400">{m.categoria?.nombre ?? "Sin categoría"}</p>
              </div>
              <p className={`text-sm font-medium ${m.tipo === "GASTO" ? "text-red-500" : "text-green-600"}`}>
                {m.tipo === "GASTO" ? "-" : "+"}${fmt(m.monto)}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}