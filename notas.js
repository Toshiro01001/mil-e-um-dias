/* Tela Notas: lista de um lado, folha do outro. Salva enquanto se escreve. */
import { h, ic, S, novoId, aviso, dataCurta, iso, quando } from './base.js'
import { sinc } from './hoje.js'
let atual = null, busca, ul, g, t, c, vz, fx, inf, tm = 0
const lista = () => { const q = busca.value.trim().toLowerCase(); return S.todos('nota-').filter(([, n]) => !q || (n.t + ' ' + n.c).toLowerCase().includes(q)).sort((a, b) => (b[1].p || 0) - (a[1].p || 0) || (b[1].em || 0) - (a[1].em || 0)) }
const grava = () => { clearTimeout(tm); tm = 0; const k = atual; if (!k) return; const n = S.get(k); if (n && (n.t !== t.value || n.c !== c.value)) S.muda(k, {}, x => { x.t = t.value; x.c = c.value; x.em = Date.now() }) }
const logo = () => { clearTimeout(tm); tm = setTimeout(grava, 500) }
function abre(k, foco) { grava(); atual = k; g.classList.toggle('aberta', !!k); up(); if (foco) t.focus() }
export function montar(raiz) {
  busca = h('input', { id: 'busca', type: 'search', placeholder: 'Buscar nas notas', 'aria-label': 'Buscar nas notas', oninput: up }); ul = h('div.notas-l'); vz = h('p.vazio', { style: { padding: '10px 4px' } })
  const nova = () => { const k = 'nota-' + novoId(); busca.value = ''; S.set(k, { t: '', c: '', em: Date.now() }); abre(k, true) }
  t = h('input.cru.tit', { id: 'nota-t', placeholder: 'Sem título', 'aria-label': 'Título', maxLength: 90, oninput: logo, onblur: grava, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); c.focus() } } }); c = h('textarea', { id: 'nota-c', placeholder: 'Escreva à vontade.', 'aria-label': 'Texto da nota', maxLength: 60000, oninput: logo, onblur: grava })
  fx = h('button.bt-ico', { 'aria-label': 'Fixar no topo', onclick: () => S.muda(atual, {}, n => { n.p = n.p ? 0 : 1 }) }, ic('alfinete')); inf = h('span.meta')
  g = h('div.g-notas', {}, h('div.notas-col', { style: { display: 'grid', gap: '10px' } }, busca, vz, ul), h('section.cartao.folha', { 'aria-label': 'Nota' }, h('header', {}, h('button.bt-ico.so-cel', { 'aria-label': 'Voltar para a lista', onclick: () => abre(null) }, ic('esq')), inf, fx, h('button.bt-ico', { 'aria-label': 'Apagar nota', onclick() { const k = atual, d = S.lote(() => S.del(k)); atual = null; g.classList.remove('aberta'); aviso('Nota apagada', d) } }, ic('lixo'))), t, c))
  raiz.append(h('div.cab', {}, h('h1', {}, 'Notas'), h('button.bt.forte', { onclick: nova }, ic('mais'), 'Nova nota')), g)
  addEventListener('pagehide', grava); addEventListener('m1-fechando', grava)
}
export function up() {
  const l = lista(); if (atual && !S.get(atual)) atual = null
  const a = atual || (innerWidth >= 768 ? l[0]?.[0] : null); if (a && !atual) atual = a
  vz.hidden = l.length > 0; vz.textContent = busca.value ? 'Nada com essas palavras.' : 'Nenhuma nota ainda.'
  sinc(ul, l, x => x[0], ([k]) => h('button.nota-i', { onclick: () => abre(k) }, h('b'), h('p'), h('small')), (e, [k, n]) => { e.children[0].replaceChildren(...(n.p ? [ic('alfinete')] : []), n.t || 'Sem título'); e.children[1].textContent = n.c; e.children[2].textContent = n.em ? quando(iso(new Date(n.em))) : ''; if (k === atual) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current') })
  const n = atual && S.get(atual), fo = g.children[1]; fo.style.visibility = n ? '' : 'hidden'
  if (n && !tm) { if (document.activeElement !== t || t._k !== atual) t.value = n.t; if (document.activeElement !== c || c._k !== atual) c.value = n.c; t._k = c._k = atual }
  if (n) { fx.style.color = n.p ? 'var(--c2)' : 'var(--cinza)'; fx.setAttribute('aria-pressed', String(!!n.p)); const w = (n.c.match(/\S+/g) || []).length; inf.textContent = `${w} ${w === 1 ? 'palavra' : 'palavras'}` }
}
