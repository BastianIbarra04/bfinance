"use client";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowDownLeft, Receipt, Trash2 } from "lucide-react";
import { eliminarMovimiento } from "@/app/actions/movimientos";

type Movimiento = {
  id: string;
  descripcion: string;
  monto: number;
  tipo: "INGRESO" | "GASTO";
  fecha: Date;
  createdAt: Date; // ← agregar
  categoria: { nombre: string } | null;
};

export default function MovimientoRow({ m }: { m: Movimiento }) {
  const [offsetX, setOffsetX] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const startX = useRef(0);
  const isDragging = useRef(false);
  const fmt = (n: number) => n.toLocaleString("es-CL");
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
    await eliminarMovimiento(m.id);
  }


  if (eliminando) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-sm"
    >
      {/* Fondo rojo */}
      <div className="absolute inset-0 bg-red-500 flex items-center justify-end pr-2.5"
        style={{ opacity: offsetX < 0 ? 1 : 0 }}
      >
        {confirmando ? (
          <div className="flex gap-2">
            <button
              onClick={confirmarEliminar}
              className="px-2 py-1.5rounded-xl text-red-500 text-xs font-medium">
                <Trash2 className="w-5 h-5 text-white" />
            </button>
          </div>
        ) : (
          <Trash2 className="w-5 h-5 text-white mr-2" />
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
            {m.categoria && (
              <span className="px-2 py-0.5 text-[11px] bg-gray-100 text-gray-800 rounded-full">
                {m.categoria.nombre}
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
    </div>
  );
}