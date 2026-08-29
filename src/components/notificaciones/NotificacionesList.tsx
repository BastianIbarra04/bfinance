"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  AlertTriangle,
  Calendar,
  ArrowLeftRight,
} from "lucide-react";
import { marcarLeida, marcarTodasLeidas } from "@/app/actions/notificaciones";

const TITULOS_TIPO: Record<string, string> = {
  PRESUPUESTO_CERCA: "Presupuesto",
  PRESUPUESTO_SUPERADO: "Presupuesto",
  RESUMEN_SEMANAL: "Resumen semanal",
  RESUMEN_CICLO: "Resumen de ciclo",
  MOVIMIENTO: "Movimiento",
};

function etiquetaTipo(tipo: string): string {
  return TITULOS_TIPO[tipo] ?? "Notificación";
}

type Notificacion = {
  id: string;
  tipo: string;
  titulo: string;
  cuerpo: string;
  leida: boolean;
  createdAt: Date;
};

function iconoTipo(tipo: string) {
  if (tipo === "PRESUPUESTO_CERCA" || tipo === "PRESUPUESTO_SUPERADO") return AlertTriangle;
  if (tipo === "RESUMEN_SEMANAL" || tipo === "RESUMEN_CICLO") return Calendar;
  if (tipo === "MOVIMIENTO") return ArrowLeftRight;
  return Bell;
}

function agruparPorFecha(notificaciones: Notificacion[]) {
  const hoy = new Date().toDateString();
  const ayer = new Date(Date.now() - 86400000).toDateString();
  const grupos: Record<string, Notificacion[]> = {};

  for (const n of notificaciones) {
    const d = new Date(n.createdAt).toDateString();
    const label =
      d === hoy ? "Hoy" : d === ayer ? "Ayer" : new Date(n.createdAt).toLocaleDateString("es-CL", { day: "numeric", month: "long" });
    if (!grupos[label]) grupos[label] = [];
    grupos[label].push(n);
  }
  return grupos;
}

export default function NotificacionesList({ notificaciones }: { notificaciones: Notificacion[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const grupos = agruparPorFecha(notificaciones);
  const hayNoLeidas = notificaciones.some((n) => !n.leida);

  const fmtHora = (d: Date) =>
    new Date(d).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });

  function onClickNotificacion(n: Notificacion) {
    if (n.leida) return;
    startTransition(async () => {
      await marcarLeida(n.id);
      router.refresh();
    });
  }

  function onMarcarTodas() {
    startTransition(async () => {
      await marcarTodasLeidas();
      router.refresh();
    });
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 flex items-center justify-center shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </Link>
        <div className="flex-1">
          <p className="text-lg font-semibold text-gray-900">Notificaciones</p>
          <p className="text-xs text-gray-500">Historial de alertas y resúmenes</p>
        </div>
      </div>

      {hayNoLeidas && (
        <button
          onClick={onMarcarTodas}
          disabled={isPending}
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium bg-gray-900 text-white disabled:opacity-60"
        >
          <CheckCheck className="w-4 h-4" />
          Marcar todas como leídas
        </button>
      )}

      {notificaciones.length === 0 && (
        <div className="bg-white rounded-2xl py-12 text-center border border-gray-100">
          <Bell className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">Sin notificaciones todavía</p>
        </div>
      )}

      <div className="space-y-5">
        {Object.entries(grupos).map(([fecha, items]) => (
          <div key={fecha}>
            <p className="text-xs font-semibold text-gray-400 mb-2 px-1">{fecha}</p>
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm divide-y divide-gray-50">
              {items.map((n) => {
                const Icon = iconoTipo(n.tipo);
                return (
                  <button
                    key={n.id}
                    onClick={() => onClickNotificacion(n)}
                    className="w-full flex items-start gap-3 px-4 py-3 text-left"
                  >
                    <div className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {!n.leida && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                        <p className={`text-sm truncate ${n.leida ? "text-gray-700" : "font-semibold text-gray-900"}`}>
                          {n.titulo}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{n.cuerpo}</p>
                      <p className="text-[10px] text-gray-400 mt-1">
                        {etiquetaTipo(n.tipo)} · {fmtHora(n.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
