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

  async function init() {
    try {
      console.log("🔄 Registrando Service Worker...");

      const registration = await navigator.serviceWorker.register("/sw.js");

      console.log("✅ Service Worker registrado", registration);

      await navigator.serviceWorker.ready;

      console.log("✅ Service Worker listo");

      const sub = await registration.pushManager.getSubscription();

      setSuscrito(!!sub);
    } catch (error) {
      console.error("❌ Error registrando Service Worker:", error);
    }
  }

  init();
}, []);

  function urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = window.atob(base64);

    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; i++) {
      outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
  }

  async function suscribirse() {
    setCargando(true);

    try {
      console.log("1️⃣ Esperando Service Worker...");

      const registration = await navigator.serviceWorker.ready;

      console.log("2️⃣ Service Worker listo", registration);

      const permiso = await Notification.requestPermission();

      console.log("3️⃣ Permiso:", permiso);

      if (permiso !== "granted") {
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

      console.log("4️⃣ VAPID:", vapidKey);

      if (!vapidKey) {
        throw new Error(
          "NEXT_PUBLIC_VAPID_PUBLIC_KEY no está definida."
        );
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
      });

      console.log("5️⃣ Suscripción creada:", subscription);

      const response = await fetch("/api/push/suscribir", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subscription),
      });

      console.log("6️⃣ Respuesta API:", response.status);

      if (!response.ok) {
        throw new Error("La API devolvió un error.");
      }

      setSuscrito(true);

      console.log("✅ Suscripción guardada correctamente");
    } catch (error) {
      console.error("❌ Error al activar notificaciones:", error);

      alert(
        "No se pudieron activar las notificaciones. Revisa la consola del navegador."
      );
    } finally {
      setCargando(false);
    }
  }

  if (!soportado) return null;

  return (
    <button
      onClick={suscribirse}
      disabled={suscrito || cargando}
      className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium ${
        suscrito
          ? "bg-green-50 text-green-700"
          : "bg-gray-900 text-white"
      }`}
    >
      {suscrito ? (
        <Bell className="w-4 h-4" />
      ) : (
        <BellOff className="w-4 h-4" />
      )}

      {suscrito
        ? "Notificaciones activadas"
        : cargando
        ? "Activando..."
        : "Activar notificaciones"}
    </button>
  );
}