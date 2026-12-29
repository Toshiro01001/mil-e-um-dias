/* Tela Mapas: bolhas presas ao centro por molas. Tocar numa bolha abre o mapa mental dela. */
import { $, h, svg, ic, S, cfg, mudaCfg, lim, calmo, novoId, aviso, janela, confirmar } from './base.js'
import { anoFoco } from './hoje.js'
let palco, mundo, fios, barra, acoes, dica, tit, volta, aberto = null, sel = null, nos = [], raf = 0, cam = { x: 0, y: 0, z: 1 }, alvo = null, assin = '', visivel = false, ultimo = null
const larg = () => innerWidth < 768
const empe = () => larg() && innerHeight > innerWidth /* celular em pé: centro em cima, ramos descendo */

export function montar(raiz) {
  palco = h('div.palco'); fios = svg('svg', { 'aria-hidden': 'true' }); mundo = h('div.mundo'); mundo.append(fios); palco.append(mundo)
  tit = h('h1'); volta = h('button.bt', { onclick: () => abrir(null) }, ic('esq'), 'Todos'); dica = h('p.frase', { style: { 'font-size': '16px' } })
  barra = h('div.barra-m', {}, volta, tit, h('button.bt', { id: 'novo-mapa', onclick: novoMapa }, ic('mais'), 'Novo mapa'), dica)
  acoes = h('div.acoes', { hidden: true }, h('button.bt', { onclick: () => ramo(sel) }, ic('mais'), 'Ramo'), h('button.bt', { onclick: () => renomear(sel) }, ic('lapis'), 'Nome'), h('button.bt', { onclick: () => tirar(sel) }, ic('lixo'), 'Apagar'))
  const z = f => { alvo = { ...(alvo || cam), z: lim((alvo || cam).z * f, .35, 2.4) }; anda() }
  raiz.append(palco, barra, acoes, h('div.zoom', {}, h('button.bt-ico', { 'aria-label': 'Afastar', onclick: () => z(1 / 1.25) }, ic('menos')), h('button.bt-ico', { 'aria-label': 'Caber na tela', onclick: caber }, ic('ajustar')), h('button.bt-ico', { 'aria-label': 'Aproximar', onclick: () => z(1.25) }, ic('mais'))))
  gestos(); addEventListener('resize', () => { if (visivel && !palco.querySelector('input')) { assin = ''; up(); caber() } })
}
/* ---- física ---- */
function anda() { raf ||= requestAnimationFrame(quadro) }
function quadro() {
  raf = 0; if (!visivel) return
  let mexe = false; const duro = calmo.matches
  if (alvo) { for (const k of ['x', 'y', 'z']) cam[k] += (alvo[k] - cam[k]) * (duro ? 1 : .16); if (Math.abs(alvo.x - cam.x) + Math.abs(alvo.y - cam.y) < .4 && Math.abs(alvo.z - cam.z) < .002) { cam = { ...alvo }; alvo = null } else mexe = true }
  mundo.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.z})`
  const t = performance.now()
  for (const n of nos) {
    if (n.preso) { mexe = true } else if (t < n.nasce) { mexe = true; continue }
    else {
      /* a mola puxa para o lugar; quem é filho também sente o movimento do pai */
      const px = n.pai ? n.pai.x - n.pai.tx : 0, py = n.pai ? n.pai.y - n.pai.ty : 0, f = n.pai?.preso || aberto ? .5 : .16
      const ax = n.tx + px * f, ay = n.ty + py * f
      if (duro) { n.x = n.tx; n.y = n.ty } else { n.vx = (n.vx + (ax - n.x) * .085) * .8; n.vy = (n.vy + (ay - n.y) * .085) * .8; n.x += n.vx; n.y += n.vy }
      n.e += (1 - n.e) * (duro ? 1 : .15)
      if (Math.abs(n.vx) + Math.abs(n.vy) > .03 || Math.abs(ax - n.x) + Math.abs(ay - n.y) > .3 || n.e < .995) mexe = true; else { n.x = ax; n.y = ay; n.e = 1; n.vx = n.vy = 0 }
    }
    n.el.style.transform = `translate(${n.x}px,${n.y}px) scale(${n.e})`; n.el.style.opacity = Math.min(1, n.e * 1.4)
    if (n.fio) n.fio.setAttribute('d', caminho(n))
  }
  if (mexe) anda()
}
function caminho(n) {
  const p = n.pai, dx = n.x - p.x, dy = n.y - p.y
  if (!aberto) { const d = Math.hypot(dx, dy) || 1, a = 100 / d, b = 1 - 68 / d; return b > a ? `M${p.x + dx * a} ${p.y + dy * a} L${p.x + dx * b} ${p.y + dy * b}` : 'M0 0' }
  if (!p.pai && empe()) return `M${p.x - 62} ${p.y + 52} C${p.x - 66} ${n.y - 10} ${n.x - 26} ${n.y} ${n.x} ${n.y}`
  const x0 = p.x + n.lado * p.w, xm = (x0 + n.x) / 2; return `M${x0} ${p.y} C${xm} ${p.y} ${xm} ${n.y} ${n.x} ${n.y}`
}
/* ---- montar a cena ---- */
const lista = () => S.todos('mapa-').sort((a, b) => (a[1].o || 0) - (b[1].o || 0))
function cena(origem) {
  for (const n of nos) { const e = n.el; e.style.transition = 'opacity .22s'; e.style.opacity = 0; e.style.pointerEvents = 'none'; setTimeout(() => e.remove(), 240) }
  const antigos = new Map(nos.map(n => [n.id, n])); fios.replaceChildren(); nos = []; const t = performance.now(), o = origem || { x: 0, y: 0 }
  const nova = (id, el, pai, extra = {}) => { const v = !origem && antigos.get(id), n = { id, el, pai, x: v ? v.x : o.x * (pai ? 1 : 1), y: v ? v.y : o.y, vx: 0, vy: 0, tx: 0, ty: 0, e: v ? 1 : .12, w: 0, nasce: v ? 0 : t + (pai ? 90 + nos.length * 42 : 0), ...extra }; if (pai) { n.fio = svg('path', { class: aberto ? '' : 'tr' }); fios.append(n.fio) } nos.push(n); el.style.transform = `translate(${n.x}px,${n.y}px) scale(${n.e})`; el.style.opacity = v ? 1 : 0; mundo.append(el); if (v) { v.el.remove() } return n }
  const bola = (b, s, fn, nome) => h('button.bola', { 'aria-label': nome, onclick: e => { if (!e.currentTarget._arrastou) fn(e) } }, h('b', {}, b), h('small', {}, s))
  if (!aberto) {
    const c = nova('c', h('div.no.centro', {}, bola(cfg().centro || `Foco ${anoFoco()}`, 'tocar para mudar', nomeCentro, 'Mudar o nome do centro')))
    for (const [k, m] of lista()) { const q = (m.nos || []).length, el = h('div.no', {}, orbita(q), bola(m.t, q ? `${q} ${q === 1 ? 'ramo' : 'ramos'}` : 'começar', () => abrir(k), `Abrir o mapa ${m.t}`)); const n = nova(k, el, c); arrasta(n) }
  } else {
    const m = S.get(aberto); if (!m) { aberto = null; return cena() }
    const c = nova(aberto, h('div.no.centro', {}, bola(m.t, 'tocar para mudar', () => nomeMapa(aberto), 'Mudar o nome do mapa')), null, { w: 84 })
    c.mais = botaoMais(null, c.el, 1); const ids = { [aberto]: c }, todos = m.nos || []
    let fila = todos.filter(x => !x.p).map((x, i) => [x, c, empe() ? 1 : x.l ?? (i % 2 ? -1 : 1), 1])
    while (fila.length) { const [x, p, l, nv] = fila.shift(); const b = h('button.ramo', { 'data-id': x.id, onclick: e => { if (!e.currentTarget._arrastou) escolher(x.id) }, ondblclick: () => renomear(x.id), onkeydown: e => tecla(e, x.id) }, x.t), el = h('div.no' + (l < 0 ? '.esq' : '') + (nv > 1 ? '.n2' : '') + (sel === x.id ? '.sel' : ''), {}, b); const n = nova(x.id, el, p, { lado: l, nv }); n.mais = botaoMais(x.id, el, l); ids[x.id] = n; fila.push(...todos.filter(y => y.p === x.id).map(y => [y, n, l, nv + 1])) }
  }
  posicoes(); anda()
}
function orbita(q) { const o = h('div.orb', { 'aria-hidden': 'true' }), n = lim(q || 3, 3, 12); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; o.append(h('i', { style: { left: Math.cos(a) * 82 + 'px', top: Math.sin(a) * 82 + 'px' } })) } return o }
function botaoMais(id, el, l) { const b = h('button.mais', { 'aria-label': 'Novo ramo aqui', onclick: () => ramo(id) }, h('i', {}, ic('mais'))); el.append(b); b._l = l; return b }
function posicoes() {
  if (!aberto) {
    const f = nos.slice(1), n = f.length, em = innerHeight > innerWidth, rx = em ? Math.min(225, 165 + n * 6) : 300 + n * 8, ry = em ? 285 + n * 8 : 218 + n * 4
    f.forEach((b, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2; b.tx = Math.cos(a) * rx; b.ty = Math.sin(a) * ry }); return
  }
  const c = nos[0], M = empe() ? 50 : 56, alto = n => { const fs = nos.filter(x => x.pai === n); n.fs = fs; n.w = n === c ? 84 : n.el.firstChild.offsetWidth; return n.alt = fs.length ? Math.max(M, fs.reduce((s, x) => s + alto(x), 0)) : M }
  alto(c); c.tx = c.ty = 0; c.mais.style.cssText = 'left:-22px;top:78px'
  const poe = (n, x, topo) => { n.tx = x; n.ty = topo + n.alt / 2; n.mais.style.left = n.lado > 0 ? n.w - 3 + 'px' : -n.w - 41 + 'px'; let t = topo + (n.alt - n.fs.reduce((s, f) => s + f.alt, 0)) / 2; for (const f of n.fs) { poe(f, x + n.lado * (n.w + 62), t); t += f.alt } }
  if (empe()) { let t = 142; for (const f of c.fs) { poe(f, -26, t); t += f.alt } return }
  for (const l of [1, -1]) { const fs = c.fs.filter(f => f.lado === l), h = fs.reduce((s, f) => s + f.alt, 0); let t = -h / 2; for (const f of fs) { poe(f, l * 150, t); t += f.alt } }
}
function caber(ja) {
  let x0 = -110, x1 = 110, y0 = -110, y1 = 110
  for (const n of nos) { const r = aberto ? [n.lado > 0 ? 0 : n.w + 44, n.lado > 0 ? n.w + 44 : 0, 28] : [86, 86, 90]; if (!n.pai) continue; x0 = Math.min(x0, n.tx - r[0]); x1 = Math.max(x1, n.tx + r[1]); y0 = Math.min(y0, n.ty - r[2]); y1 = Math.max(y1, n.ty + r[2]) }
  const topo = larg() ? 128 : 146, pe = larg() ? 134 : 112, W = innerWidth - 28, H = innerHeight - topo - pe, pe2 = aberto && empe(), z = lim(Math.min(W / (x1 - x0), H / (y1 - y0)), pe2 ? .82 : .35, 1.12)
  alvo = { z, x: -(x0 + x1) / 2 * z, y: -(y0 + y1) / 2 * z + (topo - pe) / 2 }; if (pe2 && (y1 - y0) * z > H) alvo.y = topo - innerHeight / 2 - y0 * z; document.documentElement.style.setProperty('--ry', innerHeight / 2 + alvo.y + 'px'); if (ja === true) { cam = { ...alvo }; alvo = null } anda()
}
/* ---- mudar de cena: a bolha tocada vira o centro ---- */
function abrir(k) {
  const de = nos.find(n => n.id === k), o = de ? { x: de.x, y: de.y } : null
  aberto = k; sel = null; assin = ''; up(o || { x: 0, y: 0 }); if (o) nos[0].e = .74; caber(); $('#v-mapas').querySelector('.centro .bola')?.focus({ preventScroll: true })
}
export function up(origem) {
  if (!visivel) return
  const a = JSON.stringify(aberto ? [S.get(aberto), 1] : [lista(), cfg().centro])
  if (a !== assin && !palco.querySelector('input')) { const n = nos.length; assin = a; cena(origem); if (n !== nos.length) caber() }
  tit.textContent = aberto ? S.get(aberto)?.t || '' : 'Mapas'; volta.hidden = !aberto; $('#novo-mapa').hidden = !!aberto
  const vaz = aberto ? !(S.get(aberto)?.nos || []).length : !lista().length
  dica.textContent = aberto ? (vaz ? 'Toque no + embaixo do centro para criar o primeiro ramo.' : larg() ? 'Toque num ramo para mudar.' : 'Enter cria outro ao lado, Tab cria um dentro, F2 muda o nome.') : vaz ? 'Crie o primeiro mapa: viagem, treino, dinheiro, um projeto.' : 'Toque numa bolha para entrar. Pode puxar à vontade.'
  acoes.hidden = !(aberto && sel)
}
export function chegou() { visivel = true; document.body.classList.add('em-mapas'); assin = ''; nos.forEach(n => n.el.remove()); nos = []; up({ x: 0, y: 0 }); caber(true) }
export function saiu() { visivel = false; document.body.classList.remove('em-mapas'); cancelAnimationFrame(raf); raf = 0 }

/* ---- editar ---- */
const nomeCentro = () => pergunta('O que fica no centro?', cfg().centro || `Foco ${anoFoco()}`, v => mudaCfg(c => { c.centro = v }))
const nomeMapa = k => pergunta('Nome do mapa', S.get(k).t, v => S.muda(k, {}, m => { m.t = v }), () => confirmar('Apagar o mapa?', 'O mapa some com todos os ramos. Dá para desfazer logo depois.', 'Apagar', () => { const d = S.lote(() => S.del(k)); abrir(null); aviso('Mapa apagado', d) }))
const novoMapa = () => { if (lista().length >= 10) return aviso('O máximo são 10 mapas. Apague um para abrir espaço.'); pergunta('Novo mapa', '', v => { const k = 'mapa-' + novoId(); S.set(k, { t: v, o: Date.now(), nos: [] }); abrir(k) }) }
function pergunta(t, valor, fn, apagar) {
  const i = h('input', { id: 'perg', value: valor, maxLength: 36, 'aria-label': t }), ok = e => { e?.preventDefault(); const v = i.value.trim(); if (!v) return i.focus(); j.close(); fn(v) }
  const j = janela(t, h('form.form', { onsubmit: ok }, i, h('div.linha', {}, apagar && h('button.bt', { onclick() { j.close(); apagar() } }, ic('lixo'), 'Apagar'), h('button.bt.forte', { style: { 'margin-left': 'auto' }, onclick: ok }, 'Salvar')))); i.select()
}
function escolher(id) { sel = sel === id ? null : id; for (const n of nos) n.el.classList.toggle('sel', n.id === sel); acoes.hidden = !sel; mostra(sel) }
/* se o ramo ficou atrás das barras, o mapa anda até ele aparecer */
function mostra(id) { const n = nos.find(x => x.id === id); if (!n) return; const c = alvo || cam, y = innerHeight / 2 + c.y + n.ty * c.z, x = innerWidth / 2 + c.x + (n.tx + n.lado * n.w / 2) * c.z, m = n.w / 2 * c.z + 50, dy = y > innerHeight - 160 ? innerHeight - 190 - y : y < 150 ? 170 - y : 0, dx = x + m > innerWidth ? innerWidth - m - x : x - m < 0 ? m - x : 0; if (dx || dy) { alvo = { ...c, x: c.x + dx, y: c.y + dy }; anda() } }
const ordem = () => S.get(aberto).nos || []
function ramo(pai, depoisDe) {
  const id = novoId(); S.muda(aberto, {}, m => { m.nos ??= []; const nv = { id, t: 'novo ramo' }; if (pai) nv.p = pai; else { const e = m.nos.filter(x => !x.p), d = e.filter(x => (x.l ?? 1) > 0).length; nv.l = depoisDe ? m.nos.find(x => x.id === depoisDe)?.l ?? 1 : d <= e.length - d ? 1 : -1 } const i = depoisDe ? m.nos.findIndex(x => x.id === depoisDe) + 1 : m.nos.length; m.nos.splice(i, 0, nv) })
  sel = id; const p = nos.find(n => n.id === (pai || aberto)); up(); const n = nos.find(x => x.id === id); if (n && p) { n.x = p.x; n.y = p.y; n.nasce = 0 } renomear(id, true)
}
function renomear(id, novo) {
  const n = nos.find(x => x.id === id); if (!n) return
  const b = n.el.firstChild, at = ordem().find(x => x.id === id)?.t || '', i = h('input', { id: 'ramo-nome', value: novo ? '' : at, placeholder: 'novo ramo', 'aria-label': 'Nome do ramo', maxLength: 42 }), w = () => { i.style.width = Math.max(9, i.value.length + 2) + 'ch' }
  setTimeout(() => mostra(id), 40)
  const cx = h('div.ramo', {}, i); w(); b.replaceWith(cx); i.focus(); i.select(); let fim = false
  const fecha = (seg, volta) => { if (fim) return; fim = true; const v = i.value.trim(); cx.replaceWith(b); if (!v && novo) S.muda(aberto, {}, m => { m.nos = m.nos.filter(x => x.id !== id) }); else if (v && v !== at) S.muda(aberto, {}, m => { m.nos.find(x => x.id === id).t = v }); if (!v && novo) sel = null; up(); if (v || !novo) { if (seg === 'irmao') return ramo(ordem().find(x => x.id === id)?.p, id); if (seg === 'filho') return ramo(id) } if (volta) palco.querySelector(`[data-id="${id}"]`)?.focus() }
  i.addEventListener('input', () => { w(); posicoes(); anda() }); i.addEventListener('blur', () => fecha())
  i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); fecha(i.value.trim() ? 'irmao' : '', 1) } else if (e.key === 'Tab' && !e.shiftKey && i.value.trim()) { e.preventDefault(); fecha('filho') } else if (e.key === 'Escape') fecha('', 1) })
  posicoes(); anda()
}
function tirar(id) { if (!id) return; const fora = new Set([id]); let q; do { q = fora.size; for (const x of ordem()) if (fora.has(x.p)) fora.add(x.id) } while (q !== fora.size); const d = S.lote(() => S.muda(aberto, {}, m => { m.nos = m.nos.filter(x => !fora.has(x.id)) })); sel = null; up(); aviso(fora.size > 1 ? `${fora.size} ramos apagados` : 'Ramo apagado', d) }
function tecla(e, id) { if (e.key === 'Enter' && sel === id) { e.preventDefault(); ramo(ordem().find(x => x.id === id)?.p, id) } else if (e.key === 'Tab' && !e.shiftKey && sel === id) { e.preventDefault(); ramo(id) } else if (e.key === 'F2') renomear(id); else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); tirar(id) } else if (e.key === 'Escape') escolher(sel) }

/* ---- arrastar bolha, mover o mapa, zoom com roda e pinça ---- */
function arrasta(n) {
  const b = n.el.querySelector('.bola')
  b.addEventListener('pointerdown', e => {
    if (e.button) return; e.stopPropagation(); b._arrastou = false; const x0 = e.clientX, y0 = e.clientY, nx = n.x, ny = n.y; let lx = x0, ly = y0
    const mv = m => { const dx = m.clientX - x0, dy = m.clientY - y0; if (!n.preso && Math.hypot(dx, dy) < 6) return; if (!n.preso) { n.preso = b._arrastou = true; n.el.classList.add('pega') } n.vx = m.clientX - lx; n.vy = m.clientY - ly; lx = m.clientX; ly = m.clientY; n.x = nx + dx / cam.z; n.y = ny + dy / cam.z; for (const o of nos) { if (o === n || o.preso) continue; const ax = o.x - n.x, ay = o.y - n.y, d = Math.hypot(ax, ay) || 1, min = o.pai ? 142 : 166; if (d < min) { o.vx += ax / d * (min - d) * .16; o.vy += ay / d * (min - d) * .16 } } anda() }
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); n.preso = false; n.el.classList.remove('pega'); anda(); setTimeout(() => { b._arrastou = false }, 40) }
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  })
}
function gestos() {
  const pts = new Map(); let base = null
  const rel = (x, y) => [x - innerWidth / 2, y - palco.clientHeight / 2]
  const zoomEm = (x, y, z) => { z = lim(z, .35, 2.4); const [a, b] = rel(x, y); cam.x = a - (a - cam.x) * z / cam.z; cam.y = b - (b - cam.y) * z / cam.z; cam.z = z; alvo = null; anda() }
  palco.addEventListener('pointerdown', e => { if (e.target.closest('button,input')) { if (e.pointerType !== 'touch') return } pts.set(e.pointerId, [e.clientX, e.clientY]); base = null; if (e.target === palco && sel) escolher(sel) })
  addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return
    if (pts.size === 1) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (nos.some(n => n.preso)) return; if (!base && Math.hypot(dx, dy) < 5) return; if (!base) { base = 1; palco.classList.add('pan') } cam.x += dx; cam.y += dy; alvo = null; pts.set(e.pointerId, [e.clientX, e.clientY]); anda() }
    else { pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (base?.d) zoomEm((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, base.z * d / base.d); else base = { d, z: cam.z } }
  })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { pts.delete(e.pointerId); base = null; palco.classList.remove('pan') })
  palco.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) zoomEm(e.clientX, e.clientY, cam.z * Math.exp(-lim(e.deltaY, -60, 60) * .0032)); else { cam.x -= e.deltaX; alvo = null; anda() } }, { passive: false })
}
