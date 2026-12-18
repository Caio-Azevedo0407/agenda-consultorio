// Guarda a "casca" do app para abrir rápido; dados sempre vêm do servidor.
const CACHE = "agenda-v17";
const ARQS = ["./", "index.html", "config.js", "manifest.webmanifest", "icone-192.png", "icone-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQS))));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // a biblioteca do Supabase (versão fixa no jsDelivr) também fica guardada, para o app abrir com internet ruim
  const lib = u.hostname === "cdn.jsdelivr.net" && u.pathname.includes("@supabase/");
  if (e.request.method !== "GET" || (u.origin !== location.origin && !lib)) return;
  e.respondWith(fetch(e.request).then((r) => {
    const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
