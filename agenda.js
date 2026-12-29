/* Tela Agenda: mês, semana e lista, com o dia aberto ao lado. */
import { $, h, ic, S, cfg, dia, mudaDia, hoje, soma, dt, iso, segunda, entre, DIAS, DIA3, MESES, hora, lim, entender, legenda, criar, planosDe, itensDe, feriado, aviso, agoraMin, novoId, janela, quando, dataCurta, repete, calmo, LUZES } from './base.js'
import { cartao, visto, sinc } from './hoje.js'
import * as Semana from './semana.js'
export const corDe = q => Semana.corDe(q)
export const AVISOS = [[0, 'na hora'], [5, '5 min antes'], [10, '10 min antes'], [30, '30 min antes'], [60, '1 h antes'], [1440, '1 dia antes'], [10080, '1 semana antes']]
export const FIGURAS = { f_coracao: 'Coração', f_estrela: 'Estrela', f_bolo: 'Aniversário', f_aviao: 'Viagem', f_treino: 'Treino', f_livro: 'Estudo', f_remedio: 'Remédio', f_dinheiro: 'Pagamento', f_casa: 'Casa', f_carro: 'Carro', f_musica: 'Música', f_dado: 'RPG' }
const noDia = d => { const w = dt(d).getDay(); return `${w === 0 || w === 6 ? 'no' : 'na'} ${DIAS[w]}` }
export const contagens = () => [...S.todos('ev-'), ...S.todos('tar-')].filter(([, x]) => x.cr && x.d && !(typeof x.f === 'string')).map(([k, x]) => ({ k, t: x.t, f: entre(hoje(), x.d) })).filter(x => x.f > 0).sort((a, b) => a.f - b.f)

let modo = 'mes', mes = hoje().slice(0, 8) + '01', sel = hoje(), tit, voltar, bts, vMes, vSem, vLis, grade, painel, lista, busca, quantos = 45, rap, dica, arr = false, recem = null
try { modo = localStorage.getItem('m1001-agenda') || 'mes' } catch {}
const somaMes = (m, n) => { const d = dt(m); return iso(new Date(d.getFullYear(), d.getMonth() + n, 1)) }

export function montar(raiz) {
  tit = h('button.tit-mes', { 'aria-label': 'Escolher o mês', onclick: escolherMes }); voltar = h('button.bt', { onclick: () => { if (modo === 'semana') Semana.andar(0); else { const l = hoje() > mes ? 1 : -1, m = hoje().slice(0, 8) + '01'; sel = hoje(); if (m !== mes) { mes = m; troca(l) } } up() } }, 'Hoje')
  const anda = n => { if (modo === 'semana') Semana.andar(n); else { mes = somaMes(mes, n); sel = mes === hoje().slice(0, 8) + '01' ? hoje() : mes; troca(n) } up() }
  montar.anda = anda
  dica = h('div.dica'); rap = h('input', { id: 'rapido', placeholder: 'lembrar de pagar a luz dia 5 9h', 'aria-label': 'Anotar na agenda', autocomplete: 'off' })
  ligarRapido(rap, dica, r => leva(r))
  bts = [['mes', 'Mês'], ['semana', 'Semana'], ['lista', 'Lista']].map(([k, n]) => h('button.bt', { 'data-m': k, onclick() { modo = k; try { localStorage.setItem('m1001-agenda', k) } catch {} up(); chegou() } }, n))
  raiz.append(h('div.cab', {}, h('h1', {}, tit), h('div.pilula', {}, h('button.bt-ico', { 'aria-label': 'Voltar', onclick: () => anda(-1) }, ic('esq')), voltar, h('button.bt-ico', { 'aria-label': 'Avançar', onclick: () => anda(1) }, ic('dir'))), h('div.pilula.seg-v', { role: 'group', 'aria-label': 'Como ver' }, bts), h('div.rapido.dir', {}, rap, h('button.bt-ico', { 'aria-label': 'Anotar', onpointerdown: e => e.preventDefault(), onclick: () => rap.faz() }, ic('mais')), dica)))
  /* mês */
  grade = h('div.mes-g'); const g = h('section.cartao.mes', { 'aria-label': 'Mês' }, h('div.mes-c', { 'aria-hidden': 'true' }, [1, 2, 3, 4, 5, 6, 0].map(w => h('span', {}, DIA3[w]))), grade)
  painel = cDia(); vMes = h('div.g-mes', {}, g, painel); passar(grade, anda)
  /* semana */
  vSem = h('div'); Semana.montar(vSem)
  /* lista */
  busca = h('input', { id: 'ag-busca', type: 'search', placeholder: 'Buscar na agenda', 'aria-label': 'Buscar na agenda', oninput: () => upLista() }); lista = h('div.lis')
  vLis = h('section.cartao', { 'aria-label': 'Lista' }, busca, lista, h('button.bt', { style: { 'align-self': 'center' }, onclick: () => { quantos += 60; upLista() } }, 'Ver mais dias'))
  raiz.append(vMes, vSem, vLis)
}
function troca(lado) { if (!calmo.matches) requestAnimationFrame(() => grade.animate([{ opacity: 0, transform: `translateX(${lado * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1)' })) }
/* mostra na tela o que acabou de ser criado */
function leva(r) { const d = r.d; if (r.tipo === 'nota' || !d) return; if (modo === 'semana') { if (!r.r) Semana.irPara(d, r.i ?? r.h, recem) } else if (modo === 'mes') { const l = d > mes ? 1 : -1, m = d.slice(0, 8) + '01'; sel = d; if (m !== mes) { mes = m; troca(l) } up() } }
/* campo que entende frases, com a leitura aparecendo embaixo */
export function ligarRapido(inp, dc, depois, base) {
  const le = () => { const r = entender(inp.value, base?.() || hoje()); if (r && base && r.tipo === 'tarefa' && !r.d) r.d = base(); return r }
  inp.faz = () => { const r = le(); if (!r) return inp.focus(); const df = S.lote(() => { recem = criar(r) }); inp.value = ''; dc?.replaceChildren(); aviso(`${r.t}: ${legenda(r)}`, df); depois?.(r) }
  inp.addEventListener('input', () => { const r = le(); dc?.replaceChildren(...(r ? [h('span.lido', { style: { background: '#232b35' } }, h('b', {}, r.t), h('span', {}, legenda(r) + (r.l ? ', com aviso' : '')))] : [])) })
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.faz() } })
}
/* botão +, tecla N e atalho do computador: anotar de qualquer tela */
export function anotar() {
  if ($('#anota')) return $('#anota').focus()
  const i = h('input', { id: 'anota', placeholder: 'O que você não quer esquecer?', 'aria-label': 'Anotar', autocomplete: 'off', style: { 'min-height': '54px', 'font-size': '18px' } }), dc = h('div.lidos', { 'aria-live': 'polite', style: { 'min-height': '34px' } }); ligarRapido(i, dc, () => j.close())
  const j = janela('Anotar', h('div.form', {}, i, dc, h('p', { style: { 'font-size': '14px', color: 'var(--prata)' } }, 'Escreva como você fala: "lembrar de ligar para a Ana amanhã 15h", "aluguel dia 5", "nota: nome para o projeto".'), h('div.linha', {}, h('button.bt', { onclick() { const r = entender(i.value) || {}; j.close(); editar(null, r.d || hoje(), r.i ?? r.h ?? null, r) } }, 'Mais opções'), h('button.bt.forte', { style: { 'margin-left': 'auto' }, onclick: () => i.faz() }, 'Guardar')))); i.focus()
}

/* ---- o dia aberto ---- */
function linhaItem(p, d) {
  return h('li.ag-i', { style: corDe(p.q) }, visto('', p.feito, v => p.lem ? S.muda(p.k, {}, x => { if (v) x.f = hoje(); else delete x.f }) : S.muda(p.k, {}, x => { x.f ??= {}; if (v) x.f[d] = 1; else delete x.f[d] })), h('button.tx', { onclick: () => editar(p.k, d) }, h('b'), h('small'), h('p')), h('span.ag-s'))
}
function mudaItem(li, p, d) {
  const [b, tx, s] = li.children; for (const k of ['--c2', '--c3']) li.style.removeProperty(k); for (const [k, v] of Object.entries(corDe(p.q))) li.style.setProperty(k, v)
  if (b.getAttribute('aria-pressed') !== String(p.feito)) b.setAttribute('aria-pressed', p.feito); b.setAttribute('aria-label', 'Concluir: ' + p.t)
  tx.children[0].textContent = p.t; tx.children[0].classList.toggle('feito-t', p.feito); tx.children[1].textContent = p.i == null ? 'o dia todo' : p.lem ? `lembrete, ${hora(p.i)}` : `${hora(p.i)} a ${hora(p.i + p.u)}${p.r?.length ? ', ' + repete(p.r) : ''}`; tx.children[2].textContent = p.n || ''; tx.children[2].hidden = !p.n
  const l = avisosDe(p), txt = l.length ? 'Com aviso' : ''; if (s._t !== txt) { s._t = txt; s.replaceChildren(...(txt ? [ic('sino'), h('span.so-leitor', {}, txt)] : [])) }
}
export const avisosDe = p => p.l ?? [p.lem || p.i == null ? 0 : cfg().aviso].filter(x => x >= 0)
function cDia() {
  const n = h('span.nume'), nm = h('p.pd-n'), fe = h('p.pd-f'), fig = h('button.bt-ico.pd-fig', { 'aria-label': 'Escolher uma figurinha para o dia', onclick: () => figurinhas(sel) }), ul = h('ul.lista'), vz = h('p.vazio', {}, 'Dia livre.'), i = h('input', { id: 'pd-novo', placeholder: 'Anotar neste dia', 'aria-label': 'Anotar neste dia', autocomplete: 'off' }), dc = h('div.lidos'), li = h('p.pd-l')
  ligarRapido(i, dc, null, () => sel)
  const c = h('section.cartao.pd', { 'aria-label': 'Dia escolhido', 'aria-live': 'polite' }, h('div.pd-t', {}, n, h('div', {}, nm, fe), fig), vz, ul, li, h('div.rodape', { style: { 'align-items': 'flex-start' } }, h('div', { style: { flex: 1, display: 'grid', gap: '7px' } }, i, dc), h('button.rd.forte', { 'aria-label': 'Novo, com todas as opções', onclick: () => editar(null, sel, null) }, ic('mais'))))
  let ant = ''
  c.up = () => {
    const it = itensDe(sel), f = dia(sel).fig, w = DIAS[dt(sel).getDay()], df = entre(hoje(), sel)
    n.textContent = dt(sel).getDate(); nm.textContent = w; fe.textContent = [feriado(sel), df === 0 ? 'hoje' : df === 1 ? 'amanhã' : df === -1 ? 'ontem' : df > 0 ? `daqui a ${df} dias` : `há ${-df} dias`].filter(Boolean).join(', '); fig.replaceChildren(ic(FIGURAS[f] ? f : 'figura')); fig.classList.toggle('on', !!FIGURAS[f]); vz.hidden = it.length > 0
    li.textContent = dia(sel).linha ? `"${dia(sel).linha}"` : ''; li.hidden = !li.textContent
    if (ant !== sel) { ul.replaceChildren(); if (ant && !calmo.matches) c.animate([{ opacity: .3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); ant = sel }
    sinc(ul, it, p => p.k, p => linhaItem(p, sel), (e, p) => mudaItem(e, p, sel))
  }
  return c
}
function figurinhas(d) {
  const at = dia(d).fig, poe = f => { const df = S.lote(() => mudaDia(d, x => { if (f) x.fig = f; else delete x.fig })); j.close(); aviso(f ? 'Figurinha colada' : 'Figurinha tirada', df) }
  const j = janela(`Figurinha, ${dataCurta(d)}`, h('div.form', {}, h('div.figs', {}, Object.entries(FIGURAS).map(([k, n]) => h('button', { 'aria-pressed': String(k === at), onclick: () => poe(k) }, ic(k), n))), at && h('button.bt', { onclick: () => poe('') }, 'Tirar')))
}

/* ---- mês ---- */
function upMes() {
  const ini = segunda(mes), cel = innerWidth < 768, max = cel ? 3 : innerHeight > 860 ? 4 : 3, foco = document.activeElement?.dataset?.dia
  const nSem = Math.ceil((entre(ini, somaMes(mes, 1))) / 7); grade.style.setProperty('--n', nSem)
  grade.replaceChildren(...Array.from({ length: nSem * 7 }, (_, i) => {
    const d = soma(ini, i), it = itensDe(d), fe = feriado(d), fora = d.slice(0, 7) !== mes.slice(0, 7), f = dia(d).fig, w = dt(d).getDay(), cabe = it.length > max ? max - 1 : max
    const c = h('div.md' + (fora ? '.fora' : '') + (d === hoje() ? '.hj' : '') + (d === sel ? '.sel' : '') + (w === 0 || fe ? '.fds' : ''), { 'data-d': d },
      h('button.md-b', { 'data-dia': d, 'aria-label': `${dt(d).getDate()} de ${MESES[dt(d).getMonth()]}${fe ? ', ' + fe : ''}, ${it.length} ${it.length === 1 ? 'item' : 'itens'}`, 'aria-pressed': String(d === sel), onclick() { if (arr) return; if (d === sel) return editar(null, d, null); sel = d; if (fora) { const l = d > mes ? 1 : -1; mes = d.slice(0, 8) + '01'; troca(l) } up() }, onkeydown: teclas }, h('b', {}, dt(d).getDate()), fe && h('small', {}, fe)),
      FIGURAS[f] && h('i.md-f', { 'aria-hidden': 'true' }, ic(f)),
      h('div.md-i', {}, it.slice(0, cabe).map(p => { const e = h('button.mb' + (p.feito ? '.feito' : '') + (p.lem ? '.lem' : '') + (recem === p.k ? '.cai' : ''), { tabIndex: -1, style: corDe(p.q), onclick: () => { if (arr) return; if (cel && d !== sel) { sel = d; up() } else { sel = d; up(); editar(p.k, d) } } }, p.t); pegaBarra(e, p, d); return e }), it.length > cabe && h('span.mb-m', {}, `+${it.length - cabe}`)))
    return c
  }))
  recem = null; if (foco) grade.querySelector(`[data-dia="${foco}"]`)?.focus({ preventScroll: true })
}
function teclas(e) { const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!n) return; e.preventDefault(); sel = soma(sel, n); mes = sel.slice(0, 8) + '01'; up(); grade.querySelector(`[data-dia="${sel}"]`)?.focus() }
/* muda um item de dia; repetido muda só aquela vez */
function mover(p, d0, d1) {
  return S.lote(() => {
    if (p.lem) return S.muda(p.k, {}, x => { x.d = d1; x.ed = Date.now() })
    if (p.r?.length) { S.muda(p.k, {}, x => { x.x ??= {}; x.x[d0] = 1 }); const { k, r, x, f, feito, dia: _, ...resto } = p; recem = 'ev-' + novoId(); return S.set(recem, { ...resto, d: d1, ed: Date.now(), ...(feito ? { f: { [d1]: 1 } } : {}) }) }
    recem = p.k; S.muda(p.k, {}, x => { x.d = d1; x.ed = Date.now(); if (x.f?.[d0]) { delete x.f[d0]; x.f[d1] = 1 } })
  })
}
function pegaBarra(e, p, d0) {
  e.addEventListener('pointerdown', ev => {
    if (ev.button) return
    const toque = ev.pointerType === 'touch', x0 = ev.clientX, y0 = ev.clientY, r = e.getBoundingClientRect(); let vivo = false, cl, alvo = null, t = 0, incl = 0, xa = x0
    const trava = m => m.preventDefault()
    const comeca = () => { vivo = arr = true; navigator.vibrate?.(12); addEventListener('touchmove', trava, { passive: false }); cl = e.cloneNode(true); cl.classList.add('voa'); cl.style.cssText += `;position:fixed;z-index:50;left:${r.left}px;top:${r.top}px;width:${Math.max(r.width, 90)}px`; document.body.append(cl); e.style.opacity = .25 }
    const mv = m => {
      const x = m.clientX, y = m.clientY; if (!vivo) { if (Math.hypot(x - x0, y - y0) < (toque ? 9 : 5)) return; if (toque) return fim(); comeca() }
      incl += (lim((x - xa) * 1.4, -10, 10) - incl) * .4; xa = x; cl.style.transform = `translate(${x - x0}px,${y - y0}px) rotate(${incl}deg) scale(1.06)`
      const c = document.elementFromPoint(x, y)?.closest?.('.md'); if (c !== alvo) { alvo?.classList.remove('alvo'); alvo = c; c?.classList.add('alvo') }
    }
    const fim = m => {
      clearTimeout(t); removeEventListener('pointermove', mv); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); removeEventListener('touchmove', trava); if (!vivo) return
      cl.remove(); alvo?.classList.remove('alvo'); e.style.opacity = ''; setTimeout(() => { arr = false }, 40)
      const d1 = alvo?.dataset.d; if (m?.type !== 'pointerup' || !d1 || d1 === d0) return
      const df = mover(p, d0, d1); sel = d1; aviso(`${p.t} mudou para ${quando(d1)}${p.r?.length ? ' (só esta vez)' : ''}`, df); setTimeout(up, 50)
    }
    addEventListener('pointermove', mv); addEventListener('pointerup', fim); addEventListener('pointercancel', fim); if (toque) t = setTimeout(comeca, 280)
  })
  e.addEventListener('contextmenu', m => m.preventDefault())
}
/* passar o dedo para o lado troca o mês */
function passar(el, anda) {
  let x0 = 0, y0 = 0, on = 0, id = null
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; x0 = e.clientX; y0 = e.clientY; on = 1; id = e.pointerId })
  addEventListener('pointermove', e => { if (!on || e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (arr) { on = 0; el.style.transform = ''; return } if (on === 1) { if (Math.abs(dy) > 12) on = 0; else if (Math.abs(dx) > 12) on = 2; else return } if (on === 2) { el.style.transform = `translateX(${dx * .6}px)`; el.style.opacity = 1 - Math.min(.6, Math.abs(dx) / 420) } })
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId !== id) return; const dx = e.clientX - x0; el.style.transform = el.style.opacity = ''; if (on === 2 && t === 'pointerup' && Math.abs(dx) > 56) { anda(dx < 0 ? 1 : -1); arr = true; setTimeout(() => { arr = false }, 40) } on = 0; id = null })
}
function escolherMes() {
  let a = +(modo === 'semana' ? Semana.base() : mes).slice(0, 4); const n = h('b', { style: { font: '400 30px/1 Anton' } }), g = h('div.anos')
  const pinta = () => { n.textContent = a; g.replaceChildren(...MESES.map((m, i) => { const p = `${a}-${String(i + 1).padStart(2, '0')}-01`, q = Array.from({ length: 42 }, (_, j) => soma(segunda(p), j)); return h('button', { 'aria-label': `${m} de ${a}`, 'aria-current': p === hoje().slice(0, 8) + '01' ? 'date' : null, onclick() { j.close(); const l = p > mes ? 1 : -1; if (modo === 'semana') return Semana.irPara(p), up(); mes = p; sel = p === hoje().slice(0, 8) + '01' ? hoje() : p; troca(l); up() } }, h('b', {}, m.slice(0, 3)), h('span', { 'aria-hidden': 'true' }, q.map(d => h('i' + (d.slice(0, 7) !== p.slice(0, 7) ? '.x' : d === hoje() ? '.hj' : S.modo && itensDe(d).some(p => !p.r?.length) ? '.on' : ''))))) })) }
  const j = janela('Ir para', h('div.form', {}, h('div.linha', { style: { 'justify-content': 'center', gap: '18px' } }, h('button.bt-ico', { 'aria-label': 'Ano anterior', onclick() { a--; pinta() } }, ic('esq')), n, h('button.bt-ico', { 'aria-label': 'Próximo ano', onclick() { a++; pinta() } }, ic('dir'))), g)); j.style.width = 'min(620px,calc(100vw - 24px))'; pinta()
}

/* ---- lista ---- */
function upLista() {
  const q = busca.value.trim().toLowerCase(), H = hoje(), g = []
  if (q) { const ac = [...S.todos('ev-').map(([k, e]) => ({ k, ...e, dia: e.d, feito: !!e.f?.[e.d] })), ...S.todos('tar-').map(([k, t]) => ({ k, ...t, lem: 1, i: t.h ?? null, u: 30, dia: t.d || '', feito: !!t.f }))].filter(x => `${x.t} ${x.n || ''}`.toLowerCase().includes(q)).sort((a, b) => a.dia < b.dia ? 1 : -1).slice(0, 60); for (const x of ac) { const u = g.at(-1); if (u?.d === x.dia) u.it.push(x); else g.push({ d: x.dia, it: [x] }) } }
  else for (let i = 0; i < quantos; i++) { const d = soma(H, i), it = itensDe(d), f = feriado(d); if (it.length || f || i === 0) g.push({ d, it, f }) }
  lista.nextSibling.hidden = !!q
  lista.replaceChildren(...(g.length ? g : [{}]).map(x => !x.it ? h('p.vazio', {}, 'Nada com essas palavras.') : h('div.lis-d' + (x.d === H ? '.hj' : ''), {}, h('div.lis-n', {}, x.d ? [h('b', {}, dt(x.d).getDate()), h('span', {}, `${DIA3[dt(x.d).getDay()]}, ${MESES[dt(x.d).getMonth()].slice(0, 3)}${x.d.slice(0, 4) !== H.slice(0, 4) ? ' ' + x.d.slice(0, 4) : ''}`)] : h('span', {}, 'sem data')), h('div', {}, x.f && h('p.pd-f', {}, x.f), h('ul.lista', {}, x.it.map(p => { const e = linhaItem(p, x.d); mudaItem(e, p, x.d); return e })), !x.it.length && !x.f && h('p.vazio', { style: { 'padding-top': '9px' } }, 'Nada para hoje.')))))
}

export function up() {
  if (arr) return
  for (const b of bts) { const s = b.dataset.m === modo; b.setAttribute('aria-pressed', s) }
  document.body.dataset.agenda = modo; vMes.hidden = modo !== 'mes'; vSem.hidden = modo !== 'semana'; vLis.hidden = modo !== 'lista'
  const d = dt(mes); tit.replaceChildren(...(modo === 'semana' ? [Semana.titulo()] : modo === 'lista' ? ['Próximos dias'] : [MESES[d.getMonth()], h('small', {}, d.getFullYear())]))
  voltar.parentNode.hidden = modo === 'lista'; voltar.disabled = modo === 'semana' ? Semana.atual() : mes === hoje().slice(0, 8) + '01' && sel === hoje()
  if (modo === 'mes') { upMes(); painel.up() } else if (modo === 'semana') Semana.up(); else upLista()
}
export function chegou() { if (modo === 'semana') Semana.chegou() }
/* abre a agenda num dia (usado pelos avisos) */
export function abrirDia(d) { sel = d; mes = d.slice(0, 8) + '01'; modo = 'mes' }

/* ---- janela de criar e editar ---- */
export function editar(k, d, i = null, ini = {}) {
  const lem0 = k ? k.startsWith('tar-') : i == null || ini.lem || ini.tipo === 'tarefa', e = k ? S.get(k, {}) : { t: ini.t || '', d, i: i ?? undefined, h: i ?? undefined, u: ini.u || 60, r: ini.r, l: ini.l }, rep = new Set(e.r || [])
  let lem = !!lem0, cor = e.q || ''; const m0 = lem0 ? e.h : e.i, hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const av = new Set(e.l ?? avisosDe({ lem: lem0, i: m0 })), t = h('input', { id: 'ed-t', value: e.t, placeholder: 'O que é?', maxLength: 90 }), da = h('input', { id: 'ed-d', type: 'date', value: d || '' }), ho = h('input', { id: 'ed-h', type: 'time', value: m0 != null ? hm(m0) : '' }), du = h('select', { id: 'ed-u' }), nt = h('textarea', { id: 'ed-n', value: e.n || '', placeholder: 'Endereço, telefone, o que levar', maxLength: 2000, style: { 'min-height': '74px' } })
  for (const m of [...new Set([15, 30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480, e.u || 60])].sort((a, b) => a - b)) du.append(h('option', { value: m, selected: m === (e.u || 60) }, m < 60 ? m + ' min' : hora(m)))
  const liga = (set, v) => b => { set.has(v) ? set.delete(v) : set.add(v); b.setAttribute('aria-pressed', set.has(v)) }
  const chip = (set, v, txt, nome) => { const f = liga(set, v), b = h('button', { 'aria-pressed': String(set.has(v)), 'aria-label': nome || null, onclick: () => f(b) }, txt); return b }
  const dr = h('div.dias-r', { role: 'group', 'aria-label': 'Repetir em' }, [1, 2, 3, 4, 5, 6, 0].map(w => chip(rep, w, DIA3[w], 'Repetir: ' + DIAS[w])))
  const avs = h('div.chips', { role: 'group', 'aria-label': 'Avisar' }, [...AVISOS, ...[...av].filter(x => !AVISOS.some(a => a[0] === x)).map(x => [x, x % 1440 ? x % 60 ? x + ' min antes' : x / 60 + ' h antes' : x / 1440 + ' dias antes'])].map(([v, n]) => chip(av, v, n)))
  const cs = h('div.cores', { role: 'group', 'aria-label': 'Cor' }, ['', ...Object.keys(LUZES)].map(q => { const b = h('button', { 'aria-pressed': String(q === cor), 'aria-label': q ? LUZES[q] : 'Cor da sua luz', style: corDe(q), onclick() { cor = q; for (const x of cs.children) x.setAttribute('aria-pressed', x === b) } }, h('i')); return b }))
  const cr = h('button.vt', { 'aria-pressed': String(!!e.cr), 'aria-label': 'Mostrar contagem regressiva', onclick: () => cr.setAttribute('aria-pressed', cr.getAttribute('aria-pressed') !== 'true') }, h('i', {}, ic('visto')))
  const bloco = (n, x) => h('div.campo', {}, n, x), bDu = h('label.campo', {}, 'Dura', du), bRep = bloco('Repetir em', dr), tp = h('div.pilula.tipo', { role: 'group', 'aria-label': 'Tipo' }, [['Lembrete', true], ['Plano com hora', false]].map(([n, v]) => h('button.bt', { onclick() { lem = v; if (!v && !ho.value) ho.value = '09:00'; ve() } }, n)))
  const ve = () => { bDu.hidden = bRep.hidden = lem; [...tp.children].forEach((b, x) => b.setAttribute('aria-pressed', String((x === 0) === lem))) }
  const salva = ev => {
    ev?.preventDefault(); if (!t.value.trim()) return t.focus(); if (!lem && (!da.value || !ho.value)) return (da.value ? ho : da).focus()
    const mn = ho.value ? ho.value.split(':').reduce((a, b) => a * 60 + +b, 0) : null, r = [...rep].sort(), novo = !k; k ||= (lem ? 'tar-' : 'ev-') + novoId()
    if (lem && mn != null && !da.value) da.value = hoje()
    const df = S.lote(() => S.muda(k, novo ? { em: Date.now() } : {}, x => {
      x.t = t.value.trim(); x.l = [...av].sort((a, b) => a - b); x.ed = Date.now(); for (const [c, v] of [['q', cor], ['n', nt.value.trim()], ['cr', cr.getAttribute('aria-pressed') === 'true' ? 1 : 0]]) if (v) x[c] = v; else delete x[c]
      if (lem) { if (da.value) x.d = da.value; else delete x.d; if (mn != null) x.h = mn; else delete x.h; return }
      x.i = mn; x.u = Math.min(+du.value, 1440 - mn); if (r.length) { x.r = r; x.d = novo || !e.r?.length ? da.value : e.d } else { delete x.r; delete x.x; x.d = da.value }
    }))
    recem = k; j.close(); if (novo && da.value) leva({ d: da.value, i: mn, r: r.length && !lem }); aviso(novo ? (da.value ? `Marcado para ${quando(da.value)}${mn != null ? ', ' + hora(mn) : ''}` : 'Guardado em Hoje') : 'Mudança guardada', df)
  }
  const apaga = todos => { const df = S.lote(() => todos ? S.del(k) : S.muda(k, {}, x => { x.x ??= {}; x.x[d] = 1 })); j.close(); aviso(todos ? 'Apagado' : `Tirado ${noDia(d)}`, df) }
  const j = janela(k ? 'Editar' : 'Novo', h('form.form', { onsubmit: salva }, !k && tp, h('label.campo', {}, 'O que é', t), h('div.duas', {}, h('label.campo', {}, 'Dia', da), h('label.campo', {}, lem0 ? 'Hora, se tiver' : 'Começa', ho)), bDu, bRep, bloco('Avisar', avs), h('label.campo', {}, 'Anotação', nt), bloco('Cor', cs), h('div.item', {}, cr, h('span', { style: { 'font-size': '15px' } }, 'Mostrar quantos dias faltam')),
    h('div.linha.pe-j', {}, k && h('button.bt', { onclick: () => apaga(!e.r?.length) }, ic('lixo'), e.r?.length ? 'Só este dia' : 'Apagar'), k && e.r?.length && h('button.bt', { onclick: () => apaga(true) }, 'Todos'), h('button.bt.forte', { type: 'submit', style: { 'margin-left': 'auto' }, onclick: salva }, 'Salvar'))))
  ve(); if (!k) t.focus()
}
