"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { agregarMovimiento } from "@/app/actions/movimientos";
import {
  Search,
  Plus,
  Wallet,
  LoaderCircle,
  RefreshCw,
  Tag,
} from "lucide-react";

import MovimientoRow from "./MovimientoRow";

type Movimiento = {
  id: string;
  descripcion: string;
  monto: number;
  tipo: "INGRESO" | "GASTO";
  fecha: Date;
  createdAt: Date; // ← agregar
  categoria: { nombre: string } | null;
};

function esSueldo(nombreCategoria: string) {
  return nombreCategoria.toLowerCase().includes("sueldo");
}

function agruparPorFecha(movimientos: Movimiento[]) {
  const hoy = new Date().toDateString();
  const ayer = new Date(Date.now() - 86400000).toDateString();
  const grupos: Record<string, Movimiento[]> = {};

  for (const m of movimientos) {
    const d = new Date(m.fecha).toDateString();
    const label = d === hoy ? "Hoy" : d === ayer ? "Ayer" : new Date(m.fecha).toLocaleDateString("es-CL", { day: "numeric", month: "long" });
    if (!grupos[label]) grupos[label] = [];
    grupos[label].push(m);
  }
  return grupos;
}

export default function MovimientosList({ movimientos, categorias, ciclos, cicloActual, sinCiclos, categoriaActual }: {
  movimientos: Movimiento[];
  categorias: { id: string; nombre: string; tipo?: string | null }[];
  ciclos: { id: string; nombre: string; fechaFin: Date | null }[];
  cicloActual: string;
  sinCiclos: boolean;
  categoriaActual: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState<"INGRESO" | "GASTO">("GASTO");
  const [categoriaId, setCategoriaId] = useState("");
  const [inicioCiclo, setInicioCiclo] = useState(false);
  const categoriasFiltradas = categorias.filter(c => c.tipo === tipo);
  const [q, setQ] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<"INGRESO" | "GASTO" | "TODOS">("TODOS");
  const [filtroCategoria, setFiltroCategoria] = useState(categoriaActual);
  const [isPending, startTransition] = useTransition();

  const grupos = agruparPorFecha(movimientos);
  const gastosCategorias = categorias.filter(c => c.tipo === "GASTO");
  const ingresosCategorias = categorias.filter(c => c.tipo === "INGRESO");

  function construirUrl(overrides: { tipo?: string; q?: string; ciclo?: string; categoria?: string }) {
    const p = new URLSearchParams({
      tipo: overrides.tipo ?? filtroTipo,
      q: overrides.q ?? q,
      ciclo: overrides.ciclo ?? cicloActual,
      categoria: overrides.categoria ?? filtroCategoria,
    });
    return `/movimientos?${p.toString()}`;
  }

  function filtrarTipo(t: string) {
    setFiltroTipo(t as "INGRESO" | "GASTO" | "TODOS");
    startTransition(() => {
      router.push(construirUrl({ tipo: t }));
    });
  }

  function filtrarCiclo(cicloId: string) {
    startTransition(() => {
      router.push(construirUrl({ ciclo: cicloId }));
    });
  }

  function filtrarCategoria(categoriaId: string) {
    setFiltroCategoria(categoriaId);
    startTransition(() => {
      router.push(construirUrl({ categoria: categoriaId }));
    });
  }

  return (
    <>
        <div className="flex justify-between items-center">
        <div>
            <p className="text-lg font-semibold text-gray-900">
            Movimientos
            </p>
            <p className="text-xs text-gray-500">
            Controla tus ingresos y gastos
            </p>
        </div>

        <button
            onClick={() => setOpen(true)}
            className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-sm hover:scale-105 transition"
        >
            <Plus className="w-5 h-5" />
        </button>
        </div>

      {/* Buscador */}
        <div className="bg-white rounded-2xl border border-gray-100 px-4 py-3 flex items-center gap-3 shadow-sm">
        <Search className="w-4 h-4 text-gray-400" />

        <input
            type="text"
            placeholder="Buscar movimientos..."
            value={q}
            onChange={(e) => {
              const val = e.target.value;
              setQ(val);
              router.push(construirUrl({ q: val }));
            }}
            className="flex-1 text-sm outline-none bg-transparent"
        />
        </div>

      {/* Filtro tipo */}
        <div className="flex gap-2 overflow-x-auto pb-1">
        {[
            ["TODOS", "Todos"],
            ["INGRESO", "Ingresos"],
            ["GASTO", "Gastos"],
        ].map(([val, label]) => (
          <button
            key={val}
            onClick={() => filtrarTipo(val)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap border transition-all
              ${filtroTipo === val
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white border-gray-100 text-gray-500 shadow-sm"
              }`}
          >
            {label}
          </button>
        ))}
        </div>

      {/* Ciclo financiero — siempre agrupa por ciclo, sin toggle de mes */}
        {sinCiclos ? (
          <p className="text-xs text-gray-400 px-1">
            Mostrando el mes actual — todavía no tienes ciclos creados.
          </p>
        ) : (
          <div className="relative">
            <RefreshCw className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <select
                value={cicloActual}
                onChange={(e) => filtrarCiclo(e.target.value)}
                className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-4 py-3 text-sm shadow-sm appearance-none"
            >
                <option value="">Todos los ciclos</option>
                {ciclos.map((c) => (
                <option key={c.id} value={c.id}>
                    {c.nombre}
                </option>
                ))}
            </select>
          </div>
        )}

      {/* Filtro por categoría */}
        <div className="relative">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

          <select
              value={filtroCategoria}
              onChange={(e) => filtrarCategoria(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-2xl pl-10 pr-4 py-3 text-sm shadow-sm appearance-none"
          >
              <option value="">Todas las categorías</option>
              <option value="null">Sin categoría</option>
              {gastosCategorias.length > 0 && (
                <optgroup label="Gastos">
                  {gastosCategorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </optgroup>
              )}
              {ingresosCategorias.length > 0 && (
                <optgroup label="Ingresos">
                  {ingresosCategorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </optgroup>
              )}
          </select>
        </div>

      {/* Lista */}
      {isPending ? (
        <div className=" rounded-2xl py-12 text-center">
          <LoaderCircle className="w-10 h-10 mx-auto text-gray-300 mb-3 animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          {Object.keys(grupos).length === 0 && (
          <div className=" rounded-2xl py-12 text-center">
            <Wallet className="w-10 h-10 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">
              No hay movimientos registrados
            </p>
          </div>
        )}

        {Object.entries(grupos).map(([fecha, items]) => (
          <div key={fecha}>
            <p className="text-xs font-semibold text-gray-400 mb-2 px-1">
              {fecha}
            </p>

            <div className="space-y-2">
              {items.map((m) => (
                <MovimientoRow key={m.id} m={m} categorias={categorias} />
              ))}
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Modal agregar */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-4">
              <p className="font-medium">Nuevo movimiento</p>
              <button type="button" onClick={() => setOpen(false)}>✕</button>
            </div>
            <form action={async (fd) => {
              await agregarMovimiento(fd);
              setOpen(false);
              setCategoriaId("");
              setInicioCiclo(false);
            }}>
              <div className="flex gap-2 mb-4">
                {(["GASTO", "INGRESO"] as const).map((t) => (
                  <button key={t} type="button" onClick={() => {
                    setTipo(t);
                    setCategoriaId("");
                    setInicioCiclo(false);
                  }}
                    className={`flex-1 py-2 rounded-xl text-xs border transition-all
                      ${tipo === t ? "bg-gray-100 border-gray-400 font-medium" : "border-gray-200 text-gray-500"}`}>
                    {t === "GASTO" ? "Gasto" : "Ingreso"}
                  </button>
                ))}
              </div>
              <input type="hidden" name="tipo" value={tipo} />
              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Descripción</p>
                  <input name="descripcion" type="text" placeholder="Ej: Supermercado"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" required />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Fecha</p>
                  <input
                    name="fecha"
                    type="date"
                    defaultValue={new Date().toLocaleDateString("en-CA")} // formato YYYY-MM-DD en hora local
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Monto</p>
                  <input name="monto" type="number" placeholder="0"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" required />
                </div>
                <div>
                <p className="text-xs text-gray-500 mb-1">
                    Categoría
                </p>

                

                <select
                    key={tipo}
                    name="categoriaId"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                    required
                    value={categoriaId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCategoriaId(val);
                      const categoria = categoriasFiltradas.find(c => c.id === val);
                      setInicioCiclo(!!categoria && esSueldo(categoria.nombre));
                    }}
                >
                    <option value="" disabled>
                    {categoriasFiltradas.length === 0
                      ? `Sin categorías de ${tipo === "GASTO" ? "gasto" : "ingreso"}`
                      : "Selecciona una categoría"}
                    </option>

                    {categoriasFiltradas.map((categoria) => (
                    <option
                        key={categoria.id}
                        value={categoria.id}
                    >
                      {categoria.nombre}
                    </option>
                    ))}
                </select>
                </div>

                <label className="flex items-center gap-2.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="inicioCiclo"
                    checked={inicioCiclo}
                    onChange={(e) => setInicioCiclo(e.target.checked)}
                    className="w-4 h-4 accent-gray-900"
                  />
                  <RefreshCw className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className="text-xs text-gray-600">Marcar como inicio de nuevo ciclo</span>
                </label>

              </div>
              <button type="submit"
                className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium">
                Guardar
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}