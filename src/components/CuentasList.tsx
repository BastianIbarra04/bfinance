"use client";
import { useState } from "react";
import { agregarCuenta, editarCuenta, eliminarCuenta } from "@/app/actions/cuentas";
import {
  Pencil,
  Trash,
  Wallet,
  Landmark,
  Plus,
  X,
  DollarSign,
} from "lucide-react";

type Cuenta = { id: string; nombre: string; saldoActual: number };

export default function CuentasList({ cuentas, saldoTotal }: {
  cuentas: Cuenta[];
  saldoTotal: number;
}) {
  const [openAdd, setOpenAdd] = useState(false);
  const [cuentaEditando, setCuentaEditando] = useState<Cuenta | null>(null);

  return (
    <>
      {/* Header */}
<div className="flex justify-between items-center">
  <div>
    <p className="text-lg font-semibold text-gray-900">
      Cuentas
    </p>
    <p className="text-xs text-gray-500">
      Administra tus fuentes de dinero
    </p>
  </div>

  <button
    onClick={() => setOpenAdd(true)}
    className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-sm hover:scale-105 transition"
  >
    <Plus className="w-5 h-5" />
  </button>
</div>

            {/* Saldo total */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl p-5 shadow-sm">
        <div className="flex justify-between items-start">
            <div>
            <p className="text-xs text-gray-300 uppercase tracking-wide">
                Saldo total
            </p>

            <p className="text-3xl font-bold mt-2">
                ${saldoTotal.toLocaleString("es-CL")}
            </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
            </div>
        </div>
        </div>

            {/* Lista */}
        <div className="space-y-3">
        {cuentas.length === 0 && (
            <div className="bg-white rounded-2xl py-10 text-center">
            <Wallet className="w-10 h-10 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">
                No tienes cuentas registradas
            </p>
            </div>
        )}

        {cuentas.map((c) => (
            <div
            key={c.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-4 flex items-center gap-4"
            >
            {/* Icono */}
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center">
                <Landmark className="w-5 h-5 text-gray-700" />
            </div>

            {/* Nombre */}
            <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">
                {c.nombre}
                </p>

                <div className="flex items-center gap-1 mt-1">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <p className="text-xs text-gray-500">
                    Saldo disponible
                </p>
                </div>
            </div>

            {/* Saldo */}
            <div className="px-3 py-1.5 rounded-full bg-green-50">
                <p className="text-sm font-semibold text-green-700">
                ${c.saldoActual.toLocaleString("es-CL")}
                </p>
            </div>

            {/* Editar */}
            <button
                onClick={() => setCuentaEditando(c)}
                className="w-9 h-9 rounded-xl bg-blue-50 hover:bg-blue-100 flex items-center justify-center transition"
            >
                <Pencil className="w-4 h-4 text-blue-600" />
            </button>

            {/* Eliminar */}
            <button
                onClick={() => eliminarCuenta(c.id)}
                className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-100 flex items-center justify-center transition"
            >
                <Trash className="w-4 h-4 text-red-600" />
            </button>
            </div>
        ))}
        </div>

      {/* Modal agregar */}
      {openAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setOpenAdd(false)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-5">
            <div>
                <p className="font-semibold text-lg text-gray-900">
                Nueva cuenta
                </p>

                <p className="text-xs text-gray-500">
                Agrega una cuenta para controlar tu dinero
                </p>
            </div>

            <button
                type="button"
                onClick={() => setOpenAdd(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center"
            >
                <X className="w-4 h-4" />
            </button>
            </div>
            <form action={async (fd) => { await agregarCuenta(fd); setOpenAdd(false); }}>
              <div className="flex flex-col gap-3 mb-4">
            <div>
                <label className="text-xs font-medium text-gray-500">
                    Nombre
                </label>

                <div className="relative mt-1">
                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                    <input
                    name="nombre"
                    type="text"
                    placeholder="Ej: Banco Santander"
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                </div>
            </div>
            <div>
            <label className="text-xs font-medium text-gray-500">
                Saldo inicial
            </label>

            <div className="relative mt-1">
                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                <input
                name="saldo"
                type="number"
                placeholder="0"
                className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                />
            </div>
            </div>
              </div>
                <button
                type="submit"
                className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-black transition"
                >
                Guardar cuenta
                </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal editar */}
{/* Modal editar */}
{cuentaEditando && (
  <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
    onClick={(e) => e.target === e.currentTarget && setCuentaEditando(null)}>
    <div className="bg-white rounded-2xl p-5 w-full">
      <div className="flex justify-between items-center mb-4">
        <p className="font-medium">Editar cuenta</p>
        <button type="button" onClick={() => setCuentaEditando(null)}>✕</button>
      </div>
      <form action={async (fd) => { await editarCuenta(fd); setCuentaEditando(null); }}>
        <input type="hidden" name="id" value={cuentaEditando.id} />
        <div className="flex flex-col gap-3 mb-4">
            <div>
                <label className="text-xs font-medium text-gray-500">
                    Nombre
                </label>

                <div className="relative mt-1">
                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                    <input
                    name="nombre"
                    type="text"
                    placeholder="Ej: Banco Santander"
                    defaultValue={cuentaEditando.nombre}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                </div>
            </div>
            <label className="text-xs font-medium text-gray-500">
                Saldo inicial
            </label>

            <div className="relative mt-1">
                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                <input
                name="saldo"
                type="number"
                placeholder="0"
                className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                defaultValue={cuentaEditando.saldoActual}
                />
            </div>
        </div>
                <button
                type="submit"
                className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-black transition"
                >
                Guardar cuenta
                </button>
      </form>
    </div>
  </div>
)}
    </>
  );
}