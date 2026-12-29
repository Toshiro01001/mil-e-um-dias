/* Tela Ano: palavra do ano, roda da vida, metas com passos e o calendário de luz. */
import { h, svg, ic, S, cfg, mudaCfg, dia, hoje, soma, dt, segunda, entre, MESES, DIA3, lim, deslizante, notaDia, novoId, aviso, dataCurta } from './base.js'
import { cartao, visto, sinc, anoFoco } from './hoje.js'
export const AREAS = ['Corpo', 'Mente', 'Trabalho', 'Dinheiro', 'Amor', 'Família', 'Diversão', 'Crescimento']
let ano = anoFoco(), partes
const roda = () => S.get('roda', {}).v || AREAS.map(() => 5)
const poe = (i, v) => { if (roda()[i] !== v) S.set('roda', { v: roda().map((x, j) => j === i ? v : x) }) }

function cPalavra() {
  const l = h('label', { htmlFor: 'palavra' }), i = h('input.cru', { id: 'palavra', maxLength: 14, placeholder: 'palavra', autocomplete: 'off', onchange: () => mudaCfg(c => { c.palavra = { ...c.palavra, [ano]: i.value.trim() } }), onkeydown: e => { if (e.key === 'Enter') i.blur() } }), tr = h('div.trilho', {}, h('i')), t = h('span')
  const c = h('section.cartao.a-pal', { 'aria-label': 'Palavra do ano' }, l, i, h('div.linha', { style: { 'font-size': '14px', 'flex-wrap': 'nowrap' } }, tr, t))
  c.up = () => { l.textContent = `Se ${ano} coubesse numa palavra:`; if (document.activeElement !== i) i.value = cfg().palavra?.[ano] || ''; const f = entre(hoje(), `${ano}-01-01`), tot = entre(`${ano}-01-01`, `${ano + 1}-01-01`); tr.firstChild.style.setProperty('--v', lim(-f / tot, 0, 1)); t.textContent = f > 1 ? `faltam ${f} dias` : f === 1 ? 'começa amanhã' : -f >= tot ? 'ano completo' : `dia ${1 - f} de ${tot}` }
  return c
}
function cRoda() {
  const N = 8, R = 118, ang = i => i / N * 2 * Math.PI - Math.PI / 2, P = (i, v) => [Math.cos(ang(i)) * R * v / 10, Math.sin(ang(i)) * R * v / 10]
  const s = svg('svg', { viewBox: '-190 -168 380 336', class: 'roda', role: 'img', 'aria-label': 'Roda da vida. Os mesmos valores mudam nas barras ao lado.' })
  for (const k of [2.5, 5, 7.5, 10]) s.append(svg('polygon', { class: 'g', points: AREAS.map((_, i) => P(i, k)).join(' ') }))
  AREAS.forEach((_, i) => s.append(svg('line', { class: 'g', x1: 0, y1: 0, x2: P(i, 10)[0], y2: P(i, 10)[1] })))
  const area = svg('polygon', { class: 'area' }), ps = AREAS.map(() => svg('circle', { class: 'p', r: 6 })), ns = AREAS.map((a, i) => { const [x, y] = P(i, 12.1), n = svg('text', { class: 'n', x: x * 1.12, y: y + 15 }); const t = svg('text', { x: x * 1.12, y: y - 7 }); t.textContent = a; s.append(t, n); return n })
  s.append(area, ...ps); const pe = h('p', { style: { 'font-size': '15px', color: 'var(--prata)' } })
  /* cada ponto persegue o valor com uma mola */
  const at = roda().map(() => 0), ve = at.map(() => 0); let raf = 0, on = -1
  const anda = () => { raf = 0; let mexe = false; const al = roda(); at.forEach((v, i) => { ve[i] = (ve[i] + (al[i] - v) * .16) * .74; at[i] += ve[i]; if (Math.abs(ve[i]) > .002 || Math.abs(al[i] - at[i]) > .004) mexe = true; else at[i] = al[i] }); area.setAttribute('points', at.map((v, i) => P(i, v)).join(' ')); ps.forEach((p, i) => { const [x, y] = P(i, at[i]); p.setAttribute('cx', x); p.setAttribute('cy', y); p.classList.toggle('on', i === on); p.setAttribute('r', i === on ? 10 : 6) }); if (mexe) raf = requestAnimationFrame(anda) }
  const de = e => { const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return m }
  s.addEventListener('pointerdown', e => { const m = de(e); on = ((Math.round((Math.atan2(m.y, m.x) + Math.PI / 2) / (2 * Math.PI) * N) % N) + N) % N; s.setPointerCapture(e.pointerId); mv(e) })
  const mv = e => { if (on < 0) return; const m = de(e), v = (m.x * Math.cos(ang(on)) + m.y * Math.sin(ang(on))) / R * 10; poe(on, lim(Math.round(v), 1, 10)); raf ||= requestAnimationFrame(anda) }
  s.addEventListener('pointermove', mv); for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, () => { on = -1; raf ||= requestAnimationFrame(anda) })
  const c = cartao('a-roda', 'ano', 'Roda da vida', s, pe)
  c.up = () => { const v = roda(), m = v.indexOf(Math.min(...v)); ns.forEach((n, i) => { n.textContent = v[i] }); pe.textContent = S.get('roda') ? `Área mais baixa agora: ${AREAS[m]}. Talvez a próxima meta comece aqui.` : 'Arraste os pontos até ficar parecido com a sua vida hoje.'; c.meta.textContent = 'média ' + (v.reduce((a, b) => a + b) / 8).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); raf ||= requestAnimationFrame(anda) }
  c.chegou = () => { at.fill(0); ve.fill(0); raf ||= requestAnimationFrame(anda) }
  return c
}
function cBarras() {
  const g = h('div.segs'), ls = AREAS.map((a, i) => { const n = h('b'), s = h('div.seg', {}, Array.from({ length: 10 }, () => h('i'))); deslizante(s, { min: 1, max: 10, passo: 1, nome: a, ler: () => roda()[i], mudar: v => poe(i, v) }); g.append(h('div.seg-l', {}, h('span', {}, a), n, s)); return [n, s] })
  const c = cartao('a-bar', 'luz', 'De 1 a 10, como está cada área', g)
  c.up = () => roda().forEach((v, i) => { ls[i][0].textContent = v; ls[i][1].setAttribute('aria-valuenow', v); [...ls[i][1].children].forEach((b, j) => { b.classList.toggle('on', j < v); b.classList.toggle('fim', j === v - 1) }) })
  return c
}
function cMetas() {
  const g = h('div.metas'), vz = h('p.vazio', {}, 'Comece por uma meta só, dividida em passos pequenos.'), nova = h('button.bt', { style: { 'align-self': 'flex-start' }, onclick() { const k = 'meta-' + novoId(); S.set(k, { t: '', ano, o: Date.now(), p: [] }); setTimeout(() => document.getElementById(k)?.focus(), 60) } }, ic('mais'), 'Nova meta'), c = cartao('a-metas', 'seta', 'Metas', vz, g, nova)
  c.up = () => {
    const l = S.todos('meta-').filter(([, m]) => m.ano === ano).sort((a, b) => (a[1].o || 0) - (b[1].o || 0)); vz.hidden = l.length > 0; c.meta.textContent = l.length ? `${l.filter(([, m]) => m.p?.length && m.p.every(x => x.f)).length} de ${l.length} completas` : ''
    sinc(g, l, x => x[0], ([k]) => {
      const t = h('input.cru', { id: k, placeholder: 'Qual é a meta?', 'aria-label': 'Meta', maxLength: 70, onchange: () => S.muda(k, {}, m => { m.t = t.value.trim() }) }), novo = h('input.cru', { id: k + '-p', placeholder: 'Mais um passo', 'aria-label': 'Novo passo', maxLength: 90, onkeydown(e) { if (e.key === 'Enter') { e.preventDefault(); junta() } }, onchange: () => junta() })
      const junta = () => { const v = novo.value.trim(); if (!v) return; novo.value = ''; S.muda(k, {}, m => { (m.p ??= []).push({ t: v, f: 0 }) }) }
      return h('div.meta-c', {}, h('div.tt', {}, t, h('button.bt-ico', { 'aria-label': 'Apagar meta', style: { color: 'var(--cinza)' }, onclick() { const d = S.lote(() => S.del(k)); aviso('Meta apagada', d) } }, ic('lixo'))), h('div.trilho', {}, h('i')), h('ul.lista'), h('div.item', { style: { 'padding-left': '4px' } }, ic('mais'), novo))
    }, (el, [k, m]) => {
      const t = el.querySelector('input'), p = m.p || []; if (document.activeElement !== t) t.value = m.t; el.children[1].firstChild.style.setProperty('--v', p.length ? p.filter(x => x.f).length / p.length : 0)
      sinc(el.children[2], p.map((x, i) => ({ ...x, i })), x => x.i + x.t, x => h('li.item', {}, visto('Concluir: ' + x.t, x.f, v => S.muda(k, {}, q => { q.p[x.i].f = v ? 1 : 0 })), h('span.tx', {}, x.t), h('button.bt-ico', { 'aria-label': 'Apagar passo: ' + x.t, style: { color: 'var(--cinza)', 'margin-right': '-10px' }, onclick() { const d = S.lote(() => S.muda(k, {}, q => { q.p.splice(x.i, 1) })); aviso('Passo apagado', d) } }, ic('fechar'))), (li, x) => { li.children[0].setAttribute('aria-pressed', String(!!x.f)); li.children[1].classList.toggle('feito-t', !!x.f) })
    })
  }
  return c
}
function cCalor() {
  let a = new Date().getFullYear(); const g = h('div.calor'), r = h('div.calor-r', {}, g), p = h('p', { 'aria-live': 'polite', style: { 'font-size': '15px', color: 'var(--prata)' } }), c = cartao('a-calor', 'hoje', 'Cada dia, uma luz', r, p); let feito = ''
  g.addEventListener('click', e => { const d = e.target.dataset?.d; if (!d) return; const x = dia(d), q = [`${notaDiaSe(d)}% feito`]; if (x.foco) q.push(x.foco + ' min de foco'); if (x.sono) q.push(x.sono.toLocaleString('pt-BR') + ' h de sono'); if (x.linha) q.push(`"${x.linha}"`); p.textContent = `${DIA3[dt(d).getDay()]}, ${dataCurta(d)}: ${S.get('dia-' + d) ? q.join(', ') : 'nada marcado'}` })
  const notaDiaSe = d => S.get('dia-' + d) ? notaDia(d) : 0
  c.up = () => {
    if (feito !== a + hoje()) { feito = a + hoje(); g.replaceChildren(); let d = segunda(`${a}-01-01`), m = -1; for (let s = 0; s < 53; s++) { const mm = dt(soma(d, 6)).getMonth(), mostra = soma(d, 6).startsWith(a + '') && mm !== m; if (mostra) m = mm; g.append(h('span', {}, mostra ? MESES[mm].slice(0, 3) : '')); for (let i = 0; i < 7; i++) { g.append(h('i' + (d.startsWith(a + '') ? '' : '.fora') + (d === hoje() ? '.hj' : ''), { 'data-d': d })); d = soma(d, 1) } } }
    let n = 0; for (const e of g.children) if (e.dataset.d) { const v = notaDiaSe(e.dataset.d); if (v) n++; e.style.background = v ? `color-mix(in srgb,var(--c${v > 78 ? 1 : 2}) ${Math.round(20 + v * .8)}%,#1a2029)` : '' }
    c.meta.textContent = `${a}: ${n} ${n === 1 ? 'dia aceso' : 'dias acesos'}`; if (!p.textContent) p.textContent = 'Quanto mais do dia você faz, mais o quadradinho acende. Toque num deles para ver o dia.'
  }
  c.chegou = () => { const e = g.querySelector('.hj'); if (e) r.scrollLeft = e.offsetLeft - r.clientWidth + 60 }
  return c
}
let tit, bts
export function montar(raiz) {
  const b = anoFoco(); tit = h('h1'); bts = [b - 1, b, b + 1].map(a => h('button.bt', { onclick() { ano = a; up() } }, a))
  raiz.append(h('div.cab', {}, tit, h('div.pilula', { role: 'group', 'aria-label': 'Escolher o ano' }, bts), h('p.frase', {}, 'Um ano é feito de dias comuns.')))
  partes = [cPalavra(), cRoda(), cBarras(), cMetas(), cCalor()]; raiz.append(h('div.g-ano', {}, partes))
}
export function up() { tit.textContent = ano; bts.forEach(b => { const s = b.textContent === String(ano); b.setAttribute('aria-pressed', s); b.style.color = s ? 'var(--c2)' : '' }); for (const p of partes) p.up() }
export function chegou() { for (const p of partes) p.chegou?.() }
