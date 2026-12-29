/* Tela Hoje: o dia inteiro numa página. Cada cartão tem montar (uma vez) e up (a cada mudança). */
import { $, h, svg, ic, S, cfg, mudaCfg, dia, mudaDia, hoje, soma, dt, iso, segunda, DIA3, DIAS, MESES, hora, num, lim, rola, entender, legenda, criar, planosDe, notaDia, aviso, agoraMin, dataCurta, entre, novoId, janela, calmo, quando } from './base.js'
import { editar as editarPlano, contagens } from './agenda.js'
import { montarFio } from './fio.js'
import { cTreino } from './treino.js'

export const cartao = (cls, icone, titulo, ...f) => { const meta = h('span.meta'); const c = h('section.cartao.' + cls, {}, titulo && h('header', {}, ic(icone), h('h2', {}, titulo), meta), ...f); c.meta = meta; return c }
export function visto(nome, on, fn) {
  const b = h('button.vt', { 'aria-label': nome, 'aria-pressed': String(!!on), onclick() { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); if (v) { b.classList.remove('pulo'); void b.offsetWidth; b.classList.add('pulo') } fn(v) } }, h('i', {}, ic('visto')))
  return b
}
const marca = (b, v) => { v = String(!!v); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v) }
/* toque ou segure: o valor continua andando enquanto o dedo está no botão */
export function segurar(cls, nome, icone, fn) {
  let t = 0, segurou = false
  const pare = () => { clearTimeout(t); t = 0 }
  const b = h('button.rd' + cls, { 'aria-label': nome, onclick(e) { if (!segurou || e.detail === 0) fn(); segurou = false }, onpointerdown() { segurou = false; let v = 230; const passo = () => { segurou = true; fn(); v = Math.max(70, v * .86); t = setTimeout(passo, v) }; t = setTimeout(passo, 420) }, onpointerup: pare, onpointerleave: pare, onpointercancel: pare, oncontextmenu: e => e.preventDefault() }, ic(icone))
  return b
}
/* lista que só troca as linhas que mudaram, para não perder foco nem animação */
export function sinc(ul, itens, chave, cria, muda) {
  const velhos = new Map([...ul.children].map(c => [c._k, c]))
  itens.forEach((it, i) => {
    const k = chave(it, i); let el = velhos.get(k)
    if (!el) { el = cria(it, i); el._k = k }
    velhos.delete(k); muda?.(el, it, i)
    if (ul.children[i] !== el) ul.insertBefore(el, ul.children[i] || null)
  })
  for (const e of velhos.values()) e.remove()
}

function cDia() {
  const d = h('span'), m = h('span'), oi = h('p.oi'), an = h('span'), pc = h('b'), tr = h('div.trilho', {}, h('i')), fio = h('div.fio')
  const c = h('section.cartao.c-dia', { 'aria-label': 'O dia' }, fio, h('div.dt', {}, d, m), oi, h('div.an', {}, pc, tr, an))
  montarFio(fio)
  c.up = () => {
    const t = dt(hoje()), H = new Date().getHours(), ano = t.getFullYear()
    rola(d, String(t.getDate()).padStart(2, '0')); m.textContent = MESES[t.getMonth()].slice(0, 3)
    const nome = cfg().nome.trim().split(' ')[0]
    oi.textContent = `${H < 5 ? 'Ainda de pé' : H < 12 ? 'Bom dia' : H < 18 ? 'Boa tarde' : 'Boa noite'}${nome ? ', ' + nome : ''}.\nÉ ${DIAS[t.getDay()]}.`
    const n = entre(`${ano}-01-01`, hoje()) + 1, tot = entre(`${ano}-01-01`, `${ano + 1}-01-01`)
    const f = notaDia(hoje()); rola(pc, f + '%'); tr.firstChild.style.setProperty('--v', f / 100); an.textContent = `dia ${n} de ${tot}`; tr.title = 'Quanto do dia já foi feito'
  }
  return c
}

function cCabeca() {
  const tx = h('textarea', { id: 'cabeca', 'aria-label': 'Uma coisa por linha', placeholder: 'dentista ter 16h\nacademia toda seg qua sex 7h\ncomprar flores' })
  try { tx.value = sessionStorage.getItem('m1001-cab') || '' } catch {}
  const lidos = h('div.lidos', { 'aria-live': 'polite' }), mic = h('button.rd.mic', { 'aria-label': 'Falar em vez de escrever', hidden: true }, ic('mic'))
  const ir = h('button.bt.forte', { onclick: organizar }, 'Organizar', ic('seta'))
  const linhas = () => tx.value.split('\n').map(l => l.trim()).filter(Boolean)
  const ver = () => {
    if (!S.temSenha) try { sessionStorage.setItem('m1001-cab', tx.value) } catch {}
    const rs = linhas().map(l => entender(l)); ir.disabled = !rs.length
    sinc(lidos, rs, (r, i) => i, () => h('span.lido', {}, h('b'), h('span')), (el, r) => { el.children[0].textContent = r.t; el.children[1].textContent = legenda(r) })
  }
  function organizar() {
    const rs = linhas().map(l => entender(l)).filter(Boolean); if (!rs.length) return
    const n = { plano: 0, tarefa: 0, nota: 0 }
    const desfaz = S.lote(() => rs.forEach(r => { criar(r); n[r.tipo]++ }))
    const antes = tx.value; tx.value = ''; ver()
    const p = []; if (n.plano) p.push(n.plano + (n.plano > 1 ? ' planos na semana' : ' plano na semana')); if (n.tarefa) p.push(n.tarefa + (n.tarefa > 1 ? ' tarefas' : ' tarefa')); if (n.nota) p.push(n.nota + (n.nota > 1 ? ' notas' : ' nota'))
    aviso(p.join(' e ').replace(/ e (?=.* e )/, ', '), () => { desfaz(); tx.value = antes; ver() })
  }
  tx.addEventListener('input', ver)
  tx.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); organizar() } })
  /* ditado: só aparece onde o navegador permite */
  window.claude?.use?.('dictation').then(d => {
    if (!d) return
    mic.hidden = false; let base = '', on = false
    d.onPartial(({ text }) => { if (on) { tx.value = base + text; ver() } })
    d.onFinal(({ text }) => { base += text.trim() + '\n'; tx.value = base; ver() })
    d.onState(({ state }) => { on = state === 'listening'; mic.classList.toggle('on', on); mic.setAttribute('aria-label', on ? 'Parar de ouvir' : 'Falar em vez de escrever') })
    mic.onclick = () => { if (on) { d.stop(); return } base = tx.value && !tx.value.endsWith('\n') ? tx.value + '\n' : tx.value; on = true; d.start().catch(e => { on = false; mic.classList.remove('on'); if (e?.code === 'not_granted') mic.hidden = true; else aviso('Não consegui ouvir agora. Dá para escrever.') }) }
  }).catch(() => {})
  const c = cartao('c-cab', 'lapis', 'Esvaziar a cabeça', tx, lidos, h('div.linha', {}, mic, ir)); c.meta.textContent = 'uma coisa por linha'
  c.up = () => {}; ver(); return c
}

function cTop() {
  const dicas = ['A coisa principal', 'Depois isto', 'E isto'], ul = h('ul.lista')
  for (let i = 0; i < 3; i++) {
    const grava = fn => mudaDia(hoje(), x => { x.top ??= []; for (let j = 0; j < 3; j++) x.top[j] ??= { t: '', f: 0 }; fn(x.top[i]) })
    const inp = h('input.cru', { id: 'top' + i, placeholder: dicas[i], 'aria-label': dicas[i], maxLength: 80, onchange() { grava(t => { t.t = inp.value.trim() }) }, onkeydown(e) { if (e.key === 'Enter') { inp.blur(); $('#top' + (i + 1))?.focus() } } })
    ul.append(h('li.item', {}, visto('Concluir: ' + dicas[i], false, v => grava(t => { t.f = v ? 1 : 0 })), inp))
  }
  const c = cartao('c-top', 'hoje', 'Três do dia', ul)
  c.up = () => { const t = dia(hoje()).top || []; [...ul.children].forEach((li, i) => { const inp = li.children[1]; if (document.activeElement !== inp) inp.value = t[i]?.t || ''; marca(li.children[0], t[i]?.f); inp.classList.toggle('feito-t', !!t[i]?.f) }); const n = t.filter(x => x?.t); c.meta.textContent = n.length ? `${n.filter(x => x.f).length} de ${n.length}` : '' }
  return c
}

function cAgenda() {
  const ul = h('ul.lista'), vz = h('p.vazio', {}, 'Nada marcado. Escreva algo em "Esvaziar a cabeça" e eu coloco aqui.')
  const ct = h('div.lidos'), c = cartao('c-ag', 'semana', 'Hoje', ct, vz, ul)
  c.up = () => {
    const H = hoje(), m = agoraMin()
    const it = [...planosDe(H).map(p => ({ ...p, pl: 1 })), ...S.todos('tar-').map(([k, t]) => ({ k, ...t, i: t.d === H ? t.h : undefined, u: 0, feito: !!t.f })).filter(t => t.f ? t.f === H : !t.d || t.d <= H)].sort((a, b) => (a.i ?? 1e4) - (b.i ?? 1e4) || a.feito - b.feito || (a.em || 0) - (b.em || 0))
    const cr = contagens().slice(0, 2); ct.hidden = !cr.length; ct.replaceChildren(...cr.map(x => h('span.lido', {}, h('b', {}, x.t), h('span', {}, x.f === 1 ? 'é amanhã' : `faltam ${x.f} dias`))))
    vz.hidden = it.length > 0
    sinc(ul, it, x => x.k, x => {
      const li = h('li.item', {}, visto('', false, v => x.pl ? S.muda(x.k, {}, e => { e.f ??= {}; if (v) e.f[hoje()] = 1; else delete e.f[hoje()] }) : S.muda(x.k, {}, e => { if (v) e.f = hoje(); else delete e.f })), h('time'),
        h('button.tx', { style: { 'text-align': 'left', 'min-height': '44px' }, onclick: () => editarPlano(x.k, x.pl ? hoje() : x.d) }),
        !x.pl && h('button.bt-ico', { 'aria-label': 'Apagar tarefa', style: { margin: '0 -10px 0 0', color: 'var(--cinza)' }, onclick() { const d = S.lote(() => S.del(x.k)); aviso('Tarefa apagada', d) } }, ic('fechar')))
      return li
    }, (li, x) => {
      const [b, tm, tx] = li.children; marca(b, x.feito); b.setAttribute('aria-label', 'Concluir: ' + x.t)
      tm.textContent = x.i != null ? hora(x.i) : x.d && x.d < H ? 'atrasada' : 'tarefa'; tx.textContent = x.t; tx.classList.toggle('feito-t', x.feito)
      li.classList.toggle('feita', x.feito); li.classList.toggle('passou', !!x.pl && x.i + x.u < m); li.classList.toggle('agora', !!x.pl && x.i <= m && x.i + x.u > m && !x.feito)
    })
    c.meta.textContent = it.length ? `${it.filter(x => x.feito).length} de ${it.length}` : ''
  }
  return c
}

function cAgua() {
  const onda = y => { let d = `M-40 ${y}`; for (let x = -40; x < 120; x += 40) d += ` q10 -5 20 0 t20 0`; return d + ' V120 H-40 Z' }
  const nv = svg('g', { class: 'nv' }, svg('path', { class: 'on2', d: onda(3), fill: 'var(--c1)' }), svg('path', { class: 'on1', d: onda(6), fill: 'url(#ag)' }))
  const copo = svg('svg', { viewBox: '0 0 62 82', class: 'copo', 'aria-hidden': 'true' },
    svg('defs', {}, svg('linearGradient', { id: 'ag', x1: 0, y1: 0, x2: 0, y2: 1 }, svg('stop', { offset: 0, 'stop-color': 'var(--c2)' }), svg('stop', { offset: .75, 'stop-color': 'var(--c3)' })), svg('clipPath', { id: 'cp' }, svg('path', { d: 'M5 4 H57 L51 74 Q50.5 78 46 78 H16 Q11.5 78 11 74 Z' }))),
    svg('g', { 'clip-path': 'url(#cp)' }, svg('rect', { width: 62, height: 82, fill: 'rgba(213,218,226,.1)' }), nv),
    svg('path', { class: 'pingo', d: 'M31 2 q6 8 0 12 q-6 -4 0 -12', fill: 'var(--c1)' }),
    svg('path', { d: 'M5 4 H57 L51 74 Q50.5 78 46 78 H16 Q11.5 78 11 74 Z', fill: 'none', stroke: 'var(--prata)', 'stroke-width': 2 }), svg('path', { d: 'M13 12 L17 66', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: .5 }))
  const n = h('span'), de = h('small'), pts = h('div.pts')
  const mexe = v => { mudaDia(hoje(), x => { x.agua = lim((x.agua || 0) + v, 0, 30) }); if (v > 0) { copo.classList.remove('cai'); void copo.getBoundingClientRect(); copo.classList.add('cai') } }
  copo.addEventListener('click', () => mexe(1))
  const c = cartao('c-agua', 'gota', 'Água', h('div.lado', {}, copo, h('div.nume', { style: { 'flex-wrap': 'wrap' } }, n, de)), pts, h('div.rodape', {}, segurar('', 'Tirar um copo', 'menos', () => mexe(-1)), segurar('.forte', 'Beber um copo', 'mais', () => mexe(1))))
  c.up = () => {
    const a = dia(hoje()).agua || 0, g = cfg().agua
    rola(n, a); de.textContent = 'de ' + g; nv.style.transform = `translateY(${78 - Math.min(1, a / g) * 68 + (a ? 0 : 8)}px)`
    if (pts.children.length !== g) pts.replaceChildren(...Array.from({ length: g }, () => h('i')));[...pts.children].forEach((p, i) => p.classList.toggle('on', i < a))
    c.meta.textContent = a >= g ? 'feito' : ''
  }
  return c
}

function cSono() {
  const n = h('span'), bar = h('div.barras', { 'aria-hidden': 'true' }, h('div.meta-l', { style: { padding: 0, height: 0 } })), MAX = 11
  for (let i = 0; i < 7; i++) bar.append(h('div' + (i === 6 ? '.ult' : ''), {}, h('div.b', {}, h('i')), h('span')))
  const mexe = v => mudaDia(hoje(), x => { x.sono = lim((x.sono || 0) + v, 0, 14) })
  const c = cartao('c-sono', 'lua', 'Sono', h('div.lado', { style: { flex: 1 } }, h('div', {}, h('div.nume', {}, n, h('small', {}, 'h')), h('div.linha', { style: { gap: '8px', 'margin-top': '14px', 'flex-wrap': 'nowrap' } }, segurar('', 'Tirar 15 minutos de sono', 'menos', () => mexe(-.25)), segurar('.forte', 'Somar 15 minutos de sono', 'mais', () => mexe(.25)))), bar))
  c.up = () => {
    const H = hoje(), vs = Array.from({ length: 7 }, (_, i) => dia(soma(H, i - 6)).sono || 0), ok = vs.filter(Boolean)
    rola(n, num(vs[6])); bar.firstChild.style.bottom = `calc(20px + (100% - 20px) * ${cfg().sono / MAX})`
    vs.forEach((v, i) => { const b = bar.children[i + 1]; b.querySelector('i').style.setProperty('--v', Math.max(.025, Math.min(1, v / MAX))); b.lastChild.textContent = DIA3[dt(soma(H, i - 6)).getDay()][0].toUpperCase() })
    c.meta.textContent = ok.length ? `média ${num(ok.reduce((a, b) => a + b, 0) / ok.length, 1)} h` : ''
  }
  return c
}

/* foco: guarda a hora de terminar, então continua certo mesmo se a aba dormir */
const F = (() => { try { return JSON.parse(localStorage.getItem('m1001-foco')) || {} } catch { return {} } })()
const gF = () => { try { localStorage.setItem('m1001-foco', JSON.stringify(F)) } catch {} }
let som = null
function sino() { try { const a = som, t = a.currentTime; [659, 988].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .18); g.gain.linearRampToValueAtTime(.16, t + i * .18 + .02); g.gain.exponentialRampToValueAtTime(.0008, t + i * .18 + 1.1); o.connect(g).connect(a.destination); o.start(t + i * .18); o.stop(t + i * .18 + 1.2) }) } catch {} }
export const abreSom = () => { try { som ||= new AudioContext(); som.resume() } catch {} }
export const tocar = () => sino()
function cFoco() {
  const R = 52, C = 2 * Math.PI * R, v = svg('circle', { class: 'v', cx: 60, cy: 60, r: R, 'stroke-dasharray': C, 'stroke-dashoffset': C }), b = h('b', { role: 'timer' })
  const total = () => (F.min || cfg().foco) * 60, resta = () => F.fim ? Math.max(0, (F.fim - Date.now()) / 1000) : F.resta ?? total()
  const soma2 = m => { if (m > 0) mudaDia(F.dia || hoje(), x => { x.foco = (x.foco || 0) + m }) }
  const play = h('button.rd.forte', { onclick() { abreSom(); if (F.fim) { F.resta = resta(); delete F.fim } else { F.fim = Date.now() + resta() * 1000; F.dia ??= hoje() } gF(); c.up() } })
  const muda = m => { if (F.fim || F.resta != null) { const f = Math.floor((total() - resta()) / 60); soma2(f); if (f) aviso(`${f} min de foco guardados`); for (const k in F) delete F[k] } else F.min = lim((F.min || cfg().foco) + m, 5, 120); gF(); c.up() }
  const me = h('button.rd', { onclick: () => muda(-5) }), ma = h('button.rd', { 'aria-label': 'Mais 5 minutos', onclick: () => muda(5) }, ic('mais'))
  const c = cartao('c-foco', 'relogio', 'Foco', h('div.anel', {}, svg('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' }, svg('circle', { cx: 60, cy: 60, r: R }), v), b), h('div.rodape', {}, me, play, ma))
  let ult = ''
  c.up = () => {
    if (F.fim && resta() <= 0) { soma2(total() / 60); const m = total() / 60; for (const k in F) delete F[k]; gF(); sino(); aviso(`Pronto. ${m} min de foco feitos.`) }
    const r = Math.ceil(resta()), on = !!F.fim, mexido = on || F.resta != null
    b.textContent = `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`; v.style.strokeDashoffset = C * (1 - resta() / total()); c.classList.toggle('on', on)
    const e = on + '' + mexido; if (e !== ult) { ult = e; play.replaceChildren(ic(on ? 'pausar' : 'tocar')); play.setAttribute('aria-label', on ? 'Pausar' : 'Começar o foco'); me.replaceChildren(ic(mexido ? 'fechar' : 'menos')); me.setAttribute('aria-label', mexido ? 'Parar e guardar' : 'Menos 5 minutos'); ma.hidden = mexido }
    c.meta.textContent = num(dia(hoje()).foco || 0) + ' min'
  }
  setInterval(() => { if (F.fim) c.up() }, 500)
  return c
}

const HUM = ['péssimo', 'baixo', 'ok', 'bom', 'ótimo'], ENE = ['vazia', 'baixa', 'estável', 'alta', 'cheia']
function cHumor() {
  const esc = (nome, k, op) => { const at = h('b'), g = h('div', { role: 'group', 'aria-label': nome }, op.map((o, i) => h('button', { 'aria-label': `${nome}: ${o}`, 'aria-pressed': 'false', onclick: () => mudaDia(hoje(), x => { x[k] = x[k] === i + 1 ? 0 : i + 1 }) }, h('i', { style: { height: 20 + i * 20 + '%' } })))); const e = h('div.esc', {}, h('p', {}, nome, at), g); e.up = v => { at.textContent = v ? op[v - 1] : ''; [...g.children].forEach((b, i) => marca(b, v === i + 1)) }; return e }
  const a = esc('Humor', 'humor', HUM), b = esc('Energia', 'energia', ENE), c = cartao('c-humor', 'pulso', 'Como estou', a, b)
  c.up = () => { const x = dia(hoje()); a.up(x.humor); b.up(x.energia) }; return c
}

export function sequencia(id, ate = hoje()) { let n = 0, d = ate; if (!dia(d).hab?.[id]) d = soma(d, -1); while (dia(d).hab?.[id]) { n++; d = soma(d, -1) } return n }
function cHabitos() {
  const ul = h('ul.lista'), vz = h('p.vazio', {}, 'Escolha até 8 hábitos na tela Eu e marque aqui todo dia.'), c = cartao('c-hab', 'repete', 'Hábitos', vz, ul)
  c.up = () => {
    const H = hoje(), hs = cfg().habitos; vz.hidden = hs.length > 0
    sinc(ul, hs, x => x.id, x => h('li.item.hab', {}, visto('', false, v => mudaDia(hoje(), d => { d.hab ??= {}; if (v) d.hab[x.id] = 1; else delete d.hab[x.id] })), h('span.tx'), h('span.sete', { 'aria-hidden': 'true' }, Array.from({ length: 7 }, () => h('i'))), h('span.seq')),
      (li, x) => { const f = dia(H).hab?.[x.id]; marca(li.children[0], f); li.children[0].setAttribute('aria-label', x.n); li.children[1].textContent = x.n; [...li.children[2].children].forEach((p, i) => p.classList.toggle('on', !!dia(soma(H, i - 6)).hab?.[x.id])); const s = sequencia(x.id); li.children[3].textContent = s ? s + 'd' : '' })
    c.meta.textContent = hs.length ? `${hs.filter(x => dia(H).hab?.[x.id]).length} de ${hs.length}` : ''
  }
  return c
}

function cLer() {
  const n = h('span'), de = h('small'), liv = h('input.cru', { id: 'livro', placeholder: 'Que livro é?', 'aria-label': 'Livro que estou lendo', maxLength: 80, style: { 'font-weight': 600 }, onchange: () => mudaCfg(c => { c.livro = liv.value.trim() }) }), tr = h('div.trilho', { style: { flex: 'none' } }, h('i'))
  const mexe = v => mudaDia(hoje(), x => { x.lido = lim((x.lido || 0) + v, 0, 999) })
  const c = cartao('c-ler', 'livro', 'Leitura', liv, h('div.nume', {}, n, de), tr, h('div.rodape', {}, segurar('', 'Tirar uma página', 'menos', () => mexe(-1)), h('button.bt', { onclick: () => mexe(5), 'aria-label': 'Somar 5 páginas' }, '+5'), segurar('.forte', 'Somar uma página', 'mais', () => mexe(1))))
  c.up = () => { const v = dia(hoje()).lido || 0, g = cfg().leitura; if (document.activeElement !== liv) liv.value = cfg().livro; rola(n, v); de.textContent = `de ${g} pág.`; tr.firstChild.style.setProperty('--v', Math.min(1, v / g)); let s = 0; for (let i = 0, d = segunda(hoje()); i < 7; i++) s += dia(soma(d, i)).lido || 0; c.meta.textContent = s ? `${s} na semana` : '' }
  return c
}

function cSeq() {
  const ul = h('ul.lista.seqs'), vz = h('p.vazio', {}, 'Conte os dias sem alguma coisa. Crie na tela Eu.'), c = cartao('c-seq', 'chama', 'Dias sem', vz, ul)
  c.up = () => {
    const l = S.todos('seq-'); vz.hidden = l.length > 0
    sinc(ul, l, x => x[0], ([k]) => h('li.item', {}, h('span.nume', {}, h('span')), h('span.tx', {}, h('span'), h('small')), h('button.bt', { onclick() { const d = S.lote(() => S.muda(k, {}, s => { s.melhor = Math.max(s.melhor || 0, entre(s.desde, hoje())); s.desde = hoje() })); aviso('Recomeçou hoje. O recorde fica guardado.', d) } }, 'Recaí')),
      (li, [, s]) => { const n = Math.max(0, entre(s.desde, hoje())); rola(li.children[0].firstChild, n); li.children[1].children[0].textContent = s.t; li.children[1].children[1].textContent = n >= (s.melhor || 0) ? 'é o seu recorde' : `recorde: ${s.melhor}` })
  }
  return c
}

function cLinha() {
  const i = h('input', { id: 'linha', placeholder: 'O que vale lembrar de hoje?', 'aria-label': 'Uma linha sobre hoje', maxLength: 240, onchange: () => mudaDia(hoje(), x => { x.linha = i.value.trim() }), onkeydown: e => { if (e.key === 'Enter') { i.blur(); aviso('Guardado no dia de hoje') } } }), a = h('div.antes'), c = cartao('c-linha', 'lapis', 'Uma linha por dia', i, a)
  c.up = () => {
    if (document.activeElement !== i) i.value = dia(hoje()).linha || ''
    const l = S.todos('dia-').filter(([k, v]) => v.linha && k.slice(4) < hoje()).sort((x, y) => x[0] < y[0] ? 1 : -1).slice(0, 4)
    a.replaceChildren(...l.map(([k, v]) => h('p', {}, h('time', {}, `${DIA3[dt(k.slice(4)).getDay()]} ${dt(k.slice(4)).getDate()}`), h('span', {}, v.linha)))); c.meta.textContent = S.todos('dia-').filter(([, v]) => v.linha).length + ' guardadas'
  }
  return c
}

export const anoFoco = () => { const d = new Date(); return d.getMonth() === 11 && d.getDate() > 14 ? d.getFullYear() + 1 : d.getFullYear() }
function cAno() {
  const p = h('p.pal'), ul = h('ul.lista'), ir = h('a.bt', { href: '#ano' }, 'Abrir o ano', ic('seta')); ir.style.cssText = 'text-decoration:none;color:inherit;align-self:flex-start;margin-top:auto'
  const c = cartao('c-ano', 'ano', 'Ano', p, ul, ir)
  c.up = () => {
    const a = anoFoco(); c.querySelector('h2').textContent = a; p.textContent = cfg().palavra[a] || 'Qual é a palavra?'
    const prox = S.todos('meta-').filter(([, m]) => m.ano === a).sort((x, y) => (x[1].o || 0) - (y[1].o || 0)).map(([k, m]) => ({ k, m, i: (m.p || []).findIndex(x => !x.f) })).filter(x => x.i >= 0).slice(0, 3)
    sinc(ul, prox, x => x.k + x.i, x => h('li.item', {}, visto('Concluir: ' + x.m.p[x.i].t, false, () => setTimeout(() => { const d = S.lote(() => S.muda(x.k, {}, m => { m.p[x.i].f = 1 })); aviso('Mais um passo do ano feito', d) }, 420)), h('span.tx', {}, x.m.p[x.i].t, h('small', { style: { display: 'block', color: 'var(--prata)', 'font-size': '13px' } }, x.m.t))))
    const f = entre(hoje(), `${a}-01-01`); c.meta.textContent = f > 0 ? (f === 1 ? 'começa amanhã' : `faltam ${f} dias`) : ''
  }
  return c
}

let cs = null
export function montar(raiz) { cs = [cDia(), cCabeca(), cTop(), cAgenda(), cAgua(), cSono(), cFoco(), cHumor(), cHabitos(), cLer(), cSeq(), cTreino(), cLinha(), cAno()]; raiz.append(h('div.g-hoje', {}, cs)) }
export function up() { for (const c of cs) c.up() }
