/* Tela Treino (o Forja dentro do painel): treinos, receitas, compras, metas de comida, medidas e estudos.
   O símbolo de lâminas acende de baixo para cima conforme as séries do dia são feitas. */
import { $, h, svg, ic, S, cfg, dia, mudaDia, hoje, soma, dt, DIAS, MESES, hora, num, lim, rola, aviso, janela, calmo, dataCurta, novoId } from './base.js'
import { cartao, visto, sinc, segurar, tocar, abreSom } from './hoje.js'
import { CURSO, VIDEO, GRUPO, RECEITAS, DIA, COMPRAS, PROGRAMAS, REFS } from './treino-dados.js'

const CALC = { sexo: 'm', idade: 30, altura: 170, peso: 70, atividade: 1.5, objetivo: -.1, prot: '2', gord: .85, bf: null, refeicoes: 5, ciclo: false }
const PADRAO = { prog: 'base', sem: 1 }
const T = () => ({ ...PADRAO, ...S.get('treino', {}) }), muda = fn => S.muda('treino', PADRAO, fn)
const programa = () => PROGRAMAS.find(p => p.id === T().prog) || PROGRAMAS[0]
const diaDo = d => programa().dias.find(x => x.js === dt(d).getDay())
const seriesDe = ex => T().sem === 8 ? Math.max(1, Math.ceil(ex.series / 2)) : ex.series
const chave = x => programa().id + ':' + x.id
const relogio = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
export function andamento(d = hoje(), x = diaDo(d)) { const m = dia(d).tr?.[chave(x)] || {}; let total = 0, ok = 0; x.ex.forEach((e, n) => { const s = seriesDe(e); total += s; ok += Math.min(s, m[n] || 0) }); return { x, total, ok, m } }
function regra() {
  const s = T().sem
  if (programa().id === 'forca') return s <= 2 ? `Semana ${s}, técnica: cargas leves nos principais, parando com 3 repetições de folga.` : s <= 4 ? `Semana ${s}, base de força: principais com 2 a 3 repetições de folga (esforço 7 a 8 em 10).` : s <= 7 ? `Semana ${s}, força: principais com 1 a 2 repetições de folga (esforço 8 a 9 em 10). Acessórios sem chegar à falha.` : 'Semana 8, semana leve: mesmas cargas, metade das séries. Sem testar carga máxima.'
  return s <= 2 ? `Semana ${s}, readaptação: carga leve, parando com 3 repetições de folga.` : s === 8 ? 'Semana 8, semana leve: mesmas cargas, 2 séries por exercício.' : `Semana ${s}, progressão: pare com 1 a 2 repetições de folga.`
}
/* o símbolo: a imagem original, com uma luz por cima que sobe (progresso) e outra que segue o ponteiro */
export function laminas(cls = '') {
  const e = h('div.lam' + cls, { 'aria-hidden': 'true' }, h('img', { src: 'img/laminas.webp', alt: '', width: 627, height: 1072 }), h('i.lam-f'), h('i.lam-b'), h('i.lam-g'))
  e.nivel = v => e.style.setProperty('--n', v); return e
}

/* ---- cronômetro de descanso: segue valendo em qualquer tela ---- */
let cr = null
export function descansar(seg, nome) {
  abreSom(); clearInterval(cr?.t); const cx = $('#descanso'), n = h('b'), tx = h('span', {}, 'Descanso: ' + nome), b = h('i'); const fim = Date.now() + seg * 1000
  const para = () => { clearInterval(cr?.t); cr = null; cx.hidden = true }
  cx.replaceChildren(b, n, tx, h('button.bt', { onclick: para }, 'Parar')); cx.hidden = false; cx.classList.remove('fim')
  const tique = () => { const r = Math.max(0, (fim - Date.now()) / 1000); n.textContent = relogio(Math.ceil(r)); b.style.transform = `scaleX(${r / seg})`; if (r > 0) return; clearInterval(cr.t); cx.classList.add('fim'); tx.textContent = 'Descanso terminou. Próxima série.'; tocar(); navigator.vibrate?.([200, 100, 200]); const eu = cr; setTimeout(() => { if (cr === eu) para() }, 7000) }
  cr = { t: setInterval(tique, 200) }; tique()
}

/* ================= TREINO ================= */
let escolhido = null
function vTreino() {
  const oi = h('p.oi'), foco = h('p.tr-f'), rg = h('p.tr-r'), nm = h('span'), de = h('small'), lam = laminas('.grande'), kc = h('p.tr-k')
  const hero = h('section.cartao.tr-h', { 'aria-label': 'Treino do dia' }, h('div.tr-t', {}, oi, foco, rg, h('div.linha', { style: { gap: '8px 22px', 'align-items': 'baseline' } }, h('div.nume', { 'aria-live': 'polite' }, nm, de), kc)), lam)
  const dias = h('div.tr-d', { role: 'group', 'aria-label': 'Dia do treino' }), pg = h('select', { id: 'tr-prog', onchange() { muda(t => { t.prog = pg.value }); acertaAgenda() } }, PROGRAMAS.map(p => h('option', { value: p.id }, p.nome))), sm = h('select', { id: 'tr-sem', onchange() { muda(t => { t.sem = +sm.value }) } }, Array.from({ length: 8 }, (_, i) => h('option', { value: i + 1 }, `Semana ${i + 1}: ${i < 2 ? 'readaptação' : i < 7 ? 'progressão' : 'semana leve'}`)))
  const sobre = h('div.tr-s'), ul = h('ol.exs'), limpa = h('button.bt', { onclick() { const a = ver(), d = S.lote(() => mudaDia(hoje(), x => { if (x.tr) delete x.tr[chave(a)]; if (a === diaDo(hoje())) delete x.tp })); aviso('Séries desmarcadas', d) } }, 'Desmarcar este treino')
  const ver = () => programa().dias.find(d => d.id === escolhido) || diaDo(hoje())
  const c1 = cartao('tr-c', 'pulso', 'O plano', h('div.duas', {}, h('label.campo', {}, 'Programa', pg), h('label.campo', {}, 'Semana do ciclo', sm)), dias, sobre)
  const marca = (n, k) => {
    const x = ver(), ex = x.ex[n], a = andamento(hoje(), x), antes = a.m[n] || 0, v = antes >= k ? k - 1 : k
    mudaDia(hoje(), d => { d.tr ??= {}; (d.tr[chave(x)] ??= {})[n] = v; if (x === diaDo(hoje()) && !x.descanso) d.tp = (a.ok - Math.min(antes, seriesDe(ex)) + v) / a.total })
    if (v > antes) { navigator.vibrate?.(10); if (a.ok - antes + v >= a.total) { aviso('Treino completo. Mandou bem.'); if (!calmo.matches) lam.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 900 }) } else if (ex.descanso && v < seriesDe(ex)) descansar(ex.descanso, ex.nome) }
  }
  function linha(ex, n) {
    const cg = h('input', { id: 'cg-' + novoId(), inputMode: 'decimal', placeholder: 'kg', 'aria-label': `Carga de ${ex.nome}, em quilos`, onchange() { const v = parseFloat(cg.value.replace(',', '.')); muda(t => { t.cargas ??= {}; if (v >= 0 && v <= 500) t.cargas[ex.nome] = v; else delete t.cargas[ex.nome] }) } })
    return h('li.cartao.ex', {}, h('div.ex-c', {}, h('h3', {}, ex.nome, ex.principal && h('span.selo', {}, 'Principal')), h('p.ex-d')), ex.obs && h('p.ex-o', {}, ex.obs), h('div.srs', { role: 'group', 'aria-label': 'Séries de ' + ex.nome }), h('div.ex-a', {}, !ver().descanso && h('label.cg', {}, h('span', {}, 'Carga'), cg, 'kg'), ex.descanso > 0 && h('button.bt', { onclick: () => descansar(ex.descanso, ex.nome) }, ic('relogio'), relogio(ex.descanso)), h('a.bt', { href: CURSO + VIDEO[ex.grupo], target: '_blank', rel: 'noopener', 'aria-label': `Ver execução de ${ex.nome}: abre o módulo ${GRUPO[ex.grupo]} do curso` }, 'Ver execução')))
  }
  /* máxima estimada, fórmula de Epley */
  const rc = h('input', { id: 'rm-c', inputMode: 'decimal', placeholder: '80' }), rr = h('input', { id: 'rm-r', inputMode: 'numeric', placeholder: '5' }), rv = h('span'), rt = h('p.vazio')
  const meio = v => num(Math.round(v * 2) / 2, 1), rm = salva => { const c = parseFloat(rc.value.replace(',', '.')), r = parseInt(rr.value, 10), ok = c > 0 && c <= 500 && r >= 1 && r <= 12, m = ok ? r === 1 ? c : c * (1 + r / 30) : 0; rola(rv, meio(m)); rt.textContent = ok ? `Para 4 a 6 repetições, use perto de ${meio(m * .85)} kg. Para 8 a 12, perto de ${meio(m * .72)} kg.` : rr.value && !(r >= 1 && r <= 12) ? 'Use de 1 a 12 repetições: acima disso a estimativa erra muito.' : 'Digite a carga e as repetições da sua melhor série.'; if (ok && salva) muda(t => { t.rm = { c, r } }) }
  rc.oninput = rr.oninput = () => rm(false); rc.onchange = rr.onchange = () => rm(true)
  const cRm = cartao('tr-m', 'f_treino', 'Quanto você levanta em 1 repetição', h('div.lado', { style: { 'align-items': 'center', 'justify-content': 'flex-start' } }, h('label.campo', {}, 'Carga (kg)', rc), h('label.campo', {}, 'Repetições', rr), h('div.nume', { style: { 'margin-left': 'auto' } }, rv, h('small', {}, 'kg'))), rt)
  const cRg = cartao('tr-g', 'visto', 'Regras que valem sempre', h('dl.rgs', {}, [['Progressão de carga', 'Quando todas as séries chegarem ao topo da faixa de repetições, suba a menor carga possível na semana seguinte e volte ao início da faixa.'], ['Ombros', 'Rotação externa antes de todo treino de superiores e pegada neutra nos desenvolvimentos. Dor acima de 3 em 10: troque o exercício. Se durar mais de 2 semanas, procure ortopedista ou fisioterapeuta.'], ['Fora da academia', 'De 8 a 10 mil passos por dia. Quarta e domingo, 30 minutos de caminhada em ritmo que permita conversar.']].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])))
  const ag = h('button.bt.forte', { onclick: porNaAgenda }, ic('semana')), agT = h('p.vazio'), cAg = cartao('tr-a', 'semana', 'Treinos na agenda', agT, ag)
  const v = h('div.g-tr', {}, hero, c1, h('div.exs-w', {}, ul, h('div.linha', { style: { 'justify-content': 'space-between' } }, limpa, h('p.vazio', { style: { flex: '1 1 260px' } }, '"Ver execução" abre o módulo do grupo muscular no curso Team Icaro. É preciso estar logado lá.'))), cRm, cAg, cRg)
  let ant = ''
  v.up = () => {
    const x = ver(), hj = diaDo(hoje()), a = andamento(hoje(), x), t = T(), p = programa(), C = conta(t.calc || CALC)
    oi.textContent = x === hj ? `Hoje, ${DIAS[x.js]}` : `Treino de ${DIAS[x.js]}`; foco.textContent = x.foco; rg.textContent = x.descanso ? 'Dia de descanso. O corpo cresce na recuperação, não na série.' : regra()
    rola(nm, a.ok); de.textContent = `de ${a.total} ${a.total === 1 ? 'série' : 'séries'}`; kc.textContent = C.falha ? '' : `meta de ${num(C.meta)} kcal`; lam.nivel(a.total ? a.ok / a.total : 0)
    pg.value = p.id; sm.value = t.sem
    sinc(dias, p.dias, d => d.id, d => h('button', { onclick() { escolhido = d.id; v.up(); if (!calmo.matches) ul.animate([{ opacity: .2, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }) } }, h('b'), h('span')), (b, d) => { b.children[0].textContent = d.curto; b.children[1].textContent = d.foco; b.setAttribute('aria-label', d.nome); b.setAttribute('aria-pressed', String(d === x)); b.classList.toggle('hj', d === hj); b.classList.toggle('dsc', !!d.descanso) })
    if (ant !== p.id + x.id) {
      ant = p.id + x.id; ul.replaceChildren(...x.ex.map(linha))
      sobre.replaceChildren(h('p', {}, p.resumo + ' ' + p.quando), h('ul', {}, p.porque.map(q => h('li', {}, q.texto + ' ', h('button', { onclick: () => abrirEstudo(q.ref) }, 'Ver o estudo')))))
    }
    x.ex.forEach((ex, n) => {
      const li = ul.children[n], s = seriesDe(ex), f = Math.min(s, a.m[n] || 0), g = li.querySelector('.srs'), cg = li.querySelector('.cg input'); li.querySelector('.ex-d').textContent = `${s} × ${ex.reps}`; li.classList.toggle('ok', f === s)
      if (g.children.length !== s) g.replaceChildren(...Array.from({ length: s }, (_, k) => h('button', { 'aria-label': `Série ${k + 1} de ${s}`, onclick: () => marca(n, k + 1) }, k + 1)))
      ;[...g.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k < f))); if (cg && document.activeElement !== cg) cg.value = t.cargas?.[ex.nome] != null ? num(t.cargas[ex.nome]) : ''
    })
    if (document.activeElement !== rc && document.activeElement !== rr) { rc.value = t.rm ? num(t.rm.c) : ''; rr.value = t.rm?.r ?? '' } rm(false)
    const tem = S.todos('ev-treino-').length; agT.textContent = tem ? 'Seus treinos estão na agenda e avisam como os outros planos. Trocar de programa muda os nomes lá também.' : 'Coloque os 5 treinos da semana na agenda, com aviso antes da hora.'; ag.lastChild.nodeType === 3 && ag.lastChild.remove(); ag.append(tem ? 'Mudar o horário' : 'Pôr na agenda')
  }
  return v
}
function acertaAgenda() { for (const d of programa().dias) { const k = 'ev-treino-' + d.js; if (S.get(k)) S.muda(k, {}, e => { e.t = 'Treino: ' + d.foco }) } }
function porNaAgenda() {
  const at = S.todos('ev-treino-')[0]?.[1], hr = h('input', { id: 'ta-h', type: 'time', value: at ? `${String(Math.floor(at.i / 60)).padStart(2, '0')}:${String(at.i % 60).padStart(2, '0')}` : '18:00' }), du = h('select', { id: 'ta-d' }, [45, 60, 75, 90, 120].map(m => h('option', { value: m, selected: m === (at?.u || 75) }, m < 60 ? m + ' min' : hora(m))))
  const ok = e => { e?.preventDefault(); if (!hr.value) return; const i = hr.value.split(':').reduce((a, b) => a * 60 + +b, 0); j.close(); const d = S.lote(() => { for (const x of programa().dias) if (!x.descanso) S.muda('ev-treino-' + x.js, { d: hoje() }, e => { e.t = 'Treino: ' + x.foco; e.i = i; e.u = Math.min(+du.value, 1440 - i); e.r = [x.js]; e.ed = Date.now() }) }); aviso(`Treinos na agenda às ${hora(i)}`, d) }
  const j = janela('Treinos na agenda', h('form.form', { onsubmit: ok }, h('div.duas', {}, h('label.campo', {}, 'Começa', hr), h('label.campo', {}, 'Dura', du)), h('p.vazio', {}, `Entram ${programa().dias.filter(x => !x.descanso).map(x => DIAS[x.js]).join(', ')}, toda semana.`), h('div.linha', {}, at && h('button.bt', { onclick() { j.close(); const d = S.lote(() => S.todos('ev-treino-').forEach(([k]) => S.del(k))); aviso('Treinos tirados da agenda', d) } }, 'Tirar'), h('button.bt.forte', { type: 'submit', style: { 'margin-left': 'auto' }, onclick: ok }, 'Guardar'))))
}

/* ================= RECEITAS ================= */
function quantia(q, u, f) {
  if (!q) return ''; let v = q * f
  if (u === 'g' || u === 'ml') { v = v >= 100 ? Math.round(v / 10) * 10 : Math.max(5, Math.round(v / 5) * 5); return v >= 1000 ? num(v / 1000, 2) + (u === 'g' ? ' kg de ' : v >= 2000 ? ' litros de ' : ' litro de ') : `${num(v)} ${u} de ` }
  v = Math.max(.5, Math.round(v * 2) / 2); if (!u) return (v === .5 ? '1/2' : num(v, 1)) + ' '
  return `${v === .5 ? 'meia' : num(v, 1)} ${v > 1 ? u.replace('colher', 'colheres') : u} de `
}
function vReceitas() {
  const tk = DIA.reduce((a, d) => a + d.kcal, 0), tp = DIA.reduce((a, d) => a + d.p, 0)
  const soma2 = h('section.cartao.rc-d', { 'aria-label': 'Soma do dia' }, h('div.rc-t', {}, h('div.nume', {}, num(tk), h('small', {}, 'kcal')), h('p', {}, `${tp} g de proteína nas cinco refeições`)), h('div.rc-b', {}, DIA.map(d => h('div', { style: { 'flex-grow': d.kcal } }, h('i'), h('b', {}, d.nome), h('span', {}, `${num(d.kcal)} kcal, ${d.p} g`)))))
  const cs = RECEITAS.map(r => {
    let n = r.porcoes; const po = h('b', { 'aria-live': 'polite' }), ul = h('ul.ing'), mx = v => { n = lim(n + v, 1, 14); pinta() }, pinta = () => { po.textContent = `${n} ${n === 1 ? 'porção' : 'porções'}`; ul.replaceChildren(...r.ing.map(g => { const q = quantia(g.q, g.u, n / r.porcoes); return h('li', {}, q && h('b', {}, q.trim() + ' '), g.n) })) }; pinta()
    const ol = h('ol.pas', {}, r.passos.map(p => h('li', {}, h('button', { 'aria-pressed': 'false', onclick(e) { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true') } }, p))))
    return h('details.cartao.rec', { id: 'rec-' + r.id }, h('summary', {}, h('div', {}, h('span', {}, r.refeicao), h('h3', {}, r.nome)), h('div.rec-m', {}, h('div.nume', {}, num(r.macros.kcal), h('small', {}, 'kcal')), h('span', {}, `${r.macros.p} g de proteína`), h('span', {}, r.tempo))),
      h('div.rec-c', {}, h('div', {}, h('div.linha', { style: { 'justify-content': 'space-between' } }, h('h4', {}, 'Ingredientes'), h('div.linha', { style: { gap: '4px', 'flex-wrap': 'nowrap' } }, segurar('', 'Menos porções', 'menos', () => mx(-1)), po, segurar('', 'Mais porções', 'mais', () => mx(1)))), ul, h('dl.mac', {}, [['Uma porção', r.porcao], ['Proteína', r.macros.p + ' g'], ['Carboidrato', r.macros.c + ' g'], ['Gordura', r.macros.g + ' g']].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b))))),
        h('div', {}, h('h4', {}, 'Passo a passo'), h('p.vazio', {}, 'Toque num passo quando terminar.'), ol, h('p.rec-g', {}, r.guarda), r.nota && h('p.vazio', {}, r.nota))))
  })
  const v = h('div.g-tr', {}, h('p.frase.tr-frase', {}, 'Duas receitas grandes resolvem os almoços e os jantares. Tudo sem lactose, sem carne de porco, sem atum e sem café.'), soma2, h('div.recs', {}, cs)); v.up = () => {}; return v
}

/* ================= COMPRAS ================= */
function vCompras() {
  const ul = h('ul.cps'), tr = h('div.trilho', {}, h('i')), n = h('span'), de = h('small', {}, `de ${COMPRAS.length} itens`)
  COMPRAS.forEach(([a, q, p], i) => { const tg = v => muda(t => { t.compras ??= {}; if (v) t.compras[i] = 1; else delete t.compras[i] }), b = visto(a, false, tg); ul.append(h('li', {}, b, h('button.tx', { tabIndex: -1, onclick: () => b.click() }, h('b', {}, a), h('small', {}, p)), h('span', {}, q))) })
  const c = h('section.cartao.cp', { 'aria-label': 'Compras da semana' }, h('div.linha', {}, h('div.nume', {}, n, de), h('div', { style: { flex: '1 1 160px', display: 'flex' } }, tr), h('button.bt', { onclick() { const d = S.lote(() => muda(t => { delete t.compras })); aviso('Lista limpa', d) } }, 'Desmarcar tudo')), ul)
  const v = h('div.g-tr', {}, h('p.frase.tr-frase', {}, 'Quantidades para 7 dias do cardápio.'), c)
  v.up = () => { const m = T().compras || {}, k = Object.keys(m).length; rola(n, k); tr.firstChild.style.setProperty('--v', k / COMPRAS.length); [...ul.children].forEach((li, i) => { li.children[0].setAttribute('aria-pressed', String(!!m[i])); li.classList.toggle('ok', !!m[i]) }) }
  return v
}

/* ================= CALCULADORA ================= */
export function conta(d) {
  const falha = !(d.idade >= 18 && d.idade <= 100) ? 'Informe uma idade entre 18 e 100 anos.' : !(d.altura >= 120 && d.altura <= 230) ? 'Informe a altura em centímetros, entre 120 e 230.' : !(d.peso >= 35 && d.peso <= 300) ? 'Informe o peso em quilos, entre 35 e 300.' : d.bf != null && !(d.bf >= 4 && d.bf <= 60) ? 'Gordura corporal: informe um número entre 4 e 60, ou deixe em branco.' : d.prot === 'mm' && d.bf == null ? 'Para calcular a proteína pela massa magra, preencha a gordura corporal.' : ''
  if (falha) return { falha }
  const magra = d.bf == null ? null : d.peso * (1 - d.bf / 100), basal = magra == null ? 10 * d.peso + 6.25 * d.altura - 5 * d.idade + (d.sexo === 'm' ? 5 : -161) : 370 + 21.6 * magra, gasto = basal * d.atividade, piso = Math.ceil(basal / 50) * 50
  let meta = Math.round(gasto * (1 + d.objetivo) / 50) * 50; const noPiso = meta < piso; if (noPiso) meta = piso
  const p = Math.round(d.prot === 'mm' ? magra * 2.6 : d.peso * (+d.prot || 2)), g = Math.round(d.peso * (d.gord || .85)), c = Math.max(0, Math.round((meta - p * 4 - g * 9) / 4)), saldo = meta - Math.round(gasto), pr = Math.round(p / d.refeicoes), alvo = Math.round(d.peso * .4)
  let ritmo
  if (Math.abs(saldo) < 60) ritmo = 'Meta igual ao gasto: o peso tende a ficar estável.'
  else if (saldo < 0) { const kg = -saldo * 7 / 7700, pc = kg / d.peso * 100; ritmo = `Déficit de ${num(-saldo)} kcal por dia, cerca de ${num(kg, 1)} kg a menos por semana (${num(pc, 1)}% do peso).${noPiso ? ' A meta parou no gasto basal, que é o piso desta calculadora.' : ''}${pc > 1 ? ' Passa de 1% por semana: nesse ritmo o risco de perder músculo aumenta.' : pc >= .45 ? ' Está dentro da faixa de 0,5% a 1% usada por fisiculturistas naturais.' : ' Ritmo lento, bom para ganhar força enquanto seca.'}` }
  else ritmo = `Sobra de ${num(saldo)} kcal por dia, cerca de ${num(saldo * 7 / 7700, 1)} kg a mais por semana.`
  return { meta, p, c, g, agua: d.peso * .035, basal, gasto, magra, ritmo, pr, alvo }
}
function vCalc() {
  const esc = (k, nome, ops) => { const g = h('div.chips', { role: 'group', 'aria-label': nome }, ops.map(([v, n]) => h('button', { onclick: () => poe(k, v) }, n))); g.up = d => ops.forEach(([v], i) => g.children[i].setAttribute('aria-pressed', String(d[k] === v))); return [h('div.campo', {}, nome, g), g] }
  const cam = (k, nome, ph) => { const i = h('input', { id: 'ca-' + k, inputMode: 'decimal', placeholder: ph || '', oninput: () => mostra({ ...at(), ...lido() }), onchange: () => poe(k, lido()[k]) }); return [h('label.campo', {}, nome, i), i] }
  const sel = (k, nome, ops, f = x => x) => { const s = h('select', { id: 'ca-' + k, onchange: () => poe(k, f(s.value)) }, ops.map(([v, n]) => h('option', { value: v }, n))); return [h('label.campo', {}, nome, s), s] }
  const at = () => ({ ...CALC, ...T().calc }), poe = (k, v) => muda(t => { t.calc = { ...CALC, ...t.calc, [k]: v } })
  const [e1, g1] = esc('sexo', 'Sexo biológico, para a fórmula', [['m', 'Masculino'], ['f', 'Feminino']]), [e2, g2] = esc('objetivo', 'Qual é o objetivo?', [[-.2, 'Emagrecer'], [-.1, 'Recomposição'], [0, 'Manter'], [.1, 'Ganhar massa']])
  const [c1, i1] = cam('idade', 'Idade'), [c2, i2] = cam('altura', 'Altura (cm)'), [c3, i3] = cam('peso', 'Peso (kg)'), [c4, i4] = cam('bf', 'Gordura corporal (%)', 'se souber')
  const [s1, a1] = sel('atividade', 'Sua rotina', [[1.2, 'Sem treino, sentado quase o dia todo'], [1.375, 'Treino 2 a 3 vezes, rotina sentada'], [1.5, 'Treino 5 vezes, rotina sentada'], [1.55, 'Treino 5 vezes, trabalho em pé'], [1.725, 'Treino pesado e trabalho físico']], Number), [s2, a2] = sel('prot', 'Proteína', [['1.6', '1,6 g por kg (mínimo)'], ['2', '2,0 g por kg (padrão)'], ['2.2', '2,2 g por kg (teto)'], ['mm', '2,6 g por kg magro']]), [s3, a3] = sel('gord', 'Gordura', [[.6, '0,6 g por kg (mais carbo)'], [.85, '0,85 g por kg (equilíbrio)'], [1, '1,0 g por kg (saciedade)']], Number), [s4, a4] = sel('refeicoes', 'Refeições por dia', [3, 4, 5, 6].map(n => [n, n]), Number)
  const cic = visto('Mais carboidrato nos dias de treino', false, v => poe('ciclo', v)), nn = s => { const v = parseFloat(s.replace(',', '.')); return isFinite(v) ? v : null }, lido = () => ({ idade: nn(i1.value), altura: nn(i2.value), peso: nn(i3.value), bf: nn(i4.value) })
  const er = h('p.erro', { role: 'alert', hidden: true }), mt = h('span'), sb = h('p.vazio'), rt = h('p'), dl = h('dl.mac'), ms = [['Proteína', '--c1'], ['Carboidrato', '--c2'], ['Gordura', '--c3']].map(([n, c]) => { const v = h('span'), pc = h('small'), b = h('i', { style: { background: `var(${c})` } }); return { v, pc, b, el: h('div', {}, h('div.nume', {}, v, h('small', {}, 'g')), h('p', {}, h('i', { style: { background: `var(${c})` } }), n, ' ', pc)) } }), barra = h('div.mbar', { 'aria-hidden': 'true' }, ms.map(m => m.b)), fo = h('p.vazio')
  const res = h('section.cartao.ca-r', { 'aria-label': 'Resultado', 'aria-live': 'polite' }, h('p.oi', {}, 'Meta do dia'), h('div.nume.ca-n', {}, mt, h('small', {}, 'kcal')), sb, barra, h('div.ca-m', {}, ms.map(m => m.el)), dl, rt, fo)
  function mostra(d) {
    const c = conta(d); er.hidden = !c.falha; er.textContent = c.falha || ''; if (c.falha) return
    rola(mt, num(c.meta)); sb.textContent = `Gasto basal de ${num(Math.round(c.basal))} kcal e gasto total de cerca de ${num(Math.round(c.gasto))} kcal por dia.${c.magra == null ? '' : ` Massa magra estimada: ${num(c.magra, 1)} kg.`}`
    ;[[c.p, 4], [c.c, 4], [c.g, 9]].forEach(([v, k], i) => { const pc = Math.round(v * k / c.meta * 100); rola(ms[i].v, v); ms[i].pc.textContent = pc + '%'; ms[i].b.style.flexGrow = Math.max(pc, 1) })
    const L = [['Água', num(c.agua, 1) + ' L'], ['Proteína por refeição', `${c.pr} g em cada uma das ${d.refeicoes}${c.pr < c.alvo - 4 ? `. Fica abaixo de ${c.alvo} g: concentre mais em 3 ou 4 delas` : ''}`], ['Fibra', `pelo menos ${Math.round(c.meta / 1000 * 14)} g`]]; if (d.ciclo) L.push(['Dia de treino', `${num(c.meta + 100)} kcal, com ${num(c.c + 25)} g de carboidrato`], ['Dia de descanso', `${num(c.meta - 250)} kcal, com ${num(Math.max(0, c.c - 62))} g de carboidrato`])
    dl.replaceChildren(...L.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))); rt.textContent = c.ritmo
    fo.textContent = `Estimativa pela fórmula de ${c.magra == null ? 'Mifflin-St Jeor' : 'Katch-McArdle, que usa a massa magra'}. O gasto real varia: ajuste pela balança e pela cintura depois de 2 semanas. Não substitui nutricionista.`
  }
  const v = h('div.g-tr.g-ca', {}, h('section.cartao.form', { 'aria-label': 'Seus dados' }, e1, h('div.tres', {}, c1, c2, c3), s1, e2, h('div.duas', {}, s2, s3), h('div.duas', {}, c4, s4), h('div.item', {}, cic, h('span', { style: { 'font-size': '15px' } }, 'Comer mais carboidrato nos dias de treino e menos nos de descanso')), er), res)
  v.up = () => { const d = at(); g1.up(d); g2.up(d); for (const [i, k] of [[i1, 'idade'], [i2, 'altura'], [i3, 'peso'], [i4, 'bf']]) if (document.activeElement !== i) i.value = d[k] == null ? '' : num(d[k]); a1.value = d.atividade; a2.value = d.prot; a3.value = d.gord; a4.value = d.refeicoes; cic.setAttribute('aria-pressed', String(!!d.ciclo)); mostra(d) }
  return v
}

/* ================= MEDIDAS ================= */
function vMedidas() {
  const fd = h('input', { id: 'md-d', type: 'date', value: hoje() }), fp = h('input', { id: 'md-p', inputMode: 'decimal', placeholder: '70,0' }), fc = h('input', { id: 'md-c', inputMode: 'decimal', placeholder: 'opcional' }), er = h('p.erro', { role: 'alert', hidden: true })
  const ok = e => {
    e?.preventDefault(); const p = parseFloat(fp.value.replace(',', '.')), c = parseFloat(fc.value.replace(',', '.')), f = !fd.value || fd.value > hoje() ? 'Escolha uma data de hoje ou anterior.' : !(p >= 35 && p <= 300) ? 'Informe o peso em quilos, entre 35 e 300.' : fc.value && !(c >= 40 && c <= 200) ? 'Informe a cintura em centímetros, entre 40 e 200, ou deixe em branco.' : ''
    er.hidden = !f; er.textContent = f; if (f) return; const d = S.lote(() => S.set('med-' + fd.value, { p, ...(isFinite(c) ? { c } : {}) })); fp.value = fc.value = ''; aviso('Medida guardada', d)
  }
  const gs = [['p', 'Peso', 'kg'], ['c', 'Cintura', 'cm']].map(([k, n, u]) => { const s = svg('svg', { class: 'gr', role: 'img' }), vv = h('span'), df = h('span.meta'), vz = h('p.vazio'), c = cartao('md-g', k === 'p' ? 'pulso' : 'ajustar', n, h('div.nume', {}, vv, h('small', {}, u)), vz, s); return { k, n, u, s, vv, vz, c } }), ul = h('ul.lista')
  const desenha = (g, l) => {
    const W = Math.max(240, g.s.clientWidth || 420), H = 170; g.s.setAttribute('viewBox', `0 0 ${W} ${H}`); g.s.replaceChildren(); g.vz.hidden = l.length > 1; g.s.style.display = l.length > 1 ? '' : 'none'; g.vz.textContent = l.length ? 'Guarde mais uma medida para a linha aparecer.' : 'Guarde a primeira medida.'
    rola(g.vv, l.length ? num(l.at(-1)[1], 1) : '0'); if (l.length < 2) { g.c.meta.textContent = ''; return }
    const v = l.map(x => x[1]); let a = Math.min(...v), b = Math.max(...v); if (b - a < 1) { a -= .5; b += .5 } const t0 = +dt(l[0][0]), t1 = +dt(l.at(-1)[0]), X = d => 8 + (W - 52) * (+dt(d) - t0) / (t1 - t0 || 1), Y = n => 16 + (H - 46) * (b - n) / (b - a), P = l.map(([d, n]) => [X(d), Y(n)])
    for (const n of [b, (a + b) / 2, a]) { g.s.append(svg('line', { x1: 0, x2: W - 40, y1: Y(n), y2: Y(n), stroke: 'rgba(213,218,226,.14)' })); const t = svg('text', { x: W - 2, y: Y(n) + 4, 'text-anchor': 'end' }); t.textContent = num(n, 1); g.s.append(t) }
    g.s.append(svg('polygon', { points: `${P[0][0]},${H - 26} ${P.map(p => p.join()).join(' ')} ${P.at(-1)[0]},${H - 26}`, fill: 'color-mix(in srgb,var(--c2) 13%,transparent)' }), svg('polyline', { points: P.map(p => p.join()).join(' '), fill: 'none', stroke: 'var(--c2)', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), svg('circle', { cx: P.at(-1)[0], cy: P.at(-1)[1], r: 5.5, fill: 'var(--c1)' }))
    for (const [d, an, x] of [[l[0][0], 'start', 0], [l.at(-1)[0], 'end', W - 40]]) { const t = svg('text', { x, y: H - 5, 'text-anchor': an }); t.textContent = dataCurta(d); g.s.append(t) }
    const df = v.at(-1) - v[0]; g.c.meta.textContent = `${df > 0 ? '+' : df < 0 ? '−' : ''}${num(Math.abs(df), 1)} ${g.u} desde ${dataCurta(l[0][0])}`; g.s.setAttribute('aria-label', `${g.n}: de ${num(v[0], 1)} para ${num(v.at(-1), 1)} ${g.u}`)
  }
  const cl = cartao('md-l', 'notas', 'Todas as medidas', ul)
  const v = h('div.g-tr.g-md', {}, cartao('md-nova', 'mais', 'Nova medida', h('form.form', { onsubmit: ok }, h('div.tres', {}, h('label.campo', {}, 'Data', fd), h('label.campo', {}, 'Peso (kg)', fp), h('label.campo', {}, 'Cintura (cm)', fc)), er, h('button.bt.forte', { type: 'submit', style: { 'justify-self': 'start' } }, 'Guardar medida')), h('p.vazio', {}, 'Pese-se 3 vezes por semana em jejum e meça a cintura a cada 2 semanas. Em recomposição o peso muda pouco: cintura menor e carga maior são o sinal de que está funcionando.')), gs.map(g => g.c), cl)
  v.up = () => {
    const m = S.todos('med-').map(([k, x]) => [k.slice(4), x]).sort((a, b) => a[0] < b[0] ? -1 : 1); for (const g of gs) desenha(g, m.filter(([, x]) => x[g.k] != null).map(([d, x]) => [d, x[g.k]])); cl.hidden = !m.length; cl.meta.textContent = m.length
    sinc(ul, [...m].reverse().slice(0, 30), x => x[0], ([d]) => h('li.item', {}, h('span.tx'), h('b'), h('span', { style: { 'min-width': '74px', 'text-align': 'right', color: 'var(--prata)' } }), h('button.bt-ico', { 'aria-label': 'Apagar a medida de ' + dataCurta(d), style: { color: 'var(--cinza)', 'margin-right': '-8px' }, onclick() { const f = S.lote(() => S.del('med-' + d)); aviso('Medida apagada', f) } }, ic('fechar'))), (li, [d, x]) => { li.children[0].textContent = `${dataCurta(d)}${d.slice(0, 4) !== hoje().slice(0, 4) ? ' de ' + d.slice(0, 4) : ''}`; li.children[1].textContent = num(x.p, 1) + ' kg'; li.children[2].textContent = x.c != null ? num(x.c, 1) + ' cm' : '' })
  }
  return v
}

/* ================= CIÊNCIA ================= */
function vCiencia() {
  const v = h('div.g-tr', {}, h('p.frase.tr-frase', {}, 'Cada regra dos treinos e da calculadora saiu de um estudo publicado.'), h('div.ests', {}, REFS.map(r => h('article.cartao.est', { id: 'est-' + r.id }, h('span', {}, r.tema), h('h3', {}, r.titulo), h('dl', {}, h('dt', {}, 'O que o estudo viu'), h('dd', {}, r.viu), h('dt', {}, 'O que mudou no Forja'), h('dd', {}, r.mudou)), h('p.vazio', {}, r.fonte), h('div.linha', {}, [r.url, r.url2].filter(Boolean).map((u, i) => h('a.bt', { href: u, target: '_blank', rel: 'noopener', 'aria-label': 'Abrir o estudo: ' + r.titulo }, r.url2 ? 'Abrir estudo ' + (i + 1) : 'Abrir estudo')))))), h('p.vazio', {}, 'Os textos são resumos, em linguagem simples. Estudo mostra a média de um grupo: o seu corpo pode responder diferente. O plano é um ponto de partida e não substitui nutricionista nem profissional de educação física.'))
  v.up = () => {}; return v
}
function abrirEstudo(id) { ir('ciencia'); const e = $('#est-' + id); e?.scrollIntoView({ block: 'center', behavior: calmo.matches ? 'auto' : 'smooth' }); e?.animate?.([{ boxShadow: 'inset 0 0 0 2px var(--c2)' }, { boxShadow: 'inset 0 0 0 2px transparent' }], { duration: 2200 }) }

/* ================= a tela ================= */
const VS = { treino: ['Treino', vTreino], receitas: ['Receitas', vReceitas], compras: ['Compras', vCompras], calc: ['Calculadora', vCalc], medidas: ['Medidas', vMedidas], ciencia: ['Ciência', vCiencia] }
let onde = 'treino', nav, palco, tit; const feitos = {}
function ir(k) {
  onde = k; document.body.dataset.treino = k; for (const b of nav.children) { const s = b.dataset.v === k; b.setAttribute('aria-pressed', s); if (s) nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }) }
  tit.textContent = k === 'treino' ? 'Forja' : VS[k][0]; const v = feitos[k] ??= VS[k][1](); palco.replaceChildren(v); v.up(); if (k === 'medidas') v.up()
  if (!calmo.matches) [...v.children].slice(0, 6).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }))
}
export function montar(raiz) {
  tit = h('h1'); nav = h('div.pilula.seg-v.tr-n', { role: 'group', 'aria-label': 'Partes do treino' }, Object.entries(VS).map(([k, [n]]) => h('button.bt', { 'data-v': k, onclick: () => { ir(k); scrollTo({ top: 0 }) } }, n))); palco = h('div')
  raiz.append(h('div.cab', {}, tit, nav), palco); ir(onde); addEventListener('resize', () => { if (onde === 'medidas' && feitos.medidas.isConnected) feitos.medidas.up() })
}
export const up = () => feitos[onde].up()

/* cartão na tela Hoje */
export function cTreino() {
  const l = laminas(), f = h('p.tr-f'), n = h('span'), de = h('small'), c = h('section.cartao.c-tr', { 'aria-label': 'Treino de hoje' }, l, h('div.c-tr-t', {}, h('p.oi', {}, 'Treino de hoje'), f, h('div.nume', {}, n, de), h('a.bt', { href: '#treino', onclick: () => { escolhido = null; onde = 'treino'; if (feitos.treino) ir('treino') } }, 'Treinar', ic('seta'))))
  c.up = () => { const a = andamento(); f.textContent = a.x.foco; rola(n, a.ok); de.textContent = `de ${a.total} ${a.total === 1 ? 'série' : 'séries'}`; l.nivel(a.total ? a.ok / a.total : 0); c.querySelector('a').firstChild.textContent = a.x.descanso ? 'Ver os treinos' : a.ok ? 'Continuar' : 'Treinar' }
  return c
}
/* para o resumo que vai ao Claude */
export function resumoTreino() {
  const t = S.get('treino'), m = S.todos('med-').sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8), l = []; if (!t && !m.length) return l
  const p = programa(), d = Array.from({ length: 14 }, (_, i) => soma(hoje(), i - 13)).filter(x => dia(x).tp).map(x => `${x}: ${Math.round(dia(x).tp * 100)}% do treino`); l.push(`programa ${p.nome}, semana ${T().sem}`, ...d); const g = Object.entries(t?.cargas || {}).map(([a, b]) => `${a} ${num(b)} kg`); if (g.length) l.push('cargas: ' + g.join(', ')); const c = t?.calc && conta({ ...CALC, ...t.calc }); if (c && !c.falha) l.push(`meta: ${num(c.meta)} kcal, ${c.p} g de proteína, ${c.c} g de carboidrato, ${c.g} g de gordura`); if (m.length) l.push('medidas: ' + m.map(([k, x]) => `${k.slice(4)} ${num(x.p, 1)} kg${x.c ? ` e ${num(x.c, 1)} cm` : ''}`).join('; ')); return l
}
