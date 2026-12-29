/* Versão do site (GitHub Pages): baixar arquivos e avisar pelo próprio navegador.
   Os dados ficam só neste navegador. Nada é enviado para servidor nenhum. */
(function () {
  'use strict'
  function baixar(o) {
    var u = URL.createObjectURL(new Blob([o.data], { type: /\.ics$/.test(o.filename) ? 'text/calendar' : 'application/json' })), a = document.createElement('a')
    a.href = u; a.download = o.filename; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u) }, 4000)
    return Promise.resolve()
  }
  /* aplicativo: o navegador avisa quando dá para instalar */
  var convite = null, app = matchMedia('(display-mode: standalone)').matches
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); convite = e; dispatchEvent(new Event('m1-instalar')) })
  addEventListener('appinstalled', function () { convite = null; app = true; dispatchEvent(new Event('m1-instalar')) })
  window.m1App = { pode: function () { return !!convite }, dentro: function () { return app }, instalar: function () { var c = convite; if (!c) return; convite = null; c.prompt(); c.userChoice.then(function () { dispatchEvent(new Event('m1-instalar')) }) } }
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}) })
  var est = function () { return { notifications: Notification.permission === 'default' ? 'prompt' : Notification.permission } }
  var computador = 'Notification' in window && matchMedia('(hover: hover) and (pointer: fine)').matches
  var desktop = {
    app: { dock: { setIcon: function () { return Promise.resolve() } } },
    permissions: { state: function () { return Promise.resolve(est()) }, request: function () { return Notification.requestPermission().then(est) } },
    notification: { show: function (o) { try { var n = new Notification('Mil e Um Dias', { body: o.body, icon: 'img/icone.png' }); n.onclick = function () { window.focus(); n.close() }; return Promise.resolve() } catch (e) { return Promise.reject(e) } } },
    window: { show: function () { window.focus(); return Promise.resolve() } },
  }
  window.claude = { use: function (n) { return Promise.resolve(n === 'downloads' ? { save: baixar } : n === 'desktop' && computador ? desktop : null) } }
})()
