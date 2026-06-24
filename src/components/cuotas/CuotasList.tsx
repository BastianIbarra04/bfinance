"use client";
import { useState } from "react";
import { agregarDeuda, pagarCuota, eliminarDeuda } from "@/app/actions/deudas";
import { Plus, X, CreditCard, User, ShoppingBag, Wallet, Calendar } from "lucide-react";

type TipoDeuda = "PERSONA" | "CUOTAS" | "TARJETA";

type Deuda = {
  id: string;
  nombre: string;
  tipo: TipoDeuda;
  montoTotal: number;
  cuotasMonto: number;
  cuotasTotal: number;
  cuotasPagadas: number;
  diaPago: number | null;
  fechaInicio: Date;
  nota: string | null;
  archivada: boolean;
};

const TIPO_ICON = {
  PERSONA: User,
  CUOTAS: ShoppingBag,
  TARJETA: CreditCard,
};

const TIPO_LABEL = {
  PERSONA: "Persona",
  CUOTAS: "Cuotas",
  TARJETA: "Tarjeta",
};

const TIPO_COLOR = {
  PERSONA: "bg-purple-50 text-purple-700",
  CUOTAS: "bg-blue-50 text-blue-700",
  TARJETA: "bg-orange-50 text-orange-700",
};

function DeudaCard({ d, onEliminar }: { d: Deuda; onEliminar: () => void }) {
  const fmt = (n: number) => n.toLocaleString("es-CL");
  const progreso = Math.round((d.cuotasPagadas / d.cuotasTotal) * 100);
  const saldoRestante = (d.cuotasTotal - d.cuotasPagadas) * d.cuotasMonto;
  const pagada = d.cuotasPagadas >= d.cuotasTotal;
  const Icon = TIPO_ICON[d.tipo];
const [modalPagar, setModalPagar] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [loading, setLoading] = useState(false);

  // Calcular fecha de término
  const fechaTermino = new Date(d.fechaInicio);
  fechaTermino.setMonth(fechaTermino.getMonth() + d.cuotasTotal);

  async function handlePagar() {
    setLoading(true);
    await pagarCuota(d.id, d.cuotasPagadas);
    setLoading(false);
    setModalPagar(false);
  }

  async function handleEliminar() {
    setLoading(true);
    await onEliminar();
    setLoading(false);
    setModalEliminar(false);
  }

  return (
    <>
      <div className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${pagada ? "border-green-100" : "border-gray-100"}`}>
        <div className="px-4 py-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${TIPO_COLOR[d.tipo].replace("text-", "bg-").replace("-700", "-100")}`}>
                <Icon className={`w-5 h-5 ${TIPO_COLOR[d.tipo].split(" ")[1]}`} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{d.nombre}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TIPO_COLOR[d.tipo]}`}>
                  {TIPO_LABEL[d.tipo]}
                </span>
              </div>
            </div>
            {pagada ? (
              <span className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded-full font-medium">
                ✓ Pagada
              </span>
            ) : (
              <button
                onClick={() => setModalEliminar(true)}
                className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-400 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Barra de progreso */}
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1.5">
              <p className="text-xs text-gray-500">{d.cuotasPagadas} de {d.cuotasTotal} cuotas</p>
              <p className="text-xs font-medium text-gray-700">{progreso}%</p>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${pagada ? "bg-green-400" : "bg-gray-900"}`}
                style={{ width: `${progreso}%` }}
              />
            </div>
          </div>

          {/* Info */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-gray-50 rounded-xl px-3 py-2">
              <p className="text-[10px] text-gray-400 mb-0.5">Cuota</p>
              <p className="text-xs font-semibold text-gray-800">${fmt(d.cuotasMonto)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl px-3 py-2">
              <p className="text-[10px] text-gray-400 mb-0.5">Restante</p>
              <p className="text-xs font-semibold text-gray-800">${fmt(saldoRestante)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl px-3 py-2">
              <p className="text-[10px] text-gray-400 mb-0.5">Término</p>
              <p className="text-xs font-semibold text-gray-800">
                {fechaTermino.toLocaleDateString("es-CL", { month: "short", year: "2-digit" })}
              </p>
            </div>
          </div>

          {!pagada && d.diaPago && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>Vence el día {d.diaPago} de cada mes</span>
            </div>
          )}

          {d.nota && <p className="text-xs text-gray-400 mt-2 italic">{d.nota}</p>}
        </div>

        {!pagada && (
          <button
            onClick={() => setModalPagar(true)}
            className="w-full py-3 bg-gray-900 text-white text-sm font-medium hover:bg-black transition border-t border-gray-100"
          >
            Marcar cuota {d.cuotasPagadas + 1} de {d.cuotasTotal} como pagada
          </button>
        )}
      </div>

      {/* Modal pagar cuota */}
      {modalPagar && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setModalPagar(false)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center mb-3">
                <CreditCard className="w-7 h-7 text-white" />
              </div>
              <p className="font-semibold text-gray-900 text-base">¿Pagar cuota {d.cuotasPagadas + 1}?</p>
              <p className="text-xs text-gray-500 mt-1">
                Estás marcando la cuota {d.cuotasPagadas + 1} de {d.cuotasTotal} de{" "}
                <span className="font-medium text-gray-700">{d.nombre}</span>
              </p>
              <div className="mt-3 px-4 py-2 bg-gray-50 rounded-xl">
                <p className="text-lg font-bold text-gray-900">${fmt(d.cuotasMonto)}</p>
                <p className="text-[10px] text-gray-400">monto de esta cuota</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setModalPagar(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-sm text-gray-600 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handlePagar}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-gray-900 text-white text-sm font-medium disabled:opacity-50"
              >
                {loading ? "Guardando..." : "Confirmar pago"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal eliminar */}
      {modalEliminar && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setModalEliminar(false)}>
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-3">
                <X className="w-7 h-7 text-red-500" />
              </div>
              <p className="font-semibold text-gray-900 text-base">¿Eliminar deuda?</p>
              <p className="text-xs text-gray-500 mt-1">
                Vas a eliminar{" "}
                <span className="font-medium text-gray-700">{d.nombre}</span>.
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setModalEliminar(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-sm text-gray-600 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleEliminar}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-red-500 text-white text-sm font-medium disabled:opacity-50"
              >
                {loading ? "Eliminando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function CuotasList({ deudas }: { deudas: Deuda[] }) {
  const [openAdd, setOpenAdd] = useState(false);
  const [mostrarArchivadas, setMostrarArchivadas] = useState(false);
  const fmt = (n: number) => n.toLocaleString("es-CL");

  const activas = deudas.filter(d => !d.archivada);
  const archivadas = deudas.filter(d => d.archivada);

  const totalRestante = activas.reduce((acc, d) =>
    acc + (d.cuotasTotal - d.cuotasPagadas) * d.cuotasMonto, 0);

  return (
    <>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-lg font-semibold text-gray-900">Deudas</p>
          <p className="text-xs text-gray-500">Controla lo que debes</p>
        </div>
        <button
          onClick={() => setOpenAdd(true)}
          className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-sm hover:scale-105 transition"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Resumen */}
      {activas.length > 0 && (
        <div className="bg-linear-to-br from-gray-900 to-gray-800 text-white rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-300 uppercase tracking-wide">Total por pagar</p>
              <p className="text-3xl font-bold mt-2">${fmt(totalRestante)}</p>
              <p className="text-xs text-gray-400 mt-1">{activas.length} {activas.length === 1 ? "deuda activa" : "deudas activas"}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {/* Lista activas */}
      <div className="space-y-3">
        {activas.length === 0 && (
          <div className="rounded-2xl py-12 text-center">
            <Wallet className="w-10 h-10 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">Sin deudas activas</p>
          </div>
        )}
        {activas.map(d => (
          <DeudaCard
            key={d.id}
            d={d}
            onEliminar={async () => { await eliminarDeuda(d.id); }}
          />
        ))}
      </div>

      {/* Archivadas */}
      {archivadas.length > 0 && (
        <div>
          <button
            onClick={() => setMostrarArchivadas(!mostrarArchivadas)}
            className="text-xs text-gray-400 flex items-center gap-1"
          >
            <span className={`transition-transform ${mostrarArchivadas ? "rotate-180" : ""}`}>↓</span>
            {mostrarArchivadas ? "Ocultar" : "Ver"} deudas pagadas ({archivadas.length})
          </button>
          {mostrarArchivadas && (
            <div className="space-y-3 mt-3">
              {archivadas.map(d => (
                <DeudaCard key={d.id} d={d} onEliminar={async () => { await eliminarDeuda(d.id); }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal agregar */}
      {openAdd && (
        <div className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && setOpenAdd(false)}>
          <div className="bg-white rounded-2xl p-5 w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="font-semibold text-lg text-gray-900">Nueva deuda</p>
                <p className="text-xs text-gray-500">Agrega una deuda para controlarla</p>
              </div>
              <button type="button" onClick={() => setOpenAdd(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form action={async (fd) => { await agregarDeuda(fd); setOpenAdd(false); }}>
              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-gray-500">Descripción</label>
                  <input name="nombre" type="text" placeholder="Ej: Samsung S24, Deuda con Javier"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" required />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Tipo</label>
                  <select name="tipo" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1 bg-white">
                    <option value="CUOTAS">Compra en cuotas</option>
                    <option value="TARJETA">Tarjeta de crédito</option>
                    <option value="PERSONA">Deuda con persona</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Monto total</label>
                  <input name="montoTotal" type="number" placeholder="0"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">N° cuotas</label>
                    <input name="cuotasTotal" type="number" placeholder="12"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" required />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">Monto cuota</label>
                    <input name="cuotasMonto" type="number" placeholder="0"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500">Cuotas ya pagadas</label>
                    <input name="cuotasPagadas" type="number" placeholder="0" defaultValue={0}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500">Día de pago</label>
                    <input name="diaPago" type="number" placeholder="Ej: 15" min={1} max={31}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Fecha inicio</label>
                  <input name="fechaInicio" type="date"
                    defaultValue={new Date().toLocaleDateString("en-CA")}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Nota (opcional)</label>
                  <input name="nota" type="text" placeholder="Ej: Cuota en Falabella"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1" />
                </div>
              </div>
              <button type="submit"
                className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-black transition">
                Guardar deuda
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}