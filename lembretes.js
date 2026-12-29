/* Avisos. Dentro do aplicativo instalado viram notificação do Windows; no navegador, um cartão na página.
   Um aviso só sai com o painel aberto (pode estar minimizado). O que passou com ele fechado aparece ao abrir. */
import { $, h, ic, S, cfg, mudaCfg, hoje, soma, dt, hora, quando, itensDe, aviso, num, janela, iso } from './base.js'
import { cartao } from './hoje.js'
import { avisosDe, anotar, abrirDia } from './agenda.js'
const LS = 'm1001-avisos', st = (() => { try { return JSON.parse(localStorage.getItem(LS)) || {} } catch { return {} } })()
st.foi ??= {}; st.soneca ??= []; st.desde ??= Date.now(); for (const s of st.soneca) { delete s.nome; delete s.n }
const guarda = () => { try { localStorage.setItem(LS, JSON.stringify({ ...st, soneca: st.soneca.map(({ nome, n, ...s }) => s) })) } catch {} }
let desk = null, instalar = 'unavailable', perm = {}, ultTray = ''
export const noApp = () => !!desk?.notification

/* todos os avisos entre dois momentos */
export function avisosEntre(a, b) {
  const r = [], c = cfg()
  for (let d = iso(new Date(a)), fim = iso(new Date(b + 7 * 864e5)); d <= fim; d = soma(d, 1)) for (const p of itensDe(d)) {
    if (p.feito) continue
    for (const l of avisosDe(p)) { const q = new Date(dt(d)); q.setMinutes((p.i ?? c.manha) - l); const t = q.getTime(); if (t > a && t <= b) r.push({ id: `${p.k}|${d}|${l}|${p.i ?? 'd'}`, t, k: p.k, d, i: p.i, n: p.n, nome: p.t, ed: p.ed, lem: p.lem }) }
  }
  return r.sort((x, y) => x.t - y.t)
}
const texto = a => `${a.nome}\n${a.i == null ? quando(a.d) : `${quando(a.d)}, ${hora(a.i)}`}${a.n ? ' · ' + a.n : ''}`.slice(0, 290)
function olha() {
  if (S.modo !== 'real' || !S.pronto && S.estado !== 'local') return
  const ag = Date.now(), v = avisosEntre(ag - 12 * 36e5, ag).filter(a => !st.foi[a.id] && a.t >= Math.max(st.desde, (a.ed || 0) - 6e4))
  for (const s of st.soneca.filter(s => s.t <= ag)) { const p = S.get(s.k); if (p && !(typeof p.f === 'string') && !p.f?.[s.d]) v.push({ ...s, nome: p.t, n: p.n }) }
  st.soneca = st.soneca.filter(s => s.t > ag)
  if (v.length) { for (const a of v) { st.foi[a.id] = ag; solta(a, ag - a.t > 3 * 6e4) } for (const k in st.foi) if (ag - st.foi[k] > 9 * 864e5) delete st.foi[k]; guarda() }
  bandeja()
}
function solta(a, tarde) {
  if (perm.notifications === 'granted') desk.notification.show({ body: (tarde ? 'Passou: ' : '') + texto(a) }).catch(() => {})
  const cx = $('#alertas'), some = () => { e.classList.add('sai'); setTimeout(() => e.remove(), 240) }
  const feito = () => { const d = S.lote(() => S.muda(a.k, {}, x => { if (a.lem) x.f = hoje(); else { x.f ??= {}; x.f[a.d] = 1 } })); some(); aviso('Feito', d) }
  const e = h('div.alerta', { role: 'alert' }, h('span.al-s', {}, ic('sino')), h('button.tx', { onclick() { some(); abrirDia(a.d); if (location.hash === '#semana') dispatchEvent(new Event('hashchange')); else location.hash = 'semana' } }, h('b', {}, a.nome), h('small', {}, `${a.i == null ? quando(a.d) : `${quando(a.d)}, ${hora(a.i)}`}${tarde ? ', já passou' : ''}`), a.n && h('p', {}, a.n)), h('button.bt-ico', { 'aria-label': 'Fechar', onclick: some }, ic('fechar')), h('div.al-b', {}, h('button.bt', { onclick() { st.soneca.push({ ...a, id: a.id + '|s' + Date.now(), t: Date.now() + 6e5 }); guarda(); some(); aviso('Aviso de novo em 10 minutos') } }, 'Daqui a 10 min'), h('button.bt.forte', { onclick: feito }, 'Feito')))
  cx.append(e); while (cx.children.length > 4) cx.firstChild.remove()
}

/* ---- aplicativo do computador ---- */
function desenha(px, fundo) {
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), k = px / 1000
  if (fundo) { x.beginPath(); x.roundRect(0, 0, px, px, px * .23); x.fillStyle = '#0B0D12'; x.fill(); x.save(); x.clip(); const g = x.createRadialGradient(px / 2, px * .74, 0, px / 2, px * .74, px * .72); g.addColorStop(0, '#9FDB38'); g.addColorStop(.3, '#3FA63A'); g.addColorStop(.7, '#12404A'); g.addColorStop(1, '#0B0D12'); x.fillStyle = g; x.fillRect(0, 0, px, px); x.restore(); x.translate(px * .13, px * .11); x.scale(.75, .75) }
  x.scale(k, k); x.lineWidth = 128; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#F4F1E8'; x.stroke(new Path2D('M200 770 V326 Q200 216 274 296 L500 552 L726 296 Q800 216 800 326 V532')); x.beginPath(); x.arc(800, 772, 84, 0, 7); x.fillStyle = '#B4F03A'; x.fill(); return c.toDataURL('image/png')
}
function bandeja() {
  if (perm['menu-bar'] !== 'granted') return
  const px = S.modo === 'real' ? avisosEntre(Date.now(), Date.now() + 7 * 864e5).filter((a, i, l) => l.findIndex(b => b.k === a.k && b.d === a.d) === i).slice(0, 5) : [], chave = JSON.stringify(px.map(a => a.id)) + hoje(); if (chave === ultTray) return; ultTray = chave
  const abre = () => desk.window.show().catch(() => {}), l = a => `${quando(a.d)}${a.i == null ? '' : ' ' + hora(a.i)}: ${a.nome}`.slice(0, 60)
  desk.tray.set({ icon: desenha(64, true), iconIsTemplate: false, toolTip: (px[0] ? 'Próximo: ' + l(px[0]) : 'Nada marcado para os próximos dias').slice(0, 98), menu: [{ label: 'Anotar', click: () => { abre(); setTimeout(anotar, 200) } }, { type: 'separator' }, ...(px.length ? px.map(a => ({ label: l(a), click: abre })) : [{ label: 'Nada marcado', enabled: false }]), { type: 'separator' }, { label: 'Abrir o painel', click: abre }] }).catch(() => { ultTray = '' })
}
async function permissoes(pede) {
  const q = ['notifications', 'menu-bar', 'shortcuts']; try { perm = pede ? await desk.permissions.request(q) : await desk.permissions.state() } catch { perm = await desk.permissions.state().catch(() => ({})) }
  ultTray = ''; bandeja(); if (perm.shortcuts === 'granted') { await desk.globalShortcut.unregisterAll().catch(() => {}); desk.globalShortcut.register('Alt+Shift+N', () => { desk.window.show().catch(() => {}); setTimeout(anotar, 200) }).catch(() => {}) }
  S.mexeu?.()
}
export async function ligar() {
  let tb = 0; S.ouvir(() => { clearTimeout(tb); tb = setTimeout(bandeja, 900) })
  setInterval(olha, 15000); setTimeout(olha, 2500); document.addEventListener('visibilitychange', olha)
  try {
    const d = await window.claude?.use?.('desktop'); if (!d) return
    desk = d
    if (noApp()) { desk.app.dock.setIcon(desenha(256, true)).catch(() => {}); await permissoes(false); if (perm.notifications === 'unavailable') setTimeout(() => permissoes(false), 6000); olha() } else { instalar = await d.install?.state().catch(() => 'unavailable') || 'unavailable'; S.mexeu?.() }
  } catch {}
}
export const faltaLigar = () => noApp() && S.modo === 'real' && perm.notifications === 'prompt'
export const pedir = () => permissoes(true)

/* arquivo .ics: serve para o Outlook, o calendário da Samsung e o Google */
export function ics() {
  const esc = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), dd = d => d.replace(/-/g, ''), hh = (d, m) => { const x = dt(d); x.setMinutes(m); return dd(iso(x)) + 'T' + String(x.getHours()).padStart(2, '0') + String(x.getMinutes()).padStart(2, '0') + '00' }, W = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], ag = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//M1L//Mil e Um Dias//PT', 'CALSCALE:GREGORIAN']; let n = 0
  const poe = (k, x, lem) => {
    if (!x.d || !x.t || lem && x.f) return; const i = lem ? x.h : x.i; if (!x.r?.length && x.d < hoje()) return
    let d = x.d; if (x.r?.length) for (let j = 0; j < 7 && !x.r.includes(dt(d).getDay()); j++) d = soma(d, 1)
    n++; l.push('BEGIN:VEVENT', `UID:${k}@mil-e-um-dias`, `DTSTAMP:${ag}`, ...(i == null ? [`DTSTART;VALUE=DATE:${dd(d)}`, `DTEND;VALUE=DATE:${dd(soma(d, 1))}`] : [`DTSTART:${hh(d, i)}`, `DTEND:${hh(d, i + (lem ? 15 : x.u))}`]), `SUMMARY:${esc(x.t)}`)
    if (x.n) l.push(`DESCRIPTION:${esc(x.n)}`); if (x.r?.length) l.push(`RRULE:FREQ=WEEKLY;BYDAY=${x.r.map(w => W[w]).join()}`, ...Object.keys(x.x || {}).filter(e => e >= d).map(e => `EXDATE:${hh(e, i)}`))
    for (const a of avisosDe({ ...x, lem, i })) l.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(x.t)}`, `TRIGGER:${i == null ? (cfg().manha - a >= 0 ? 'PT' + (cfg().manha - a) + 'M' : '-PT' + (a - cfg().manha) + 'M') : '-PT' + a + 'M'}`, 'END:VALARM'); l.push('END:VEVENT')
  }
  for (const [k, x] of S.todos('ev-')) poe(k, x); for (const [k, x] of S.todos('tar-')) poe(k, x, 1); l.push('END:VCALENDAR')
  const dobra = s => { const r = []; let a = '', b = 0; for (const c of s) { const t = new TextEncoder().encode(c).length; if (b + t > 73) { r.push(a); a = ' '; b = 1 } a += c; b += t } r.push(a); return r.join('\r\n') }
  return { n, txt: l.map(dobra).join('\r\n') + '\r\n' }
}
/* cartão na tela Eu */
export function cAvisos() {
  const tx = h('p', { style: { 'font-size': '15px', color: 'var(--prata)' } }), bs = h('div.pilha'), pa = h('select', { id: 'av-p', onchange: () => mudaCfg(c => { c.aviso = +pa.value }) }, [[-1, 'não avisar'], [0, 'na hora'], [5, '5 min antes'], [10, '10 min antes'], [15, '15 min antes'], [30, '30 min antes'], [60, '1 h antes']].map(([v, n]) => h('option', { value: v }, n))), ma = h('input', { id: 'av-m', type: 'time', onchange: () => { if (ma.value) mudaCfg(c => { c.manha = ma.value.split(':').reduce((a, b) => a * 60 + +b, 0) }) } })
  const cal = h('button.bt', { hidden: true }, 'Levar para outro calendário'); window.claude?.use?.('downloads').then(d => { if (!d) return; cal.hidden = false; cal.onclick = () => { const x = ics(); if (!x.n) return aviso('Ainda não há nada marcado para levar.'); d.save({ filename: 'mil-e-um-dias.ics', data: x.txt }).then(() => aviso(`${x.n} ${x.n === 1 ? 'item' : 'itens'} no arquivo. Abra no Outlook ou no celular.`)).catch(e => { if (e?.code && e.code !== 'declined') aviso('Não consegui salvar o arquivo aqui.') }) } }).catch(() => {})
  const c = cartao('e-avi', 'sino', 'Avisos no computador', tx, bs, h('div.duas', {}, h('label.campo', {}, 'Planos com hora', pa), h('label.campo', {}, 'Lembretes sem hora', ma)), cal); let ant = ''
  c.up = () => {
    pa.value = cfg().aviso; if (document.activeElement !== ma) ma.value = `${String(Math.floor(cfg().manha / 60)).padStart(2, '0')}:${String(cfg().manha % 60).padStart(2, '0')}`
    const e = noApp() ? perm.notifications || 'unavailable' : instalar === 'available' || instalar === 'installed' ? instalar : 'fora'; if (e === ant) return; ant = e
    const T = { granted: 'Ligados. Deixe esta aba aberta, mesmo com o navegador minimizado: o aviso sai na hora certa.', prompt: 'Falta só permitir os avisos neste computador.', denied: 'Os avisos estão bloqueados. Clique no cadeado ao lado do endereço, permita as notificações e recarregue a página.', unavailable: 'Os avisos ainda não responderam. Feche e abra o aplicativo.', available: 'Instale o painel como aplicativo para receber avisos do Windows, mesmo com ele minimizado.', installed: 'O aplicativo já está neste computador. Abra por ele para receber os avisos.', fora: 'Os avisos do Windows funcionam abrindo o painel no computador. No celular, use o botão abaixo para levar os planos ao calendário dele.' }
    tx.textContent = T[e]; const teste = h('button.bt', { onclick: () => desk.notification.show({ body: 'Funcionou! É assim que eu vou te avisar.' }).then(() => aviso('Mandei um aviso de teste')).catch(() => aviso('O navegador não deixou o aviso sair.')) }, 'Mandar um aviso de teste')
    bs.replaceChildren(...({ granted: [teste], prompt: [h('button.bt.forte', { onclick: pedir }, ic('sino'), 'Ligar os avisos')], denied: [], available: [h('button.bt.forte', { onclick: () => desk.install.request().then(r => { if (r === 'installed') { instalar = r; S.mexeu?.() } }).catch(() => {}) }, ic('pc'), 'Instalar no computador')], installed: desk?.install?.open ? [h('button.bt.forte', { onclick: () => desk.install.open().catch(() => {}) }, ic('pc'), 'Abrir o aplicativo')] : [] }[e] || []))
  }
  return c
}
