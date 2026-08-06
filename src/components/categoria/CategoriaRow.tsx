"use client";
import { useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { eliminarCategoria } from "@/app/actions/categorias";
import { getIconoCategoria } from "@/lib/categoria-icons";

type Categoria = {
  id: string;
  nombre: string;
  limiteMensual: number | null;
  tipo: string | null;
  icono?: string | null;
  color?: string | null;
};

export default function CategoriaRow({ c, onEditar }: {
  c: Categoria;
  onEditar: (c: Categoria) => void;
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const startX = useRef(0);
  const isDragging = useRef(false);
  const UMBRAL = 80;

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX;
    isDragging.current = true;
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!isDragging.current) return;
    const diff = e.touches[0].clientX - startX.current;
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

  async function confirmarEliminar() {
    setEliminando(true);
    setOffsetX(-400);
    await eliminarCategoria(c.id);
  }

  if (eliminando) return null;

  const { Icon, color } = getIconoCategoria(c);

  return (
    <div className="relative z-10 overflow-hidden  shadow-sm">
      {/* Fondo rojo */}
      <div className="absolute inset-0 bg-red-500 flex items-center justify-end"
        style={{ opacity: offsetX < 0 ? 1 : 0 }}
      >
        {confirmando ? (
          <div className="flex gap-2">
            <button onClick={confirmarEliminar}
              className="px-2 py-1.5 rounded-xl text-red-500 text-xs font-medium">
              <Trash2 className="w-5 h-5 text-white mr-3" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Trash2 className="w-5 h-5 text-white mr-5" />
          </div>
        )}
      </div>

        <div
          className="relative z-10 bg-white px-4 py-3 flex items-center gap-3"
          style={{
            transform: `translateX(${offsetX}px)`,
            transition: isDragging.current ? "none" : "transform 0.2s ease-out",
          } as React.CSSProperties}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
        {/* Icono */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}1A` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{c.nombre}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium
              ${c.tipo === "INGRESO"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
              }`}>
              {c.tipo === "INGRESO" ? "Ingreso" : "Gasto"}
            </span>
            {c.limiteMensual ? (
              <span className="text-[11px] text-gray-400">
                Límite: ${c.limiteMensual.toLocaleString("es-CL")}
              </span>
            ) : null}
          </div>
        </div>

        {/* Botón editar */}
        <button
          onClick={() => onEditar(c)}
          className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center shrink-0">
          <Pencil className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    </div>
  );
}