// Guarda a "casca" do app para abrir rápido; dados sempre vêm do servidor.
const CACHE = "agenda-v31";
const ARQS = ["./", "index.html", "config.js", "manifest.webmanifest", "icone-192.png", "icone-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQS))));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("agenda-") && k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // a biblioteca do Supabase (versão fixa no jsDelivr) também fica guardada, para o app abrir com internet ruim
  const lib = u.hostname === "cdn.jsdelivr.net" && u.pathname.includes("@supabase/");
  if (e.request.method !== "GET" || (u.origin !== location.origin && !lib)) return;
  // navegação sem o cache HTTP do GitHub Pages (versão nova chega na hora); só guarda resposta boa
  const req = e.request.mode === "navigate" ? new Request(e.request, { cache: "no-cache" }) : e.request;
  e.respondWith(fetch(req).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
    return r.ok ? r : caches.match(e.request).then((m) => m || r);
  }).catch(() => caches.match(e.request)));
});

// Aviso com o app fechado (push). O servidor manda título e texto sem nome de paciente.
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data?.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Agenda do Consultório", {
    body: d.body || "", tag: d.tag || "agenda", renotify: true, requireInteraction: d.tag !== "teste",
    icon: "icone-192.png", badge: "icone-192.png", data: { url: d.url || "./" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if ("focus" in w) return w.focus();
    return self.clients.openWindow(e.notification.data?.url || "./");
  }));
});
