/* Liga tudo: telas, dock, luz, relógio, modo exemplo. */
import { $, $$, h, ic, S, cfg, abrirLocal, ligarConta, DIA3, MESES, lim, calmo, janela, hoje } from './base.js'
import * as Hoje from './hoje.js'
import * as Agenda from './agenda.js'
import * as Avisos from './lembretes.js'
import * as Treino from './treino.js'
import * as Ano from './ano.js'
import * as Mapas from './mapas.js'
import * as Notas from './notas.js'
import * as Eu from './eu.js'
import { dados } from './exemplo.js'
import { portao } from './cofre.js'
import { trancado } from './base.js'
/* com senha, nada do painel é montado antes de destrancar */
if (trancado()) await portao()


/* cada tela tem o seu lugar para a mesma luz: x, y do clarão, tamanho e altura do risco */
const T = { hoje: [Hoje, 'Hoje', [-24, 20, 1, '64px']], semana: [Agenda, 'Agenda', [26, 10, .95, '64px']], treino: [Treino, 'Treino', [22, 32, 1.02, '64px']], ano: [Ano, 'Ano', [-16, 26, 1.05, '64px']], mapas: [Mapas, 'Mapas', [0, 50, 1.05, '50vh']], notas: [Notas, 'Notas', [30, 28, .9, '64px']], eu: [Eu, 'Eu', [-30, 34, 1, '64px']] }
let tela = null; const prontas = new Set()

/* Rise & Settle (GetLayers): as letras sobem e assentam numa mola de tensão 220 e atrito 22 */
const MOLA = (() => { let x = 0, v = 0; const p = [0], q = 1 / 240; for (let i = 1; i <= 168; i++) { v += (220 * (1 - x) - 22 * v) * q; x += v * q; if (i % 7 === 0) p.push(+x.toFixed(4)) } p[p.length - 1] = 1; return `linear(${p.join()})` })()
function subir(el) {
  if (!el || calmo.matches || !CSS.supports('transition-timing-function', 'linear(0,1)')) return
  if (el.children.length) return void el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: MOLA })
  const t = el.textContent; el.setAttribute('aria-label', t)
  const ls = [...t].map(c => h('span', { 'aria-hidden': 'true', style: { display: 'inline-block', 'white-space': 'pre' } }, c)); el.replaceChildren(...ls)
  const an = ls.map((l, i) => l.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: i * 30, easing: MOLA, fill: 'backwards' }))
  an.at(-1)?.finished.then(() => { if (el.firstElementChild === ls[0]) el.textContent = t; el.removeAttribute('aria-label') }).catch(() => {})
}
function entrar(sec) { if (calmo.matches) return; $$('.cartao', sec).filter(c => !c.closest('.exs')).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(26px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: Math.min(i, 12) * 32, easing: MOLA, fill: 'backwards' })); subir($('.cab h1,.barra-m h1', sec)) }

function mostrar(id, primeira) {
  if (!T[id]) id = 'hoje'; if (id === tela) return
  if (tela) { T[tela][0].saiu?.(); $('#v-' + tela).hidden = true }
  tela = id; document.body.dataset.tela = id; const [m, , [x, y, z, r]] = T[id], sec = $('#v-' + id), st = document.documentElement.style
  sec.hidden = false; if (!prontas.has(id)) { prontas.add(id); m.montar(sec) }
  st.setProperty('--lx', x); st.setProperty('--ly', y); st.setProperty('--lz', z); st.setProperty('--ry', r)
  for (const b of $('#dock').children) if (b.dataset.t === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current')
  if (!primeira) scrollTo(0, 0); if (id !== 'mapas') m.up(); m.chegou?.(); entrar(sec); document.title = id === 'hoje' ? 'Mil e Um Dias' : `${T[id][1]}, Mil e Um Dias`
}

/* dock */
const dock = $('#dock')
for (const [id, [, n]] of Object.entries(T)) dock.append(h('button', { 'data-t': id, 'aria-label': n, onclick: () => { if (location.hash.slice(1) !== id) location.hash = id; mostrar(id) } }, ic(id), h('span', {}, n)))
if (matchMedia('(hover:hover) and (min-width:768px)').matches && !calmo.matches) {
  /* como na Floating Dock: massa 0,1, rigidez 150, atrito 12, alcance de 150 px */
  const bs = [...dock.children], k = bs.map(() => 1), v = bs.map(() => 0); let mx = Infinity, raf = 0, ant = 0
  const q = t => { raf = 0; const dt = Math.min(.03, (t - ant) / 1000 || .016); ant = t; let mexe = false; const cs = bs.map(b => { const r = b.getBoundingClientRect(); return r.left + r.width / 2 }); bs.forEach((b, i) => { const a = 1 + .5 * Math.max(0, 1 - Math.abs(mx - cs[i]) / 150); for (let s = 0; s < 4; s++) { v[i] += ((150 * (a - k[i]) - 12 * v[i]) / .1) * dt / 4 * .1 * 6; v[i] *= .94; k[i] += v[i] * dt / 4 } if (Math.abs(a - k[i]) > .002 || Math.abs(v[i]) > .01) mexe = true; else k[i] = a; b.style.setProperty('--k', k[i].toFixed(3)) }); if (mexe) raf = requestAnimationFrame(q) }
  const vai = () => { if (!raf) { ant = performance.now(); raf = requestAnimationFrame(q) } }
  dock.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mx = e.clientX; vai() } }); dock.addEventListener('pointerleave', () => { mx = Infinity; vai() })
}
/* a luz segue o ponteiro dentro do cartão em que ele está */
if (matchMedia('(hover:hover)').matches) $('#telas').addEventListener('pointermove', e => { const c = e.target.closest?.('.cartao'); if (!c) return; const b = c.getBoundingClientRect(); c.style.setProperty('--px', e.clientX - b.left + 'px'); c.style.setProperty('--py', e.clientY - b.top + 'px') }, { passive: true })
/* rolando a página, o risco some: nenhuma letra passa por cima dele */
let rop = 1; addEventListener('scroll', () => { const o = scrollY > 24 ? 0 : 1; if (o !== rop) { rop = o; document.documentElement.style.setProperty('--rop', o) } }, { passive: true })
$('#mais').onclick = () => Agenda.anotar()
/* teclas 1 a 7 trocam de tela, N anota */
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,dialog')) return; if (e.key === 'n' || e.key === 'N') { e.preventDefault(); return Agenda.anotar() } const id = Object.keys(T)[+e.key - 1]; if (id) location.hash = id })
addEventListener('hashchange', () => mostrar(location.hash.slice(1)))

$('#relogio').onclick = () => { const l = Eu.luzes(), f = () => { if (l.isConnected) l.up() }; S.ouvir(f); janela('A sua luz', l) }
function relogio() { const d = new Date(); $('#hora').textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); $('#data').textContent = `${DIA3[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}` }
let ultDia = hoje(); relogio(); setInterval(() => { relogio(); if (ultDia !== hoje()) ultDia = hoje(); if (!document.hidden) atualiza() }, 20000)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { relogio(); atualiza() } })

/* faixa do exemplo */
const faixa = $('#faixa'), comecar = h('button.bt.forte', { onclick: () => {
  const n = h('input', { id: 'ini-nome', maxLength: 40, autocomplete: 'given-name' }), hb = ['Mexer o corpo', 'Ler', 'Beber água', 'Dormir cedo', 'Estudar', 'Planejar amanhã'], on = new Set()
  const g = h('div.linha', { role: 'group', 'aria-label': 'Hábitos', style: { gap: '8px' } }, hb.map(x => { const b = h('button.bt', { 'aria-pressed': 'false', onclick() { on.has(x) ? on.delete(x) : on.add(x); b.setAttribute('aria-pressed', on.has(x)); b.classList.toggle('forte', on.has(x)) } }, x); return b }))
  const ok = e => { e?.preventDefault(); j.close(); if (S.modo === 'exemplo') S.comecar({ nome: n.value.trim(), luz: cfg().luz, agua: 8, sono: 8, leitura: 20, foco: 25, livro: '', centro: '', palavra: {}, habitos: [...on].map((x, i) => ({ id: 'h' + i, n: x })) }); if (tela !== 'hoje') location.hash = 'hoje'; scrollTo(0, 0) }
  const j = janela('Começar o meu', h('form.form', { onsubmit: ok }, h('label.campo', {}, 'Como quer ser chamado', n), h('div', { style: { display: 'grid', gap: '8px', 'font-size': '14px', color: 'var(--prata)' } }, 'Quer acompanhar algum destes? Dá para mudar depois.', g), h('button.bt.forte', { type: 'submit', onclick: ok }, 'Começar', ic('seta'))))
} }, 'Começar o meu')
const exemplo = [h('span', {}, 'Dados de exemplo, mexa à vontade.'), comecar], avisos = [h('span', {}, 'Quer que eu avise pelo Windows?'), h('button.bt.forte', { onclick: Avisos.pedir }, 'Ligar os avisos')]

function atualiza() {
  document.documentElement.dataset.luz = cfg().luz || 'verde'
  const fx = S.modo === 'exemplo' ? exemplo : Avisos.faltaLigar() ? avisos : null; faixa.hidden = !fx || tela === 'mapas'; if (fx && faixa.firstChild !== fx[0]) faixa.replaceChildren(...fx); $('#mais').hidden = tela === 'mapas' || tela === 'notas'; comecar.disabled = !S.pronto
  const s = $('#salvo'); s.className = 'salvo' + (S.estado === 'salvando' ? ' gira' : S.estado === 'local' ? ' so' : ''); s.textContent = S.modo === 'exemplo' ? '' : { conta: 'Salvo', salvando: 'Salvando', local: innerWidth < 768 ? 'Neste aparelho' : 'Salvo neste aparelho' }[S.estado]
  if (tela) T[tela][0].up()
}
$('main').prepend(faixa)
if (!abrirLocal()) S.exemplo(dados())
S.ouvir(atualiza); S.mexeu = atualiza; addEventListener('hashchange', atualiza)
mostrar(location.hash.slice(1), true); atualiza(); Avisos.ligar(); ligarConta().catch(() => { S.pronto = true; atualiza() })
