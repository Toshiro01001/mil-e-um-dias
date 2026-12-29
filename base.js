/* Mil e Um Dias: ferramentas comuns, dados e o leitor de frases em português. */
import { conferir } from './conferir.js'
import { VOLTAS, eCofre, novoSal, derivar, cifrar, decifrar } from './cripto.js'
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const lim = (v, a, b) => Math.max(a, Math.min(b, v))
export const calmo = matchMedia('(prefers-reduced-motion: reduce)')
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

/* h('button.x', {onclick, 'aria-label': ''}, filhos): texto sempre entra como texto, nunca como HTML */
export function h(tag, props, ...filhos) {
  const [nome, ...cls] = tag.split('.')
  const e = document.createElement(nome || 'div')
  if (cls.length) e.className = cls.join(' ')
  if (nome === 'button') e.type = 'button'
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'style') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b)
    else if (k in e && !k.startsWith('aria') && k !== 'list') e[k] = v
    else e.setAttribute(k, v === true ? '' : v)
  }
  e.append(...filhos.flat(9).filter(f => f != null && f !== false))
  return e
}
export function svg(tag, attrs, ...filhos) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v)
  e.append(...filhos.flat())
  return e
}
/* ícones de traço, desenho próprio */
const TRACOS = {
  sino: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2.2 2.2 0 0 0 4 0', busca: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M15.5 15.5 20 20', figura: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17M8.5 14c1.8 2.6 5.2 2.6 7 0M9 9.5v.2M15 9.5v.2', pc: 'M4 5h16v11H4zM9 20h6M12 16v4',
  f_coracao: 'M12 20C5 15 3.5 11.5 3.5 9A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 20.5 9c0 2.5-1.5 6-8.5 11', f_estrela: 'M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.8l6-.8z', f_bolo: 'M4 20h16v-7.5H4zM4 16c2.7 1.7 5.3-1.7 8 0s5.3-1.7 8 0M12 12.5V8M12 5.5v-1', f_aviao: 'M3.5 13 21 4l-5 16-4-6.5zM12 13.5 21 4', f_treino: 'M3 12h2M19 12h2M6 8v8M9 6v12M15 6v12M18 8v8M9 12h6', f_livro: 'M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5M12 6.5V20', f_remedio: 'M8 20a4.2 4.2 0 0 1-3-7L13 5a4.2 4.2 0 0 1 6 6l-8 8a4.2 4.2 0 0 1-3 1M9 9l6 6', f_dinheiro: 'M3.5 7h17v10h-17zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M6.5 12v.1M17.5 12v.1', f_casa: 'M3.5 11.5 12 4l8.5 7.5M6 10v10h12V10M10 20v-5.5h4V20', f_carro: 'M4 16v-3.5l2-5.5h12l2 5.5V16zM4 12.5h16M7 16v2.5M17 16v2.5', f_musica: 'M9 17.5V6l10-2v11.5M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M16.5 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5', f_dado: 'M12 2.5 20 7.2v9.6l-8 4.7-8-4.7V7.2zM12 7l5 8.5H7zM12 7V2.5M17 15.5l3 1.3M7 15.5l-3 1.3',
  olho: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6', olho_nao: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6M4 20 20 4', cadeado: 'M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 14.5v2', treino: 'M3 12h2M19 12h2M6 8v8M9 6v12M15 6v12M18 8v8M9 12h6', gota: 'M12 3.5c4 4.6 6 7.7 6 10.5a6 6 0 0 1-12 0c0-2.8 2-5.9 6-10.5', lua: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10', livro: 'M12 6.5C10 5 7 4.5 4 5v13.5c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5M12 6.5V20', chama: 'M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5C10 9 10.5 5.5 12 3', pulso: 'M3 12h4l2.5-6 4.5 12 2.5-6H21', relogio: 'M12 4a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17M12 8.5v4l2.5 2M9.5 2h5',
  hoje: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
  semana: 'M4 6h16v14H4zM4 10.5h16M8.5 3v4M15.5 3v4M12 10.5V20',
  ano: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 11.9v.2',
  mapas: 'M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M5 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4M19 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 18a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4M6.6 7.3l3.4 3M17.4 7.3l-3.4 3M12 14.5V18',
  notas: 'M6 3.5h8.5L19 8v12.5H6zM14 3.5V8.5h5M9 12.5h7M9 16h5',
  eu: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  mais: 'M12 5v14M5 12h14', menos: 'M5 12h14', visto: 'M5 12.5 10 17.5 19.5 7', fechar: 'M6 6l12 12M18 6 6 18',
  esq: 'M14.5 5 8 12l6.5 7', dir: 'M9.5 5 16 12l-6.5 7', seta: 'M4 12h15M13 6l6 6-6 6',
  tocar: 'M8 5.5v13l10.5-6.5z', pausar: 'M8.5 6v12M15.5 6v12', repete: 'M5 11a6 6 0 0 1 6-5h7M15 3l3 3-3 3M19 13a6 6 0 0 1-6 5H6M9 21l-3-3 3-3',
  ajustar: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', alfinete: 'M9 4h6l-1 6 3.5 3.5h-11L10 10zM12 13.5V20', lapis: 'M5 19l1-4L16 5l3 3L9 18z', lixo: 'M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13', luz: 'M3 12h18M12 5v2M12 17v2M7 7.5l1 1.5M17 7.5 16 9M7 16.5 8 15M17 16.5 16 15',
}
export const ic = n => svg('svg', { viewBox: '0 0 24 24', class: 'ic', 'aria-hidden': 'true' }, svg('path', { d: TRACOS[n] }))

/* ---------- datas ---------- */
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const DIA3 = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const p2 = n => String(n).padStart(2, '0')
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const dt = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d) }
export const hoje = () => iso(new Date())
export const soma = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d) }
export const segunda = s => soma(s, -((dt(s).getDay() + 6) % 7))
export const entre = (a, b) => Math.round((dt(b) - dt(a)) / 864e5)
export const agoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() }
export const hora = m => { const a = Math.floor(m / 60) % 24, b = m % 60; return b ? `${a}h${p2(b)}` : `${a}h` }
export const dataCurta = s => { const d = dt(s); return `${d.getDate()} de ${MESES[d.getMonth()].slice(0, 3)}` }
export const quando = s => { const n = entre(hoje(), s); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 1 && n < 7 ? DIAS[dt(s).getDay()] : `${DIA3[dt(s).getDay()]}, ${dataCurta(s)}` }
export const num = (n, c = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: c })

/* ---------- dados ----------
   Cada coisa é um documento com chave própria (dia-2027-01-03, ev-abc, nota-xyz).
   Modo exemplo: tudo só na memória. Modo real: neste aparelho e, com conta, no banco privado da pessoa. */
const LS = 'm1001'
/* base: a última versão que veio da conta, para juntar mudanças de dois aparelhos campo por campo */
const base = new Map()
const obj = v => v && typeof v === 'object' && !Array.isArray(v)
function juntar(b, meu, deles) {
  if (JSON.stringify(meu) === JSON.stringify(b)) return deles
  if (!obj(meu) || !obj(deles) || meu._x || deles._x) return meu
  const r = {}; b = obj(b) ? b : {}
  for (const k of new Set([...Object.keys(meu), ...Object.keys(deles)])) { const v = juntar(b[k], meu[k], deles[k]); if (v !== undefined) r[k] = v }
  return r
}
const mapa = new Map(), sujos = new Set(), ouvintes = new Set()
let col = null, gravando = false, espera = 0, anot = null, tSalva = 0
export const S = {
  modo: 'exemplo', estado: 'local', pronto: false,
  get: (k, padrao) => { const v = mapa.get(k); return v && !v._x ? v : padrao },
  todos: pre => { const r = []; for (const [k, v] of mapa) if (k.startsWith(pre) && !v._x) r.push([k, v]); return r },
  set(k, v) { if (anot && !anot.has(k)) anot.set(k, mapa.get(k)); mapa.set(k, v); if (S.modo === 'real') { sujos.add(k); guardar(); clearTimeout(espera); espera = setTimeout(gravar, 600) } avisar() },
  muda(k, padrao, fn) { const v = structuredClone(S.get(k, padrao)); fn(v); S.set(k, v); return v },
  del: k => S.set(k, { _x: 1 }),
  /* roda as mudanças e devolve a função que desfaz todas */
  lote(fn) { const a = anot = new Map(); try { fn() } finally { anot = null } return () => { for (const [k, v] of a) S.set(k, v || { _x: 1 }) } },
  ouvir: fn => ouvintes.add(fn),
  exemplo(dados) { mapa.clear(); for (const [k, v] of Object.entries(dados)) mapa.set(k, v); avisar() },
  comecar(cfg) { mapa.clear(); sujos.clear(); S.modo = 'real'; recomecou = true; S.set('cfg', cfg) },
  tudo: () => Object.fromEntries([...mapa].filter(([, v]) => !v._x)),
  importar(o) { let fora = 0; const d = S.lote(() => { for (const [k, x] of Object.entries(o)) { const v = conferir(k, x); if (v) S.set(k, v); else fora++ } }); d.fora = fora; return d },
  /* ---- senha ---- */
  get temSenha() { return !!chave },
  async trancar(senha) {
    if (senha) { const sal = novoSal(), k = await derivar(senha, sal, VOLTAS); chave = k; selo = { sal, it: VOLTAS }; try { sessionStorage.removeItem('m1001-cab') } catch {} } else chave = selo = null
    trocou = mexeu = true; await guardarJa(); avisar()
  },
  async destrancar(senha) { try { const o = lerLS(), k = await derivar(senha, o.sal, o.it), t = await decifrar(k, o); chave = k; selo = { sal: o.sal, it: o.it }; carregar(JSON.parse(t)); return true } catch { return false } },
  async confere(senha) { try { const o = lerLS(); await decifrar(await derivar(senha, o.sal, o.it), o); return true } catch { return false } },
  async sair() { dispatchEvent(new Event('m1-fechando')); if (mexeu) await guardarJa(); while (selando) await new Promise(r => setTimeout(r, 20)); morto = true; location.reload() },
  esquecer() { morto = true; for (const k of ['m1001', 'm1001-avisos', 'm1001-foco']) localStorage.removeItem(k); try { sessionStorage.removeItem('m1001-cab') } catch {} location.reload() },
  async copia() { const dados = S.tudo(); return JSON.stringify({ app: 'mil-e-um-dias', ...(chave ? { cofre: await cifrar(chave, selo.sal, selo.it, JSON.stringify(dados)) } : { dados }) }, null, 1) },
  async lerCopia(o, senha) { if (!eCofre(o)) return null; try { return JSON.parse(await decifrar(await derivar(senha, o.sal, o.it), o)) } catch { return null } },
  apagarTudo() { for (const k of [...mapa.keys()]) if (k !== 'cfg') S.del(k) },
}
let marcado = false, recomecou = false
function avisar() { if (marcado) return; marcado = true; requestAnimationFrame(() => { marcado = false; for (const f of ouvintes) f() }) }
/* chave: só na memória, some ao fechar. ultimo: como cada item estava na última gravação, para juntar duas janelas abertas */
let chave = null, selo = null, mexeu = false, trocou = false, selando = false, morto = false, cheio = false
const ultimo = new Map()
const lerLS = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null') } catch { return null } }
const deNovo = () => { morto = true; location.reload() }
function guardar() { mexeu = true; clearTimeout(tSalva); tSalva = setTimeout(guardarJa, chave ? 60 : 200) }
function escreve(o, foto) { try { localStorage.setItem(LS, JSON.stringify(o)); ultimo.clear(); for (const [k, v] of foto) ultimo.set(k, v); cheio = false } catch { mexeu = true; if (!cheio) { cheio = true; aviso('Não consegui salvar: o espaço do navegador acabou. Baixe uma cópia na tela Eu.') } } }
async function guardarJa() {
  if (S.modo !== 'real' || morto || !mexeu || selando) return
  /* outra janela criou, trocou ou tirou a senha: esta não grava por cima, abre de novo */
  const at = lerLS(); if (at && !trocou && (eCofre(at) ? at.sal : null) !== (selo?.sal ?? null)) return deNovo()
  mexeu = false; const foto = [...mapa], o = { m: foto, s: [], b: [] }
  if (!chave) { trocou = false; return escreve(o, foto) }
  selando = true; const s = selo
  try { const c = await cifrar(chave, s.sal, s.it, JSON.stringify(o)); if (!morto && s === selo) { trocou = false; escreve(c, foto) } else mexeu = true } catch { mexeu = true } finally { selando = false }
  if (mexeu && !cheio && !morto) return guardarJa()
}
function carregar(o) { S.modo = 'real'; mapa.clear(); for (const [k, x] of o.m) { const v = x?._x ? x : conferir(k, x); if (v) mapa.set(k, v) } for (const [k, v] of mapa) ultimo.set(k, v) }
/* duas janelas abertas ao mesmo tempo: a mudança de uma aparece na outra */
addEventListener('storage', async e => {
  if (morto || e.key !== LS && e.key !== null) return; let o = lerLS()
  if (!o || S.modo !== 'real' || (eCofre(o) ? o.sal : null) !== (selo?.sal ?? null)) return deNovo()
  if (chave) try { o = JSON.parse(await decifrar(chave, o)) } catch { return deNovo() }
  for (const [k, x] of o.m || []) { const v = x?._x ? x : conferir(k, x); if (!v) continue; mapa.set(k, juntar(ultimo.get(k), mapa.get(k), v)); ultimo.set(k, v) } avisar()
})
addEventListener('beforeunload', e => { dispatchEvent(new Event('m1-fechando')); if (morto || !chave || !mexeu && !selando) return; guardarJa(); e.preventDefault() })
addEventListener('pagehide', guardarJa)
document.addEventListener('visibilitychange', () => { if (document.hidden) { guardarJa(); gravar() } })
function estado(e) { if (S.estado !== e) { S.estado = e; avisar() } }

export const trancado = () => eCofre(lerLS())
export function abrirLocal() {
  try {
    if (S.modo === 'real') return true
    const o = lerLS(); if (o?.m?.some(([k]) => k === 'cfg')) { carregar(o); return true }
  } catch {}
  return false
}
async function gravar() {
  if (!col || gravando || S.modo !== 'real') return
  gravando = true
  let falhas = 0
  while (sujos.size && falhas < 4) {
    estado('salvando')
    const k = sujos.values().next().value, v = mapa.get(k)
    try { await col.doc(k).set(v); base.set(k, v); if (mapa.get(k) === v) sujos.delete(k); falhas = 0 }
    catch (e) {
      falhas++
      if (e?.code === 'invalid_argument' || e?.code === 'revoked' || e?.code === 'not_granted' || e?.code === 'quota_exceeded') { falhas = 9; col = null }
      else await new Promise(r => setTimeout(r, 1200 * falhas))
    }
  }
  gravando = false; guardar()
  estado(falhas ? 'local' : 'conta')
  if (falhas && col) setTimeout(gravar, 20000)
}
export async function ligarConta() {
  const claude = window.claude
  if (!claude?.use) { S.pronto = true; avisar(); return }
  const limite = setTimeout(() => { S.pronto = true; avisar() }, 10000)
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]).catch(() => [])
  const id = db && user ? await user.id() : null
  if (!id) { clearTimeout(limite); S.pronto = true; avisar(); return }
  col = db.collection('data/users/' + id)
  let primeira = true
  col.onSnapshot(sn => {
    const certo = !sn.metadata.fromCache
    const docs = sn.docs.map(d => [d.id, d.data()])
    const temCfg = docs.some(([k]) => k === 'cfg')
    if (S.modo === 'exemplo') { if (temCfg) { mapa.clear(); S.modo = 'real' } else { if (certo) { primeira = false; S.pronto = true; clearTimeout(limite); avisar() } return } }
    /* começou do zero neste aparelho, mas a conta já tinha dados: valem as configurações da conta */
    if (certo && primeira && temCfg && recomecou) sujos.delete('cfg')
    for (const [k, v] of docs) { if (!sujos.has(k)) mapa.set(k, v); else if (certo && !sn.metadata.hasPendingWrites) { const meu = mapa.get(k), j = juntar(base.get(k), meu, v); if (JSON.stringify(j) !== JSON.stringify(meu)) mapa.set(k, j) } if (certo) base.set(k, v) }
    if (certo) { primeira = false; S.pronto = true; clearTimeout(limite); estado(sujos.size ? 'salvando' : 'conta'); gravar() }
    guardar(); avisar()
  }, () => { col = null; clearTimeout(limite); S.pronto = true; estado('local') })
}

export const LUZES = { verde: 'Verde', 'prata-azul': 'Prata azulada', 'prata-roxa': 'Prata roxa', laranja: 'Laranja', azul: 'Azul', amarelo: 'Amarelo', vermelho: 'Vermelho' }
/* ---------- atalhos dos dados ---------- */
export const PADRAO = { nome: '', agua: 8, sono: 8, leitura: 20, livro: '', foco: 25, luz: 'verde', habitos: [], palavra: {}, centro: '', aviso: 10, manha: 480 }
export const cfg = () => ({ ...PADRAO, ...S.get('cfg', {}) })
export const mudaCfg = fn => S.muda('cfg', PADRAO, fn)
export const dia = d => S.get('dia-' + d, {})
export const mudaDia = (d, fn) => S.muda('dia-' + d, {}, fn)
export function planosDe(d) {
  const w = dt(d).getDay(), r = []
  for (const [k, e] of S.todos('ev-')) {
    if (e.r?.length ? e.r.includes(w) && d >= e.d && !e.x?.[d] && (!e.ate || d <= e.ate) : e.d === d) r.push({ k, ...e, dia: d, feito: !!e.f?.[d] })
  }
  return r.sort((a, b) => a.i - b.i)
}
/* tudo o que cai num dia: planos e lembretes. Lembrete sem hora vem primeiro */
export function itensDe(d) {
  return [...planosDe(d), ...S.todos('tar-').filter(([, t]) => t.d === d).map(([k, t]) => ({ k, ...t, lem: 1, i: t.h ?? null, u: 30, dia: d, feito: !!t.f }))].sort((a, b) => (a.i ?? -1) - (b.i ?? -1))
}
/* feriados nacionais; os que mudam de data saem da Páscoa */
const cacheF = {}
export function feriado(d) {
  const a = +d.slice(0, 4)
  if (!cacheF[a]) {
    const g = a % 19, c = Math.floor(a / 100), e = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, f = e - Math.floor(e / 28) * (1 - Math.floor(29 / (e + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + f + 2 - c + Math.floor(c / 4)) % 7, l = f - j, m = 3 + Math.floor((l + 40) / 44), p = `${a}-${p2(m)}-${p2(l + 28 - 31 * Math.floor(m / 4))}`
    cacheF[a] = { [`${a}-01-01`]: 'Ano Novo', [`${a}-04-21`]: 'Tiradentes', [`${a}-05-01`]: 'Dia do Trabalho', [`${a}-09-07`]: 'Independência', [`${a}-10-12`]: 'N. S. Aparecida', [`${a}-11-02`]: 'Finados', [`${a}-11-15`]: 'Proclamação da República', [`${a}-11-20`]: 'Consciência Negra', [`${a}-12-25`]: 'Natal', [soma(p, -47)]: 'Carnaval', [soma(p, -2)]: 'Sexta-feira Santa', [p]: 'Páscoa', [soma(p, 60)]: 'Corpus Christi' }
  }
  return cacheF[a][d]
}
/* quanto do dia já foi: hábitos, três do dia, água, sono e humor contam igual */
export function notaDia(d) {
  const x = dia(d), c = cfg(), p = []
  for (const hb of c.habitos) p.push(x.hab?.[hb.id] ? 1 : 0)
  for (const t of x.top || []) if (t?.t) p.push(t.f ? 1 : 0)
  p.push(Math.min(1, (x.agua || 0) / c.agua), x.sono ? 1 : 0, x.humor ? 1 : 0); if (x.tp != null) p.push(x.tp)
  return Math.round(p.reduce((a, b) => a + b, 0) / p.length * 100)
}

/* ---------- avisos e janelas ---------- */
let tAviso = 0
export function aviso(texto, desfazer) {
  const cx = $('#aviso'); clearTimeout(tAviso)
  cx.replaceChildren(h('span', {}, texto), ...(desfazer ? [h('button', { onclick() { desfazer(); cx.classList.remove('on') } }, 'Desfazer')] : []))
  cx.classList.remove('on'); void cx.offsetWidth; cx.classList.add('on')
  tAviso = setTimeout(() => cx.classList.remove('on'), desfazer ? 6500 : 3200)
}
export function janela(titulo, conteudo, aoFechar) {
  const d = h('dialog.janela', { 'aria-label': titulo }, h('div.jan-topo', {}, h('h2', {}, titulo), h('button.bt-ico', { 'aria-label': 'Fechar', onclick: () => d.close() }, ic('fechar'))), conteudo)
  d.addEventListener('close', () => { d.remove(); aoFechar?.() })
  d.addEventListener('pointerdown', e => { if (e.target === d) d.close() })
  document.body.append(d); d.showModal(); return d
}
export function confirmar(titulo, texto, botao, fn) {
  const d = janela(titulo, h('div', {}, h('p', {}, texto), h('div.linha.fim', {}, h('button.bt', { onclick: () => d.close() }, 'Cancelar'), h('button.bt.forte', { onclick() { d.close(); fn() } }, botao))))
}

/* número que rola: cada algarismo é uma coluna de 0 a 9 */
export function rola(el, texto) {
  texto = String(texto)
  if (el._t === texto) return
  const novo = el._t?.length !== texto.length
  el._t = texto
  if (novo) {
    el.classList.add('rola')
    el.replaceChildren(h('span.so-leitor'), ...[...texto].map(c => /\d/.test(c) ? h('span.dig', { 'aria-hidden': 'true' }, h('span', {}, '0123456789'.split('').map(n => h('i', {}, n)))) : h('span', { 'aria-hidden': 'true' }, c)))
    void el.offsetWidth
  }
  el.firstChild.textContent = texto
  ;[...texto].forEach((c, i) => { if (/\d/.test(c)) el.children[i + 1].firstChild.style.transform = `translateY(${-c * 10}%)` })
}
/* arrastar um valor na horizontal, com dedo, mouse ou teclado */
export function deslizante(el, { min, max, passo, ler, mudar, nome }) {
  el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-label', nome); el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max)
  const de = e => { const b = el.getBoundingClientRect(); return lim(Math.round((min + lim((e.clientX - b.left) / b.width, 0, 1) * (max - min)) / passo) * passo, min, max) }
  let on = false
  el.addEventListener('pointerdown', e => { on = true; el.setPointerCapture(e.pointerId); mudar(de(e)) })
  el.addEventListener('pointermove', e => { if (on) { const v = de(e); if (v !== ler()) mudar(v) } })
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { on = false })
  el.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (s) { e.preventDefault(); mudar(lim(ler() + s * passo, min, max)) } })
}

/* ---------- leitor de frases ----------
   "dentista ter 16h", "academia seg qua sex 7h", "caminhar todo dia 18h", "reunião amanhã 14:30 por 2h", "comprar flores" */
const NDIA = { domingo: 0, dom: 0, segunda: 1, seg: 1, terça: 2, terca: 2, ter: 2, quarta: 3, qua: 3, quinta: 4, qui: 4, sexta: 5, sex: 5, sábado: 6, sabado: 6, sáb: 6, sab: 6 }
const RD = '(?:domingo|segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|dom|seg|ter|qua|qui|sex|s[áa]b)(?:s|-feiras?)?'
const NMES = Object.fromEntries(MESES.flatMap((m, i) => [[m, i], [m.slice(0, 3), i]]))
const re = (s, f = 'iu') => new RegExp(`(?<![\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, f)
const RH = '(\\d{1,2})(?::(\\d{2})|\\s?h(?:oras?|(\\d{2}))?)'
export function entender(linha, base = hoje()) {
  let s = ' ' + linha.trim().replace(/\s+/g, ' ') + ' '
  const r = { tipo: 'tarefa' }
  if (!s.trim()) return null
  const nota = s.match(/^ (?:nota|ideia|lembrar que)\s*:\s*(.+)$/iu)
  if (nota) return { tipo: 'nota', t: nota[1].trim() }
  const lemb = /^ (?:me )?(?:lembr(?:ar|a|e|ete)(?: de| d[ao]s?| que|:)?|não (?:posso )?(?:me )?esquecer(?: de| d[ao]s?|:)?|avis(?:ar|a|e)(?: de|:)?) /iu
  if (lemb.test(s)) { r.lem = 1; s = s.replace(lemb, ' ') }
  const tira = (rx, fn) => { const m = s.match(rx); if (m && fn(m) !== false) { s = s.replace(m[0], ' '); return true } return false }
  /* aviso: "avisar 1h antes" */
  tira(re('(?:me )?(?:e )?(?:avis(?:ar|a|e)|lembr(?:ar|a|e))?(?: com)? ?(\\d{1,3}) ?(min(?:utos?)?|h(?:oras?)?|dias?|semanas?) antes'), m => { r.l = [+m[1] * ({ m: 1, h: 60, d: 1440, s: 10080 }[m[2][0].toLowerCase()])] })
  /* duração */
  tira(re('(?:por|durante) (\\d{1,2})(?:[,.](\\d))? ?h(?:oras?|(\\d{2}))?'), m => { r.u = +m[1] * 60 + (m[2] ? +m[2] * 6 : 0) + (+m[3] || 0) })
  tira(re('(?:por|durante) (\\d{1,3}) ?min(?:utos?)?'), m => { r.u = +m[1] })
  /* horário */
  tira(re(`(?:das?|de) (\\d{1,2})(?::(\\d{2})| ?h(\\d{2})?)? ?(?:às|as|a|até) (\\d{1,2})(?::(\\d{2})| ?h(?:oras?|(\\d{2}))?)`), m => {
    const a = +m[1] * 60 + +(m[2] || m[3] || 0), b = +m[4] * 60 + +(m[5] || m[6] || 0)
    if (+m[1] > 23 || +m[4] > 24 || b <= a) return false
    r.i = a; r.u = b - a
  })
  if (r.i == null) tira(re(`(?:(?:às|as|a partir das|pelas) )?${RH}`), m => { if (+m[1] > 23 || +(m[2] || m[3] || 0) > 59) return false; r.i = +m[1] * 60 + +(m[2] || m[3] || 0) })
  if (r.i == null) tira(re('às (\\d{1,2})'), m => { if (+m[1] > 23) return false; r.i = +m[1] * 60 })
  if (r.i == null) tira(re('(?:ao |no )?meio-dia'), () => { r.i = 720 })
  if (r.i != null) tira(re('da (manhã|tarde|noite)'), m => { if (m[1] !== 'manhã' && r.i < 720) r.i += 720 })
  else tira(re('(?:de|pela|à) (manhã|tarde|noite)'), m => { r.i = { manhã: 540, tarde: 900, noite: 1200 }[m[1].toLowerCase()] })
  /* repetição */
  if (!tira(re('todos? (?:os )?dias?|diariamente'), () => { r.r = [0, 1, 2, 3, 4, 5, 6] }))
    if (!tira(re('(?:em |todos? (?:os )?)?dias? (?:úteis|útil)|(?:de )?seg(?:unda)? a sex(?:ta)?'), () => { r.r = [1, 2, 3, 4, 5] }))
      tira(re('(?:todos? (?:os )?)?(?:fins?|finais) de semana'), m => { if (!/tod/i.test(m[0])) return false; r.r = [0, 6] })
  /* dias da semana: "ter paciência" e "segunda via" não são dias, então a palavra só vale perto de hora, de outro dia, de "na/toda" ou no fim */
  if (!r.r) {
    const lista = `${RD}(?:(?: ?, ?| e | )${RD})*`
    const rx = new RegExp(`(?<![\\p{L}\\d])((?:toda|todas as|todo|todos os|às|na|no|nesta|neste|próxima|próximo|nessa|nesse) )?(${lista})(?![\\p{L}\\d-])`, 'giu')
    const ach = [...s.matchAll(rx)]
    for (const m of ach) {
      const resto = s.slice(m.index + m[0].length), varios = [...m[2].matchAll(new RegExp(RD, 'giu'))].map(x => NDIA[x[0].toLowerCase().replace(/-feiras?$/, '').replace(/s$/, '')])
      const pre = m[1]?.toLowerCase().trim() || ''
      if (!(pre || varios.length > 1 || !resto.trim() || r.i != null && s.slice(0, m.index).trim())) continue
      if (varios.length > 1 || /^tod/.test(pre) || pre === 'às' || /s$/i.test(m[2]) && !/^(?:seg|ter|qua|qui|sex|dom)$/i.test(m[2])) r.r = [...new Set(varios)].sort()
      else { let n = (varios[0] - dt(base).getDay() + 7) % 7; if (n === 0 && (/próxim/.test(pre) || base === hoje() && r.i != null && r.i < agoraMin())) n = 7; r.d = soma(base, n) }
      s = s.replace(m[0], ' '); break
    }
  }
  /* datas */
  if (!r.r && !r.d) {
    tira(re('depois de amanhã'), () => { r.d = soma(base, 2) }) || tira(re('amanhã'), () => { r.d = soma(base, 1) }) || tira(re('hoje'), () => { r.d = base }) ||
    tira(re('(?:em|daqui a) (\\d{1,3}) dias?'), m => { r.d = soma(base, +m[1]) }) ||
    tira(re(`(?:no )?(?:dia )?(\\d{1,2}) de (${Object.keys(NMES).join('|')})(?: de (\\d{4}))?`), m => data(+m[1], NMES[m[2].toLowerCase()], m[3])) ||
    tira(re('(?:no )?(?:dia )?(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?'), m => data(+m[1], +m[2] - 1, m[3])) ||
    tira(re('(?:no )?dia (\\d{1,2})'), m => { const b = dt(base); return data(+m[1], b.getMonth() + (+m[1] < b.getDate() ? 1 : 0)) })
  }
  function data(d, m, a) {
    const b = dt(base); let ano = a ? +a + (a.length === 2 ? 2000 : 0) : b.getFullYear()
    let x = new Date(ano, m, d); if (d < 1 || x.getDate() !== d) return false
    if (!a && iso(x) < base) x = new Date(ano + 1, m, d)
    r.d = iso(x)
  }
  r.t = s.replace(/\s+/g, ' ').trim().replace(/^[-•*,.;\s]+|(?:\s(?:às|as|na|no|em|de|para))?[-,.;\s]*$/giu, '').trim()
  if (!r.t) r.t = linha.trim()
  r.t = r.t[0].toUpperCase() + r.t.slice(1)
  if (r.lem && !r.r) { if (r.i != null) { r.h = r.i; if (!r.d) r.d = base; if (r.d === base && base === hoje() && r.i < agoraMin() && !re('hoje').test(linha)) r.d = soma(base, 1) } return r }
  if (r.lem && !r.l) r.l = [0]
  if (r.i != null || r.r) { r.tipo = 'plano'; r.i ??= 540; r.u ??= 60; if (r.i + r.u > 1440) r.u = 1440 - r.i; if (!r.d) r.d = base; if (!r.r && r.d === base && base === hoje() && r.i < agoraMin() && !re('hoje').test(linha)) r.d = soma(base, 1) }
  return r
}
export const repete = r => r.length === 7 ? 'todo dia' : r.join() === '1,2,3,4,5' ? 'dias úteis' : r.map(n => DIA3[n]).join(', ')
export const legenda = r => r.tipo === 'nota' ? 'nota' : r.tipo === 'tarefa' ? (r.lem || r.h != null ? 'lembrete' : 'tarefa') + (r.d ? `, ${quando(r.d)}` : '') + (r.h != null ? `, ${hora(r.h)}` : '') : `${r.r ? repete(r.r) : quando(r.d)}, ${hora(r.i)}`
export function criar(r) {
  const k = { plano: 'ev-', tarefa: 'tar-', nota: 'nota-' }[r.tipo] + novoId()
  S.set(k, r.tipo === 'plano' ? { t: r.t, d: r.d, i: r.i, u: r.u, ed: Date.now(), ...(r.l ? { l: r.l } : {}), ...(r.r ? { r: r.r } : {}) } : r.tipo === 'nota' ? { t: r.t.slice(0, 60), c: r.t.length > 60 ? r.t : '', em: Date.now() } : { t: r.t, ...(r.d ? { d: r.d } : {}), ...(r.h != null ? { h: r.h } : {}), ...(r.l ? { l: r.l } : {}), em: Date.now(), ed: Date.now() })
  return k
}
