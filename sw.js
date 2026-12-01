// Service worker do Portal da Equipe (prévia). Gerado pelo build: a versão muda sozinha a cada build.
// Estratégia:
//  - HTML (navegação): rede primeiro, cópia no cache; sem rede, a última cópia; sem cópia, offline.html.
//    Como o portal é um arquivo só (CSS e JS dentro do index.html), rede primeiro nunca prende versão velha.
//  - Fontes, ícones, manifest e favicon: cache primeiro (não mudam; se mudarem, a versão do cache muda).
//  - Outros arquivos do mesmo endereço: rede, e o cache só quando não há rede.
//  - install: guarda o shell e chama skipWaiting (seguro: o HTML vem sempre da rede primeiro).
//  - activate: apaga os caches de versões antigas e assume as abas abertas (clients.claim).
const CACHE = "equipe-ff247efc5c";
const SHELL = ["./", "offline.html", "manifest.webmanifest", "favicon.svg", "apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "fonts/figtree.woff2", "fonts/barlow-condensed-700.woff2", "fonts/barlow-condensed-600.woff2"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("equipe-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
function estatico(url) { return /\/(fonts|icons)\//.test(url.pathname) || /(favicon\.svg|apple-touch-icon\.png|manifest\.webmanifest)$/.test(url.pathname); }
self.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;
  if (r.mode === "navigate" || (r.headers.get("accept") || "").includes("text/html")) {
    e.respondWith(fetch(r).then((res) => {
      if (res.ok && url.pathname === new URL("./", location).pathname) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put("./", cp)); }
      return res;
    }).catch(() => (url.pathname === new URL("./", location).pathname ? caches.match("./") : Promise.resolve(null)).then((m) => m || caches.match("offline.html"))));
    return;
  }
  if (estatico(url)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)); } return res; })));
    return;
  }
  e.respondWith(fetch(r).catch(() => caches.match(r)));
});
