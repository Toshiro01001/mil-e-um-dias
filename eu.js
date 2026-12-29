/* Tela Eu: luz, metas do dia, hábitos, contadores e os dados da pessoa. */
import { cSenha, abrirCopia } from './cofre.js'
import { conferir } from './conferir.js'
import { h, ic, S, cfg, mudaCfg, dia, hoje, soma, novoId, aviso, janela, confirmar, num, planosDe, hora, quando, DIAS, dt, LUZES } from './base.js'
import { cartao, sinc, sequencia, segurar } from './hoje.js'
import { AREAS } from './ano.js'
import { resumoTreino } from './treino.js'
import { cAvisos } from './lembretes.js'
let ps
export function luzes() {
  const g = h('div.luzes', { role: 'group', 'aria-label': 'Cor da luz' }, Object.entries(LUZES).map(([k, n]) => h('button', { 'data-luz': k, onclick: () => mudaCfg(c => { c.luz = k }) }, h('i'), n)))
  g.up = () => { for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.luz === (cfg().luz || 'verde'))) }; g.up(); return g
}
function cLuz() { const n = h('input', { id: 'nome', maxLength: 40, autocomplete: 'given-name', onchange: () => mudaCfg(c => { c.nome = n.value.trim() }) }), l = luzes(), c = cartao('e-luz', 'luz', 'A sua luz', l, h('label.campo', {}, 'Como quer ser chamado', n)); c.up = () => { l.up(); if (document.activeElement !== n) n.value = cfg().nome }; return c }
function cMetas() {
  const L = [['agua', 'Água', 'copos', 1, 20, 1], ['sono', 'Sono', 'horas', 4, 12, .5], ['leitura', 'Leitura', 'páginas', 1, 200, 1], ['foco', 'Foco', 'minutos', 5, 120, 5]]
  const ls = L.map(([k, n, u, a, b, p]) => { const v = h('b', { style: { font: '400 26px/1 Anton', 'min-width': '46px', 'text-align': 'center' } }), m = s => mudaCfg(c => { c[k] = Math.max(a, Math.min(b, c[k] + s * p)) }); return [k, v, h('div.item', {}, h('span.tx', {}, n, ' ', h('small', { style: { color: 'var(--cinza)' } }, u)), segurar('', `Menos ${n}`, 'menos', () => m(-1)), v, segurar('', `Mais ${n}`, 'mais', () => m(1)))] })
  const c = cartao('e-met', 'ano', 'Quanto quero por dia', h('div.pilha', {}, ls.map(x => x[2]))); c.up = () => { for (const [k, v] of ls) v.textContent = num(cfg()[k]) }; return c
}
function editavel(cls, icone, titulo, ph, nome, ler, juntar, mudar, tirar, info) {
  const ul = h('ul.lista'), n = h('input', { id: nome, placeholder: ph, 'aria-label': ph, maxLength: 48, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); mais() } } }), mais = () => { const v = n.value.trim(); if (!v) return n.focus(); if (juntar(v) !== false) n.value = '' }
  const c = cartao(cls, icone, titulo, ul, h('div.linha', { style: { 'flex-wrap': 'nowrap' } }, n, h('button.rd.forte', { 'aria-label': 'Adicionar', onclick: mais }, ic('mais'))))
  c.up = () => { const l = ler(); sinc(ul, l, x => x.id, x => { const i = h('input.cru', { 'aria-label': 'Nome', id: nome + x.id, maxLength: 48, onchange: () => { if (i.value.trim()) mudar(x.id, i.value.trim()); else i.value = x.n } }); return h('li.item', {}, i, h('span', { style: { color: 'var(--cinza)', 'font-size': '14px', 'white-space': 'nowrap' } }), h('button.bt-ico', { 'aria-label': 'Apagar ' + x.n, style: { color: 'var(--cinza)', 'margin-right': '-8px' }, onclick: () => { const d = S.lote(() => tirar(x.id)); aviso('Apagado', d) } }, ic('fechar'))) }, (li, x) => { if (document.activeElement !== li.children[0]) li.children[0].value = x.n; li.children[1].textContent = info(x) }); c.meta.textContent = l.length || '' }
  return c
}
const cHab = () => editavel('e-hab', 'repete', 'Meus hábitos', 'Novo hábito, por exemplo: ler antes de dormir', 'hab', () => cfg().habitos, v => { if (cfg().habitos.length >= 8) { aviso('Oito hábitos já é bastante. Apague um para trocar.'); return false } mudaCfg(c => { c.habitos.push({ id: novoId(), n: v }) }) }, (id, v) => mudaCfg(c => { c.habitos.find(x => x.id === id).n = v }), id => mudaCfg(c => { c.habitos = c.habitos.filter(x => x.id !== id) }), x => { const s = sequencia(x.id); return s ? `${s} ${s === 1 ? 'dia' : 'dias'} seguido${s === 1 ? '' : 's'}` : '' })
const cSeq = () => editavel('e-seq', 'chama', 'Dias sem', 'Sem o quê?', 'seqn', () => S.todos('seq-').map(([id, s]) => ({ id, n: s.t, ...s })), v => { S.set('seq-' + novoId(), { t: v, desde: hoje(), melhor: 0 }) }, (id, v) => S.muda(id, {}, s => { s.t = v }), id => S.del(id), () => '')

export function resumo() {
  const H = hoje(), c = cfg(), l = [`Meu painel, ${DIAS[dt(H).getDay()]} ${H}`, '']; const p = (t, a) => { if (a.length) l.push(t + ':', ...a.map(x => '- ' + x), '') }
  p('Próximos 7 dias', Array.from({ length: 7 }, (_, i) => soma(H, i)).flatMap(d => planosDe(d).map(x => `${quando(d)} ${hora(x.i)}: ${x.t}`)))
  p('Tarefas abertas', S.todos('tar-').filter(([, t]) => !t.f).map(([, t]) => t.t + (t.d ? ` (${quando(t.d)})` : '')))
  p('Últimos 14 dias', Array.from({ length: 14 }, (_, i) => soma(H, i - 13)).filter(d => S.get('dia-' + d)).map(d => { const x = dia(d); return `${d}: sono ${num(x.sono || 0)}h, água ${x.agua || 0}, foco ${x.foco || 0}min, humor ${x.humor || '-'} de 5, energia ${x.energia || '-'} de 5${x.linha ? `, "${x.linha}"` : ''}` }))
  p('Hábitos', c.habitos.map(x => `${x.n}: ${sequencia(x.id)} dias seguidos`)); p('Roda da vida, de 1 a 10', (S.get('roda', {}).v || []).map((v, i) => `${AREAS[i]}: ${v}`))
  p('Treino e medidas', resumoTreino()); p('Metas', S.todos('meta-').map(([, m]) => `${m.ano}: ${m.t} (${(m.p || []).filter(x => x.f).length} de ${(m.p || []).length} passos; falta: ${(m.p || []).filter(x => !x.f).map(x => x.t).join('; ') || 'nada'})`))
  l.push('Com base nisso, me diga o que está indo bem, o que está me atrapalhando e as três próximas coisas a fazer. Pergunte o que faltar.'); return l.join('\n')
}
function cApp() {
  const t = h('p', { style: { 'font-size': '15px', color: 'var(--prata)' } }), b = h('button.bt.forte', { hidden: true, onclick: () => window.m1App.instalar() }, ic('pc'), 'Instalar o aplicativo'), c = cartao('e-app', 'pc', 'Aplicativo do Windows', t, h('div.pilha', {}, b))
  c.up = () => { const a = window.m1App; b.hidden = !a.pode(); t.textContent = a.dentro() ? 'O aplicativo está instalado. Deixe a janela aberta ou minimizada para receber os avisos.' : a.pode() ? 'Vira um programa, com janela própria e ícone no Menu Iniciar. Abre até sem internet.' : 'Para instalar, abra esta página no Edge ou no Chrome do computador e procure "Instalar" no menu do navegador.' }
  addEventListener('m1-instalar', () => c.up()); return c
}
function cDados() {
  const arq = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const f = arq.files[0]; arq.value = ''; if (!f) return; try { const o = JSON.parse(await f.text()); if (o?.app !== 'mil-e-um-dias') throw 0; const dados = o.cofre ? await abrirCopia(o.cofre) : o.dados; if (o.cofre && !dados) return; if (!dados || typeof dados !== 'object' || Array.isArray(dados)) throw 0; if (S.modo !== 'real') S.comecar(conferir('cfg', dados.cfg) || cfg()); const d = S.importar(dados); aviso(d.fora ? `Cópia carregada. ${d.fora === 1 ? '1 item estragado ficou' : d.fora + ' itens estragados ficaram'} de fora.` : 'Cópia carregada', d) } catch { aviso('Esse arquivo não é uma cópia do Mil e Um Dias.') } } })
  const salva = h('button.bt', { hidden: true }, 'Baixar uma cópia'), st = h('p', { style: { color: 'var(--prata)', 'font-size': '15px' } })
  window.claude?.use?.('downloads').then(d => { if (!d) return; salva.hidden = false; salva.onclick = () => S.copia().then(t => d.save({ filename: `mil-e-um-dias-${hoje()}.json`, data: t })).then(() => aviso(S.temSenha ? 'Cópia baixada. Ela abre com a mesma senha.' : 'Cópia baixada')).catch(() => {}) }).catch(() => {})
  const copia = h('button.bt.forte', { async onclick() { const t = resumo(); try { await navigator.clipboard.writeText(t); aviso('Copiado. Cole numa conversa com o Claude.') } catch { const a = h('textarea', { value: t, readOnly: true, 'aria-label': 'Resumo', style: { height: '46vh' } }); janela('Copie o resumo', a); a.select() } } }, 'Copiar resumo para o Claude')
  const c = cartao('e-dad', 'notas', 'Meus dados', st, h('div.pilha', {}, copia, salva, h('button.bt', { onclick: () => arq.click() }, 'Carregar uma cópia'), h('button.bt', { onclick: () => confirmar('Apagar tudo?', 'Planos, tarefas, dias, metas, mapas e notas somem deste navegador. Baixe uma cópia antes se tiver dúvida.', 'Apagar tudo', () => { const d = S.lote(() => S.apagarTudo()); aviso('Tudo apagado', d) }) }, ic('lixo'), 'Apagar tudo'), arq))
  c.up = () => { st.textContent = S.modo === 'exemplo' ? 'Isto é um exemplo. Nada daqui é guardado.' : S.estado === 'conta' || S.estado === 'salvando' ? 'Guardado na sua conta do Claude, numa parte que só você lê. Abre igual no celular e no computador.' : (S.temSenha ? 'Guardado só neste navegador, trancado com a sua senha.' : 'Guardado só neste navegador.') + ' Para levar a outro aparelho, baixe uma cópia aqui e carregue lá.' }
  return c
}
export function montar(raiz) { ps = [cLuz(), cMetas(), cHab(), cSeq(), cAvisos(), cDados(), cSenha(), cApp()]; raiz.append(h('div.cab', {}, h('h1', {}, 'Eu'), h('p.frase', {}, 'Tudo aqui muda na hora, em todas as telas.')), h('div.g-eu', {}, ps)) }
export function up() { for (const p of ps) p.up() }
