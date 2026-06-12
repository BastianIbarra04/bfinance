"use client";
import { useRef, useState, useEffect } from "react";
import { Tag, Wallet, Pencil, Trash2 } from "lucide-react";
import { eliminarCategoria } from "@/app/actions/categorias";

type Categoria = {
  id: string;
  nombre: string;
  limiteMensual: number | null;
  tipo: string | null;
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

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-sm">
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

      {/* Tarjeta */}
      <div
        className="relative z-10 bg-white px-4 py-3 flex items-center gap-4"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging.current ? "none" : "transform 0.2s ease-out",
        } as React.CSSProperties}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center">
          <Tag className="w-5 h-5 text-gray-700" />
        </div>

        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900">{c.nombre}</p>
          <div className="flex items-center gap-1 mt-1">
            <Wallet className="w-3.5 h-3.5 text-gray-400" />
            <p className="text-xs text-gray-500">Límite mensual</p>
          </div>
        </div>

        <div className="px-3 py-1.5 bg-gray-100 rounded-full">
          <p className="text-sm font-semibold text-gray-800">
            ${(c.limiteMensual ?? 0).toLocaleString("es-CL")}
          </p>
        </div>

        <button onClick={() => onEditar(c)}
          className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
          <Pencil className="w-4 h-4 text-blue-600" />
        </button>
      </div>
    </div>
  );
}