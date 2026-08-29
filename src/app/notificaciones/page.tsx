import { obtenerNotificaciones } from "@/app/actions/notificaciones";
import NotificacionesList from "@/components/notificaciones/NotificacionesList";

export default async function Notificaciones() {
  const notificaciones = await obtenerNotificaciones();

  return (
    <div className="flex flex-col gap-3 p-4 max-w-sm mx-auto">
      <NotificacionesList notificaciones={notificaciones} />
    </div>
  );
}
