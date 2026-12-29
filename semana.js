/* Tela Semana: grade de 7 dias. Arraste para mudar o dia e a hora, puxe a borda de baixo para esticar, toque no vazio para criar. */
import { $, h, ic, S, cfg, dia, mudaDia, hoje, soma, dt, segunda, entre, DIA3, DIAS, MESES, hora, num, lim, planosDe, itensDe, aviso, agoraMin, novoId, janela, quando, rola, repete } from './base.js'
import { cartao } from './hoje.js'
import { editar as editarPlano } from './agenda.js'
export const corDe = q => { const [a, b] = { verde: ['#B4F03A', '#3FA63A'], 'prata-azul': ['#B9C2EE', '#5560B0'], 'prata-roxa': ['#D2B8F2', '#7A4FC4'], laranja: ['#FFB04A', '#C9541A'], azul: ['#5C9BFF', '#1E4FE0'], amarelo: ['#FFE04A', '#A87A0E'], vermelho: ['#FF6A55', '#D4202A'] }[q] || []; return a ? { '--c2': a, '--c3': b } : {} }
const PX = 48 /* altura de 1 hora */
let ini = segunda(hoje()), G, cols = [], rolo, recem = null, arr = null
const noDia = d => { const w = dt(d).getDay(); return `${w === 0 || w === 6 ? 'no' : 'na'} ${DIAS[w]}` }
const paraDia = d => { const w = dt(d).getDay(); return `para ${DIAS[w]}` }

export function montar(raiz) {
  G = h('div.sem-g'); rolo = h('div.sem-rol', { tabIndex: -1 }, G)
  G.append(h('div.sem-h.canto'))
  for (let i = 0; i < 7; i++) G.append(h('div.sem-h', {}, h('span'), h('b')))
  const hs = h('div.sem-hs', { style: { height: 24 * PX + 'px' } }); for (let i = 1; i < 24; i++) hs.append(h('span', { style: { top: i * PX + 'px' } }, i + 'h')); G.append(hs)
  for (let i = 0; i < 7; i++) { const c = h('div.sem-d', { style: { height: 24 * PX + 'px' }, onclick(e) { if (e.target !== c || arr) return; const m = Math.floor((e.clientY - c.getBoundingClientRect().top) / PX * 2) * 30; editarPlano(null, soma(ini, i), lim(m, 0, 1410)) } }); cols.push(c); G.append(c) }
  raiz.append(h('section.cartao.sem', { 'aria-label': 'Grade da semana' }, rolo), h('p.dica-t', {}, 'Toque num espaço vazio para criar. Arraste para mudar de lugar (no celular, segure um instante antes de puxar). Puxe a borda de baixo para mudar a duração.'))
  const qd = h('div.qd'), nm = h('div.numeros'), a = cartao('x', 'repete', 'Hábitos da semana', qd), b = cartao('x', 'luz', 'A semana em números', nm)
  const N = ['planos feitos', 'min de foco', 'páginas lidas', 'h de sono, média', 'copos, média', 'dias com humor bom'].map(t => { const s = h('span'); nm.append(h('div', {}, h('div.nume', {}, s), h('p', {}, t))); return s })
  a.up = () => {
    const hs = cfg().habitos, H = hoje(); qd.replaceChildren(h('span'), ...Array.from({ length: 7 }, (_, i) => h('span', {}, DIA3[dt(soma(ini, i)).getDay()][0].toUpperCase())))
    for (const x of hs) { qd.append(h('b', { style: { 'font-weight': 560 } }, x.n)); for (let i = 0; i < 7; i++) { const d = soma(ini, i), f = !!dia(d).hab?.[x.id]; qd.append(h('button', { disabled: d > H, 'aria-pressed': String(f), 'aria-label': `${x.n}, ${DIAS[dt(d).getDay()]}`, onclick: () => mudaDia(d, y => { y.hab ??= {}; if (f) delete y.hab[x.id]; else y.hab[x.id] = 1 }) })) } }
    if (!hs.length) qd.replaceChildren(h('p.vazio', { style: { 'grid-column': '1/-1' } }, 'Escolha seus hábitos na tela Eu.'))
    const ds = Array.from({ length: 7 }, (_, i) => soma(ini, i)), xs = ds.map(dia), pl = ds.flatMap(planosDe), sm = k => xs.reduce((s, x) => s + (x[k] || 0), 0), md = k => { const v = xs.map(x => x[k]).filter(Boolean); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : 0 }
    ;[pl.filter(p => p.feito).length + '/' + pl.length, sm('foco'), sm('lido'), num(md('sono'), 1), num(md('agua'), 1), xs.filter(x => x.humor >= 4).length].forEach((v, i) => rola(N[i], v))
  }
  raiz.append(h('div.g2', {}, a, b)); montar.baixo = a
}
export const titulo = () => { const a = dt(ini), b = dt(soma(ini, 6)), M = d => MESES[d.getMonth()].slice(0, 3); return a.getMonth() === b.getMonth() ? `${a.getDate()} a ${b.getDate()} ${M(b)}` : `${a.getDate()} ${M(a)} a ${b.getDate()} ${M(b)}` }
export const atual = () => ini === segunda(hoje())
export const andar = n => ir(n ? soma(ini, n * 7) : segunda(hoje()))
export const base = () => ini
export function irPara(d, i, k) { recem = k; if (segunda(d) !== ini) ir(segunda(d)); else up(); if (i != null) rolo.scrollTo({ top: Math.max(0, i / 60 * PX - 130), behavior: 'smooth' }) }
function ir(s) { const lado = s > ini ? 1 : -1; if (s === ini) return; ini = s; up(); for (const c of cols) c.animate([{ opacity: 0, transform: `translateX(${lado * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1)' }) }
export function chegou() { rolo.scrollTop = lim(agoraMin() / 60 * PX - 150, 0, 9999); const i = entre(ini, hoje()); if (innerWidth < 900 && i > 0 && i < 7) rolo.scrollLeft = Math.max(0, (i - .15) * 112) }

/* planos na mesma hora dividem a largura da coluna */
function encaixa(ps) {
  let grupo = [], fim = -1; const fecha = () => { const n = Math.max(0, ...grupo.map(p => p.c + 1)); grupo.forEach(p => { p.n = n }); grupo = [] }
  for (const p of ps) { if (p.i >= fim) { fecha(); fim = -1 } let c = 0; while (grupo.some(q => q.c === c && q.i + Math.max(q.u, 25) > p.i)) c++; p.c = c; grupo.push(p); fim = Math.max(fim, p.i + Math.max(p.u, 25)) }
  fecha(); return ps
}
export function up() {
  if (arr) return
  const foco = document.activeElement?.dataset?.pk
  cols.forEach((c, i) => {
    const d = soma(ini, i), hd = G.children[i + 1], H = d === hoje()
    hd.children[0].textContent = DIA3[dt(d).getDay()]; hd.children[1].textContent = dt(d).getDate(); hd.classList.toggle('hj', H); c.classList.toggle('hj', H)
    c.replaceChildren(...(H ? [h('div.agr', { style: { top: agoraMin() / 60 * PX + 'px' } })] : []), ...encaixa(itensDe(d).filter(p => p.i != null)).map(p => {
      const alt = Math.max(p.u / 60 * PX - 2, 21), w = 100 / p.n
      const e = h('button.pl' + (p.lem ? '.lem' : '') + (p.r?.length ? '.rep' : '') + (p.feito ? '.feito' : '') + (alt < 36 ? '.curto' : '') + (recem === p.k ? '.cai' : ''), { style: { top: p.i / 60 * PX + 1 + 'px', height: alt + 'px', ...(p.q ? corDe(p.q) : {}), left: `calc(${p.c * w}% + 2px)`, width: `calc(${w}% - 5px)` }, 'data-pk': p.k + d, 'aria-label': `${p.t}, ${DIAS[dt(d).getDay()]}, ${hora(p.i)}. Abrir para editar`, onclick: () => { if (!e._mexeu) editarPlano(p.k, d) } }, h('b', {}, p.t), h('span', {}, hora(p.i)), !p.lem && h('div.alca'))
      pegar(e, p, i); return e
    }))
  })
  recem = null; if (foco) G.querySelector(`[data-pk="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true })
  montar.baixo.up()
}

function pegar(e, p, col) {
  e.addEventListener('pointerdown', ev => {
    if (ev.button) return
    e._mexeu = false
    const estica = ev.target.classList.contains('alca'), toque = ev.pointerType === 'touch', x0 = ev.clientX, y0 = ev.clientY
    let vivo = false, t = 0, cl = null, vaga = null, novo = { c: col, i: p.i, u: p.u }, ux = x0, uy = y0, incl = 0, rolar = 0
    const cx = e.getBoundingClientRect(), dy0 = y0 - cx.top
    const trava = m => m.preventDefault()
    const comeca = () => {
      vivo = true; arr = p; e._mexeu = true; e.setPointerCapture(ev.pointerId); navigator.vibrate?.(12); addEventListener('touchmove', trava, { passive: false })
      vaga = h('div.vaga'); if (!estica) { cl = e.cloneNode(true); cl.classList.add('voa'); cl.removeAttribute('data-pk'); cl.style.cssText = `position:fixed;z-index:50;left:${cx.left}px;top:${cx.top}px;width:${cx.width}px;height:${cx.height}px`; document.body.append(cl); e.style.opacity = .22 }
      else e.classList.add('voa')
      quadro()
    }
    const calc = () => {
      if (estica) { novo.u = lim(Math.round((p.u + (uy - y0 + rolo.scrollTop - s0) / PX * 60) / 15) * 15, 15, 1440 - p.i); e.style.height = Math.max(21, novo.u / 60 * PX - 2) + 'px'; e.children[1].textContent = `${hora(p.i)} a ${hora(p.i + novo.u)}`; e.classList.remove('curto'); return }
      let c = cols.findIndex(k => { const b = k.getBoundingClientRect(); return ux >= b.left && ux < b.right }); if (c < 0) c = novo.c
      const top = cols[c].getBoundingClientRect().top; novo.c = c; novo.i = lim(Math.round((uy - dy0 - top) / PX * 4) * 15, 0, 1440 - p.u)
      if (vaga.parentNode !== cols[c]) cols[c].append(vaga)
      vaga.style.cssText = `left:2px;right:3px;top:${novo.i / 60 * PX + 1}px;height:${Math.max(21, p.u / 60 * PX - 2)}px`; vaga.textContent = hora(novo.i); if (cl) cl.children[1].textContent = hora(novo.i)
    }
    const s0 = rolo.scrollTop; let xa = x0
    const quadro = () => {
      if (!vivo) return
      const b = rolo.getBoundingClientRect(), v = uy < b.top + 74 ? -7 : uy > b.bottom - 34 ? 7 : 0, vx = innerWidth < 900 ? (ux < b.left + 62 ? -5 : ux > b.right - 26 ? 5 : 0) : 0
      if (v) rolo.scrollTop += v; if (vx && !estica) rolo.scrollLeft += vx
      incl += (lim((ux - xa) * .7, -9, 9) - incl) * .16; xa += (ux - xa) * .3
      if (cl) cl.style.transform = `translate(${ux - x0}px,${uy - y0}px) rotate(${incl}deg) scale(1.03)`
      calc(); rolar = requestAnimationFrame(quadro)
    }
    const mv = m => { ux = m.clientX; uy = m.clientY; if (!vivo) { if (Math.hypot(ux - x0, uy - y0) > (toque ? 9 : 4)) { if (toque) acaba(); else comeca() } } }
    const acaba = m => {
      clearTimeout(t); removeEventListener('pointermove', mv); removeEventListener('pointerup', acaba); removeEventListener('pointercancel', cancela); removeEventListener('touchmove', trava); cancelAnimationFrame(rolar)
      if (!vivo) return
      vivo = false; arr = null; cl?.remove(); vaga.remove(); e.style.opacity = ''; setTimeout(() => { e._mexeu = false }, 60)
      const d0 = soma(ini, col), d1 = soma(ini, novo.c)
      if (m?.type !== 'pointerup' || d0 === d1 && novo.i === p.i && novo.u === p.u) return up()
      let k = p.k
      const desfaz = S.lote(() => {
        if (p.lem) { S.muda(p.k, {}, x => { x.d = d1; x.h = novo.i; x.ed = Date.now() }); return }
        const muda = x => { x.ed = Date.now(); x.d = d1; x.i = novo.i; x.u = novo.u; if (x.f?.[d0] && d0 !== d1) { delete x.f[d0]; x.f[d1] = 1 } }
        if (p.r?.length) { /* repetido: muda só este dia, o resto continua */ S.muda(p.k, {}, x => { x.x ??= {}; x.x[d0] = 1 }); k = 'ev-' + novoId(); S.set(k, { t: p.t, d: d1, i: novo.i, u: novo.u, ed: Date.now(), ...(p.q ? { q: p.q } : {}), ...(p.l ? { l: p.l } : {}), ...(p.n ? { n: p.n } : {}), ...(p.feito ? { f: { [d1]: 1 } } : {}) }) } else S.muda(p.k, {}, muda)
      })
      recem = k; aviso(novo.u !== p.u ? `${p.t} agora vai até ${hora(novo.i + novo.u)}` : `Mudou ${paraDia(d1)}, ${hora(novo.i)}${p.r?.length ? ' (só este dia)' : ''}`, desfaz); up()
    }
    const cancela = () => acaba()
    addEventListener('pointermove', mv); addEventListener('pointerup', acaba); addEventListener('pointercancel', cancela)
    if (toque) t = setTimeout(comeca, 260)
  })
  e.addEventListener('contextmenu', m => m.preventDefault())
  e.addEventListener('dragstart', m => m.preventDefault())
}

