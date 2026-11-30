/* Service worker do painel: só cuida das notificações (não guarda páginas em cache,
   para o painel sempre abrir na versão mais nova). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "MT Multimarcas", {
    body: d.body || "Nova mensagem",
    tag: d.tag || undefined,
    renotify: !!d.tag,
    icon: "/admin/icone-192.png",
    badge: "/admin/icone-192.png",
    data: { url: d.url || "/admin/" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/admin/", self.location.origin).href;
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertas) {
      if (c.url.includes("/admin/")) {
        await c.focus();
        c.postMessage({ abrir: url });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
