"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowDownLeft, Receipt, Trash2, RefreshCw } from "lucide-react";
import { eliminarMovimiento, editarMovimiento } from "@/app/actions/movimientos";

function esSueldo(nombreCategoria: string) {
  return nombreCategoria.toLowerCase().includes("sueldo");
}

type Movimiento = {
  id: string;
  descripcion: string;
  monto: number;
  tipo: "INGRESO" | "GASTO";
  fecha: Date;
  createdAt: Date;
  categoriaId?: string | null;
  categoria: { nombre: string } | null;
};

export default function MovimientoRow({
  m,
  categorias,
}: {
  m: Movimiento;
  categorias: { id: string; nombre: string; tipo?: string | null }[];
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [editando, setEditando] = useState(false);
  const [tipoEdit, setTipoEdit] = useState<"INGRESO" | "GASTO">(m.tipo);
  const [categoriaIdEdit, setCategoriaIdEdit] = useState(m.categoriaId ?? "");
  const [inicioCicloEdit, setInicioCicloEdit] = useState(false);
  const categoriasFiltradas = categorias.filter(c => c.tipo === tipoEdit);

  const startX = useRef(0);
  const isDragging = useRef(false);
  const dragMoved = useRef(false);
  const fmt = (n: number) => n.toLocaleString("es-CL");
  const UMBRAL = 80;

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX;
    isDragging.current = true;
    dragMoved.current = false;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!isDragging.current) return;
    const diff = e.touches[0].clientX - startX.current;
    if (Math.abs(diff) > 5) dragMoved.current = true;
    if (diff < 0) setOffsetX(Math.max(diff, -120));
  }

  function onTouchEnd() {
    isDragging.current = false;
    if (offsetX < -UMBRAL) {
      setOffsetX(-60);
      setConfirmando(true);
    } else {
      setOffsetX(0);
      setConfirmando(false);
    }
  }

  function onTarjetaClick() {
    // Si hubo swipe o está en modo confirmación de borrado, no abrir edición
    if (dragMoved.current || confirmando || offsetX !== 0) return;
    setEditando(true);
  }

  async function confirmarEliminar() {
    setEliminando(true);
    setOffsetX(-400);
    await eliminarMovimiento(m.id);
  }

  const fechaInputValue = new Date(m.fecha).toLocaleDateString("en-CA");

  if (eliminando) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-sm">
      {/* Fondo rojo */}
      <div
        className="absolute inset-0 bg-red-500 flex items-center justify-end pr-2.5"
        style={{ opacity: offsetX < 0 ? 1 : 0 }}
      >
        {confirmando ? (
          <div className="flex gap-2">
            <button
              onClick={confirmarEliminar}
              className="px-2 py-1.5 rounded-xl text-red-500 text-xs font-medium"
            >
              <Trash2 className="w-5 h-5 text-white" />
            </button>
          </div>
        ) : (
          <Trash2 className="w-5 h-5 text-white mr-2" />
        )}
      </div>

      {/* Tarjeta */}
      <div
        className="relative z-10 bg-white px-4 py-3 flex items-center gap-4 active:bg-gray-50"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging.current ? "none" : "transform 0.2s ease-out",
        } as React.CSSProperties}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={onTarjetaClick}
      >
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center
          ${m.tipo === "GASTO" ? "bg-red-50" : "bg-green-50"}`}>
          {m.tipo === "GASTO"
            ? <ArrowUpRight className="w-5 h-5 text-red-500" />
            : <ArrowDownLeft className="w-5 h-5 text-green-600" />}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{m.descripcion}</p>
          <div className="flex items-center gap-1 mt-1">
            <Receipt className="w-3.5 h-3.5 text-gray-400" />
            {m.categoria ? (
              <span className="px-2 py-0.5 text-[11px] bg-gray-100 text-gray-800 rounded-full">
                {m.categoria.nombre}
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[11px] bg-amber-50 text-amber-700 rounded-full">
                Sin categoría
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <p className={`text-sm font-bold ${m.tipo === "GASTO" ? "text-red-500" : "text-green-600"}`}>
            {m.tipo === "GASTO" ? "-" : "+"}${fmt(m.monto)}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {new Date(m.createdAt).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false })}
          </p>
        </div>
      </div>

      {/* Modal editar */}
      {editando && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setEditando(false)}
        >
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-4">
              <p className="font-medium">Editar movimiento</p>
              <button type="button" onClick={() => setEditando(false)}>✕</button>
            </div>
            <form
              action={async (fd) => {
                await editarMovimiento(m.id, fd);
                setEditando(false);
                setInicioCicloEdit(false);
              }}
            >
              <div className="flex gap-2 mb-4">
                {(["GASTO", "INGRESO"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTipoEdit(t);
                      setCategoriaIdEdit("");
                      setInicioCicloEdit(false);
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs border transition-all
                      ${tipoEdit === t ? "bg-gray-100 border-gray-400 font-medium" : "border-gray-200 text-gray-500"}`}
                  >
                    {t === "GASTO" ? "Gasto" : "Ingreso"}
                  </button>
                ))}
              </div>
              <input type="hidden" name="tipo" value={tipoEdit} />

              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Descripción</p>
                  <input
                    name="descripcion"
                    type="text"
                    defaultValue={m.descripcion}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Fecha</p>
                  <input
                    name="fecha"
                    type="date"
                    defaultValue={fechaInputValue}
                    className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Monto</p>
                  <input
                    name="monto"
                    type="number"
                    defaultValue={m.monto}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Categoría</p>
                  <select
                    key={tipoEdit}
                    name="categoriaId"
                    value={categoriasFiltradas.some(c => c.id === categoriaIdEdit) ? categoriaIdEdit : ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCategoriaIdEdit(val);
                      const categoria = categoriasFiltradas.find(c => c.id === val);
                      setInicioCicloEdit(!!categoria && esSueldo(categoria.nombre));
                    }}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white"
                  >
                    <option value="">Sin categoría</option>
                    {categoriasFiltradas.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="inicioCiclo"
                    checked={inicioCicloEdit}
                    onChange={(e) => setInicioCicloEdit(e.target.checked)}
                    className="w-4 h-4 accent-gray-900"
                  />
                  <RefreshCw className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className="text-xs text-gray-600">Marcar como inicio de nuevo ciclo</span>
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium"
              >
                Guardar cambios
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}