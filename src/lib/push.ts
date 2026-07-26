import webpush from "web-push";
import { prisma } from "@/lib/prisma";

let configurado = false;

function asegurarConfiguracion() {
  if (configurado) return;

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    throw new Error("Faltan las claves VAPID");
  }

  webpush.setVapidDetails(
    "mailto:tu@email.com",
    publicKey,
    privateKey
  );

  configurado = true;
}
export async function enviarPushATodos(payload: { title: string; body: string }) {
  asegurarConfiguracion();

  console.log("📨 Enviando push:", payload);

  const subs = await prisma.pushSubscription.findMany();

  console.log("📱 Suscripciones encontradas:", subs.length);

  await Promise.all(
    subs.map(async (sub) => {
      try {
        console.log("➡️ Enviando a:", sub.endpoint);

        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          JSON.stringify(payload)
        );

        console.log("✅ Enviado correctamente");
      } catch (err: any) {
        console.error("❌ Error enviando push:", err);

        if (err.statusCode === 410 || err.statusCode === 404) {
          await prisma.pushSubscription.delete({
            where: { id: sub.id },
          });
        }
      }
    })
  );
}