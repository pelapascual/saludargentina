// Service worker de Salud Argentina: caché básica para uso sin conexión y notificaciones push.
const CACHE = "salud-ar-v4";
self.addEventListener("install", (e) => {
  // La API va directo a la red. Si pasa por acá, lo que se manda al cerrar una página (el tiempo de estadía) se pierde.
  try { e.waitUntil(e.addRoutes?.({ condition: { urlPattern: new URLPattern({ pathname: "/api/*" }) }, source: "network" })?.catch(() => {})); } catch {}
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/icon.svg", "/logo.svg", "/manifest.webmanifest"])));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (/^\?r=mi(%2F|\/)/i.test(new URL(e.request.url).search)) return; // lo de cada cuenta (turnos, ficha) no queda guardado en el dispositivo
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
// Push desde el servidor. Los recordatorios de remedios llegan VACÍOS (sin datos de salud):
// mostramos un texto genérico. Otros avisos pueden traer JSON { title, body, url }.
self.addEventListener("push", (e) => {
  let data = null;
  try { data = e.data ? e.data.json() : null; } catch { data = e.data ? { body: e.data.text() } : null; }
  const remedio = !data;
  e.waitUntil((async () => {
    // Si el sitio está abierto y a la vista, el aviso con el nombre del remedio ya lo muestra la página
    if (remedio) {
      const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (cs.some((c) => c.visibilityState === "visible")) return;
    }
    const d = data || { title: "Salud Argentina", body: "Hora de tu medicación. Si ya la tomaste, marcala en la app.", url: "/panel/paciente/remedios/" };
    return self.registration.showNotification(d.title || "Salud Argentina", {
      body: d.body || "", icon: "/icon.svg", tag: remedio ? "remedio" : undefined, renotify: remedio,
      data: { url: d.url || "/" }
    });
  })());
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow((e.notification.data && e.notification.data.url) || "/"));
});
