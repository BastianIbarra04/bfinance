"use client";
import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";

export default function BotonNotificaciones() {
  const [suscrito, setSuscrito] = useState(false);
  const [soportado, setSoportado] = useState(true);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setSoportado(false);
      return;
    }
    navigator.serviceWorker.ready.then(async (registration) => {
      const sub = await registration.pushManager.getSubscription();
      setSuscrito(!!sub);
    });
  }, []);

  async function suscribirse() {
    setCargando(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") {
        setCargando(false);
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      });

      await fetch("/api/push/suscribir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });

      setSuscrito(true);
    } finally {
      setCargando(false);
    }
  }

  if (!soportado) return null;

  return (
    <button
      onClick={suscribirse}
      disabled={suscrito || cargando}
      className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium
        ${suscrito ? "bg-green-50 text-green-700" : "bg-gray-900 text-white"}`}
    >
      {suscrito ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
      {suscrito ? "Notificaciones activadas" : cargando ? "Activando..." : "Activar notificaciones"}
    </button>
  );
}   