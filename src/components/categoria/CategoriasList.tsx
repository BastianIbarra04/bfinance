"use client";
import { useState } from "react";
import { agregarCategoria, editarCategoria } from "@/app/actions/categorias";
import { Tag, Wallet, Plus, X } from "lucide-react";
import CategoriaRow from "./CategoriaRow";
import IconColorPicker from "./IconColorPicker";

type Categoria = {
  id: string;
  nombre: string;
  limiteMensual: number | null;
  tipo: string | null;
  icono?: string | null;
  color?: string | null;
};

export default function CategoriasList({ categorias }: { categorias: Categoria[] }) {
  const [openAdd, setOpenAdd] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(null);
  const [expandGastos, setExpandGastos] = useState(true);
  const [expandIngresos, setExpandIngresos] = useState(true);

  const gastos = categorias.filter(c => c.tipo === "GASTO");
  const ingresos = categorias.filter(c => c.tipo === "INGRESO");
  console.log("Categorías recibidas:", categorias);

  return (
    <>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-lg font-semibold text-gray-900">Categorías</p>
          <p className="text-xs text-gray-500">Organiza tus límites de gasto</p>
        </div>
        <button onClick={() => setOpenAdd(true)}
          className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-sm">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3">
        {categorias.length === 0 && (
          <div className="bg-white rounded-2xl py-10 text-center">
            <Tag className="w-10 h-10 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">Sin categorías aún</p>
          </div>
        )}

        {/* Gastos */}
        {gastos.length > 0 && (
          <div className="bg-white rounded-2xl overflow-hidden  border border-gray-100 shadow-sm">
            <button
              onClick={() => setExpandGastos(!expandGastos)}
              className="w-full flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-400" />
                <p className="text-sm font-semibold text-gray-700">Gastos</p>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{gastos.length}</span>
              </div>
              <span className={`text-gray-400 transition-transform duration-200 ${expandGastos ? "rotate-180" : ""}`}>
                ↓
              </span>
            </button>
            {expandGastos && (
              <div className="border-t border-gray-50 divide-y divide-gray-50">
                {gastos.map((c) => (
                  <CategoriaRow key={c.id} c={c} onEditar={setCategoriaEditando} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ingresos */}
        {ingresos.length > 0 && (
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <button
              onClick={() => setExpandIngresos(!expandIngresos)}
              className="w-full flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                <p className="text-sm font-semibold text-gray-700">Ingresos</p>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{ingresos.length}</span>
              </div>
              <span className={`text-gray-400 transition-transform duration-200 ${expandIngresos ? "rotate-180" : ""}`}>
                ↓
              </span>
            </button>
            {expandIngresos && (
              <div className="border-t border-gray-50 divide-y divide-gray-50">
                {ingresos.map((c) => (
                  <CategoriaRow key={c.id} c={c} onEditar={setCategoriaEditando} />
                ))}
              </div>
            )}
          </div>
        )}

        {categorias.map(c => c.id).length > 0 && (
          <p className="text-xs text-gray-500 text-center mt-2">
            {categorias.length} {categorias.length === 1 ? "categoría" : "categorías"} en total
          </p>
        )}
      </div>


      {/* Modal agregar */}
      {openAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setOpenAdd(false)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="font-semibold text-lg text-gray-900">Nueva categoría</p>
                <p className="text-xs text-gray-500">Configura un límite mensual</p>
              </div>
              <button type="button" onClick={() => setOpenAdd(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form action={async (fd) => { await agregarCategoria(fd); setOpenAdd(false); }}>
              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-gray-500">Nombre</label>
                  <div className="relative mt-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input name="nombre" type="text" placeholder="Ej: Alimentación"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm" required />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Límite por ciclo</label>
                  <div className="relative mt-1">
                    <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input name="limiteMensual" type="number" placeholder="0"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm" />
                  </div>
                </div>
                <div>
                    <label className="text-xs font-medium text-gray-500">Tipo</label>
                    <select name="tipo" className="w-full pl-3 pr-10 py-2.5 border border-gray-200 rounded-xl text-sm">
                      <option value="INGRESO">Ingreso</option>
                      <option value="GASTO">Gasto</option>
                    </select>
                </div>
                <IconColorPicker />
              </div>
              <button type="submit"
                className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium">
                Guardar categoría
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal editar */}
      {categoriaEditando && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setCategoriaEditando(null)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-4">
              <p className="font-medium">Editar categoría</p>
              <button type="button" onClick={() => setCategoriaEditando(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form action={async (fd) => { await editarCategoria(fd); setCategoriaEditando(null); }}>
              <input type="hidden" name="id" value={categoriaEditando.id} />
              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-gray-500">Nombre</label>
                  <div className="relative mt-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input name="nombre" type="text" defaultValue={categoriaEditando.nombre}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm" required />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Límite por ciclo</label>
                  <div className="relative mt-1">
                    <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input name="limiteMensual" type="number" defaultValue={categoriaEditando.limiteMensual ?? 0}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm" />
                  </div>
                </div>
                <div>
                    <label className="text-xs font-medium text-gray-500">Tipo</label>
                    <select name="tipo" defaultValue={categoriaEditando.tipo ?? "GASTO"} className="w-full pl-3 pr-10 py-2.5 border border-gray-200 rounded-xl text-sm">
                      <option value="INGRESO">Ingreso</option>
                      <option value="GASTO">Gasto</option>
                    </select>
                </div>
                <IconColorPicker
                  iconoInicial={categoriaEditando.icono}
                  colorInicial={categoriaEditando.color}
                />
              </div>
              <button type="submit"
                className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium">
                Guardar cambios
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}