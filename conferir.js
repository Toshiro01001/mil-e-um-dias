/* Confere cada item antes de entrar no painel: conserta o que dá e devolve null para o que não dá.
   Um arquivo de cópia estragado não derruba mais nenhuma tela. */
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v)
const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : undefined
const data = s => { if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false; const [a, m, d] = s.split('-').map(Number), x = new Date(a, m - 1, d); return a > 1900 && x.getMonth() === m - 1 && x.getDate() === d }
const agora = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const CORES = ['verde', 'prata-azul', 'prata-roxa', 'laranja', 'azul', 'amarelo', 'vermelho']
/* troca o campo pelo valor certo, ou tira quando não tem conserto */
const poe = (o, k, v) => { if (v === undefined) delete o[k]; else o[k] = v }
const texto = (o, ...ks) => { for (const k of ks) if (k in o && typeof o[k] !== 'string') poe(o, k, typeof o[k] === 'number' ? String(o[k]) : undefined) }
const numeros = (o, r) => { for (const [k, [a, b]] of Object.entries(r)) if (k in o) poe(o, k, num(o[k], a, b)) }
const datas = v => obj(v) ? Object.fromEntries(Object.entries(v).filter(([d, x]) => data(d) && x)) : undefined
const passos = v => Array.isArray(v) ? v.filter(x => obj(x) && typeof x.t === 'string').map(x => ({ ...x, f: x.f ? 1 : 0 })) : []
const MIN = [0, 1439], QQ = [-1e15, 1e15]
function comum(o) {
  if (typeof o.t !== 'string' || !o.t.trim()) return false
  texto(o, 'n'); numeros(o, { ed: QQ, em: QQ }); if ('q' in o && !CORES.includes(o.q)) delete o.q
  if ('l' in o) poe(o, 'l', Array.isArray(o.l) ? o.l.filter(x => num(x, 0, 1e6) === x) : undefined); return true
}
const REGRAS = {
  cfg(o) {
    texto(o, 'nome', 'livro', 'centro'); numeros(o, { agua: [1, 40], sono: [1, 24], leitura: [1, 2000], foco: [1, 600], aviso: [-1, 1e5], manha: MIN }); if ('luz' in o && !CORES.includes(o.luz)) delete o.luz
    if ('habitos' in o) o.habitos = Array.isArray(o.habitos) ? o.habitos.filter(h => obj(h) && typeof h.id === 'string' && typeof h.n === 'string') : []
    if ('palavra' in o) o.palavra = obj(o.palavra) ? Object.fromEntries(Object.entries(o.palavra).filter(([a, p]) => /^\d{4}$/.test(a) && typeof p === 'string')) : {}
    return o
  },
  roda: o => Array.isArray(o.v) && o.v.length === 8 && o.v.every(x => num(x, 0, 10) === x) ? o : null,
  treino(o) {
    texto(o, 'prog'); numeros(o, { sem: [1, 8] }); if ('sem' in o) o.sem = Math.round(o.sem)
    if ('cargas' in o) poe(o, 'cargas', obj(o.cargas) ? Object.fromEntries(Object.entries(o.cargas).filter(([, v]) => num(v, 0, 500) === v)) : undefined)
    if ('compras' in o && !obj(o.compras)) delete o.compras; if ('rm' in o && !(obj(o.rm) && num(o.rm.c, 0, 500) && num(o.rm.r, 1, 12))) delete o.rm
    if ('calc' in o) { if (!obj(o.calc)) delete o.calc; else { const c = o.calc = { ...o.calc }; numeros(c, { idade: [0, 200], altura: [0, 300], peso: [0, 500], atividade: [1, 2.5], objetivo: [-.5, .5], gord: [.1, 3], refeicoes: [1, 12] }); if ('bf' in c && c.bf !== null) c.bf = num(c.bf, 0, 100) ?? null; if ('sexo' in c && !['m', 'f'].includes(c.sexo)) delete c.sexo; if ('prot' in c && !['1.6', '2', '2.2', 'mm'].includes(c.prot)) delete c.prot } }
    return o
  },
  ev(o) {
    if (!comum(o) || !data(o.d)) return null
    o.i = num(o.i, ...MIN) ?? 540; o.u = num(o.u, 5, 1440) ?? 60
    if ('r' in o) { const r = Array.isArray(o.r) ? [...new Set(o.r.filter(x => Number.isInteger(x) && x >= 0 && x < 7))] : []; poe(o, 'r', r.length ? r : undefined) }
    if ('ate' in o && !data(o.ate)) delete o.ate; for (const k of ['x', 'f']) if (k in o) poe(o, k, datas(o[k])); return o
  },
  tar(o) { if (!comum(o)) return null; if ('d' in o && !data(o.d)) delete o.d; if ('h' in o) poe(o, 'h', num(o.h, ...MIN)); if ('f' in o && !data(o.f)) poe(o, 'f', o.f ? agora() : undefined); return o },
  seq(o) { if (typeof o.t !== 'string') return null; if (!data(o.desde)) o.desde = agora(); o.melhor = num(o.melhor, 0, 1e5) ?? 0; return o },
  meta(o) { if (typeof o.t !== 'string') return null; o.ano = num(o.ano, 1900, 3000) ?? new Date().getFullYear(); o.p = passos(o.p); numeros(o, { o: QQ }); return o },
  nota(o) { if (typeof o.t !== 'string' && typeof o.c !== 'string') return null; for (const k of ['t', 'c']) if (typeof o[k] !== 'string') o[k] = ''; o.em = num(o.em, 0, 8e15) ?? Date.now(); return o },
  mapa(o) {
    if (typeof o.t !== 'string') return null; numeros(o, { o: QQ }); const v = new Set()
    o.nos = (Array.isArray(o.nos) ? o.nos : []).filter(x => obj(x) && typeof x.id === 'string' && typeof x.t === 'string' && !v.has(x.id) && v.add(x.id)).map(x => { x = { ...x }; if ('p' in x && (!v.has(x.p) || x.p === x.id)) delete x.p; if ('l' in x && Math.abs(x.l) !== 1) delete x.l; return x }); return o
  },
  dia(o) {
    numeros(o, { agua: [0, 99], sono: [0, 24], foco: [0, 1440], lido: [0, 1e4], humor: [1, 5], energia: [1, 5], tp: [0, 1] }); texto(o, 'linha'); if ('hab' in o && !obj(o.hab)) delete o.hab
    if ('top' in o) poe(o, 'top', Array.isArray(o.top) ? o.top.slice(0, 3).map(x => obj(x) && typeof x.t === 'string' ? { ...x, f: x.f ? 1 : 0 } : { t: '', f: 0 }) : undefined); if ('fig' in o && !/^f_\w+$/.test(o.fig)) delete o.fig
    if ('tr' in o) poe(o, 'tr', obj(o.tr) ? Object.fromEntries(Object.entries(o.tr).filter(([, v]) => obj(v)).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([, n]) => num(n, 0, 50) === n))])) : undefined); return o
  },
  med(o) { if (num(o.p, 20, 400) !== o.p) return null; if ('c' in o && num(o.c, 20, 300) !== o.c) delete o.c; return o },
}
export function conferir(k, v) {
  const m = /^(cfg|roda|treino)$|^(med|dia|ev|tar|seq|meta|nota|mapa)-([\w-]+)$/.exec(k); if (!m || !obj(v)) return null
  if ((m[2] === 'dia' || m[2] === 'med') && !data(m[3])) return null
  try { return REGRAS[m[1] || m[2]]({ ...v }) } catch { return null }
}
