"use client";
import { useRef, useState } from "react";
import { Tag, Wallet, Pencil, Trash2 } from "lucide-react";
import { eliminarCategoria } from "@/app/actions/categorias";
import { Landmark, DollarSign, Trash, Banknote, WalletCards } from "lucide-react";

type Cuenta = {
  id: string;
  nombre: string;
  saldoInicial: number;
  saldoActual: number;
  tipo: string;
};

export default function CuentaRow({ c, onEditar }: {
  c: Cuenta;
  onEditar: (c: Cuenta) => void;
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
{/* Lista */}
        <div className="space-y-3">
            <div
            key={c.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-4 flex items-center gap-4"
            >
            {/* Icono */}
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
                <WalletCards className="w-5 h-5 text-gray-700" />
            </div>
            {/* Nombre */}
            <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">
                {c.nombre}
                </p>

                <div className="flex items-center gap-1 mt-1">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <p className="text-xs text-gray-500">
                    {c.tipo.toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
                </p>
                </div>
            </div>

            {/* Saldo */}
            <div className="px-3 py-1.5 rounded-full bg-green-50">
                <p className="text-sm font-semibold text-green-700">
                ${c.saldoInicial.toLocaleString("es-CL")}
                </p>
            </div>

            </div>
        </div>
    </div>
  );
}


