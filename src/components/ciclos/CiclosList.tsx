"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Pencil, X, Calendar, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import { editarCiclo, eliminarCiclo, recalcularCiclos } from "@/app/actions/ciclos";

type Ciclo = {
  id: string;
  nombre: string;
  fechaInicio: Date;
  fechaFin: Date | null;
  cantidadMovimientos: number;
};

export default function CiclosList({ ciclos }: { ciclos: Ciclo[] }) {
  const router = useRouter();
  const [editando, setEditando] = useState<Ciclo | null>(null);
  const [confirmandoBorrar, setConfirmandoBorrar] = useState(false);
  const [recalculando, startRecalculo] = useTransition();
  const [guardando, startGuardar] = useTransition();
  const [borrando, startBorrar] = useTransition();
  const [resultado, setResultado] = useState<string | null>(null);

  const fmtFecha = (d: Date) =>
    new Date(d).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
  const fmtInput = (d: Date) => new Date(d).toLocaleDateString("en-CA");

  // "Vigente" = el ciclo cuyo rango cubre hoy, no solo el que no tiene
  // fechaFin — si le pusiste una fecha de fin a mano al ciclo actual (ej.
  // para dejar programado cuándo termina), sigue siendo el vigente hasta
  // que llegue esa fecha.
  const hoy = new Date();
  const esVigente = (c: Ciclo) =>
    new Date(c.fechaInicio) <= hoy && (!c.fechaFin || new Date(c.fechaFin) >= hoy);

  function onRecalcular() {
    setResultado(null);
    startRecalculo(async () => {
      const r = await recalcularCiclos();
      setResultado(
        r.revisados === 0
          ? "No hay movimientos todavía."
          : `${r.asignados} de ${r.revisados} movimientos quedaron (re)asignados.`
      );
      router.refresh();
    });
  }

  function onGuardar(fd: FormData) {
    startGuardar(async () => {
      await editarCiclo(fd);
      cerrarModal();
      router.refresh();
    });
  }

  function onBorrar() {
    if (!editando) return;
    startBorrar(async () => {
      await eliminarCiclo(editando.id);
      cerrarModal();
      router.refresh();
    });
  }

  function cerrarModal() {
    setEditando(null);
    setConfirmandoBorrar(false);
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Link
          href="/configuracion"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </Link>
        <div>
          <p className="text-lg font-semibold text-gray-900">Ciclos financieros</p>
          <p className="text-xs text-gray-500">Agrupan tus movimientos entre pagos de sueldo</p>
        </div>
      </div>

      <button
        onClick={onRecalcular}
        disabled={recalculando}
        className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium bg-gray-900 text-white disabled:opacity-60"
      >
        <RefreshCw className={`w-4 h-4 ${recalculando ? "animate-spin" : ""}`} />
        {recalculando ? "Recalculando..." : "Recalcular ciclos de todos los movimientos"}
      </button>
      {resultado && (
        <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-green-50 border border-green-100">
          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
          <p className="text-xs text-green-700 font-medium">{resultado}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm divide-y divide-gray-50">
        {ciclos.length === 0 && (
          <div className="py-10 text-center px-4">
            <Calendar className="w-10 h-10 mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">
              Todavía no tienes ciclos. Se crean desde el toggle &quot;marcar inicio de nuevo ciclo&quot; al agregar o editar un movimiento.
            </p>
          </div>
        )}

        {ciclos.map((c) => (
          <div key={c.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-gray-900 truncate">{c.nombre}</p>
                {esVigente(c) && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 font-medium shrink-0">
                    Vigente
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {fmtFecha(c.fechaInicio)} — {c.fechaFin ? fmtFecha(c.fechaFin) : "hoy"} · {c.cantidadMovimientos}{" "}
                {c.cantidadMovimientos === 1 ? "movimiento" : "movimientos"}
              </p>
            </div>
            <button
              onClick={() => setEditando(c)}
              className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center shrink-0"
            >
              <Pencil className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        ))}
      </div>

      {editando && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && cerrarModal()}
        >
          <div className="bg-white rounded-2xl p-5 w-full">
            <div className="flex justify-between items-center mb-4">
              <p className="font-medium">Editar ciclo</p>
              <button type="button" onClick={cerrarModal}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form action={onGuardar}>
              <input type="hidden" name="id" value={editando.id} />
              <div className="flex flex-col gap-3 mb-4">
                <div>
                  <label className="text-xs font-medium text-gray-500">Nombre</label>
                  <input
                    name="nombre"
                    type="text"
                    defaultValue={editando.nombre}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Fecha de inicio</label>
                  <input
                    name="fechaInicio"
                    type="date"
                    defaultValue={fmtInput(editando.fechaInicio)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500">Fecha de fin (vacío = ciclo activo)</label>
                  <input
                    name="fechaFin"
                    type="date"
                    defaultValue={editando.fechaFin ? fmtInput(editando.fechaFin) : ""}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mt-1"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={guardando}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium mb-2 disabled:opacity-60"
              >
                {guardando && <Loader2 className="w-4 h-4 animate-spin" />}
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </form>

            {confirmandoBorrar ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmandoBorrar(false)}
                  disabled={borrando}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={onBorrar}
                  disabled={borrando}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium disabled:opacity-60"
                >
                  {borrando && <Loader2 className="w-4 h-4 animate-spin" />}
                  {borrando ? "Borrando..." : "Sí, borrar"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmandoBorrar(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-red-500 text-sm font-medium"
              >
                <Trash2 className="w-4 h-4" />
                Borrar ciclo
              </button>
            )}
            <p className="text-[11px] text-gray-400 text-center mt-2">
              Los movimientos que tenía quedan sin ciclo — no se borran. Corre &quot;Recalcular&quot; después para reasignarlos.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
