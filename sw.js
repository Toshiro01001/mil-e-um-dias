/* Deixa o painel abrir sem internet. Busca sempre a versão nova; sem rede, usa a guardada. */
const V = 'mil-e-um-dias-2', ARQ = ["./", "conferir.js", "cripto.js", "cofre.js", "agenda.js", "ano.js", "app.js", "assinatura.js", "base.js", "estilo.css", "eu.js", "exemplo.js", "fio.js", "fontes/anton.woff2", "fontes/bricolage.woff2", "fontes/fraunces-i.woff2", "fontes/jetbrains-400.woff2", "hoje.js", "img/cromo-m1l.webp", "img/fio-mascara.png", "img/fio-metal.webp", "img/fio.svg", "img/gota-verde.webp", "img/grao.png", "img/icone-512.png", "img/icone.png", "img/laminas.webp", "img/rtj.svg", "index.html", "lembretes.js", "manifest.webmanifest", "mapas.js", "metal.js", "navegador.js", "notas.js", "semana.js", "treino-dados.js", "treino.js"]
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(ARQ))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mil-e-um-dias-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(V).then(c => c.put(e.request, k))) } return r }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))))
})
