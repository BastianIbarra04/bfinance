// worker/index.js
// Código propio que next-pwa importa dentro del service worker que genera
// (ver customWorkerSrc en next.config.ts). Acá va todo lo que no es
// precacheo/offline — en este caso, las notificaciones push.
self.addEventListener("push", (event) => {
  const data = event.data.json();

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/iconapp.png",
    })
  );
});
