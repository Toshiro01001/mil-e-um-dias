/* Tela de senha e o cartão "Senha do painel". */
import { $, h, ic, S, aviso, janela, confirmar } from './base.js'
import { cartao } from './hoje.js'
/* campo de senha com o olho: um toque mostra, outro esconde. Ao enviar, esconde sozinho */
const campo = (id, nome, auto) => {
  const i = h('input', { id, type: 'password', autocomplete: auto, autocapitalize: 'off', maxLength: 200, spellcheck: false })
  const olho = h('button.olho', { onclick() { vai(i.type === 'password'); i.focus() } })
  const vai = ver => { const p = i.selectionStart; i.type = ver ? 'text' : 'password'; olho.setAttribute('aria-label', ver ? 'Esconder a senha' : 'Mostrar a senha'); olho.title = ver ? 'Esconder' : 'Mostrar'; olho.setAttribute('aria-pressed', String(ver)); olho.replaceChildren(ic(ver ? 'olho_nao' : 'olho')); if (p != null) requestAnimationFrame(() => { try { i.setSelectionRange(p, p) } catch {} }) }
  olho.addEventListener('pointerdown', e => e.preventDefault()); vai(false); i.esconder = () => vai(false)
  return [h('div.campo', {}, h('label', { htmlFor: id }, nome), h('div.senha', {}, i, olho)), i]
}
/* formulário comum: trava o botão enquanto a chave é calculada e mostra o erro embaixo */
function formulario(campos, botao, fazer, extra) {
  const er = h('p.erro', { role: 'alert', hidden: true }), b = h('button.bt.forte', { type: 'submit' }, botao); let ocupado = false
  const f = h('form.form', { onsubmit: async e => { e.preventDefault(); if (ocupado) return; ocupado = b.disabled = true; for (const c of campos) c[1].esconder(); b.textContent = 'Só um instante'; er.hidden = true; let m; try { m = await fazer() } catch { m = 'Não deu certo. Tente de novo.' } ocupado = b.disabled = false; b.textContent = botao; if (m) { er.textContent = m; er.hidden = false; campos[0][1].focus(); campos[0][1].select() } } }, campos.map(c => c[0]), er, b, extra)
  return f
}
/* pede a senha antes de o painel existir na página */
export function portao() {
  return new Promise(ok => {
    const c = campo('cof-s', 'Senha', 'current-password'), cx = h('div.portao', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Painel trancado' })
    const esq = h('button.esq', { onclick: () => confirmar('Esqueceu a senha?', 'Não existe como recuperar: nem eu, nem ninguém consegue abrir sem ela. Dá para apagar o que está neste navegador e começar de novo, ou carregar uma cópia que você baixou antes.', 'Apagar e começar de novo', () => S.esquecer()) }, 'Esqueci a senha')
    cx.append(h('div.portao-c', {}, h('img', { src: 'img/laminas.webp', alt: '', width: 627, height: 1072 }), h('h1', {}, 'Trancado'), h('p.frase', {}, 'Digite a senha para abrir o seu painel.'), formulario([c], 'Abrir', async () => { if (!c[1].value) return 'Digite a senha.'; if (!await S.destrancar(c[1].value)) return 'Senha errada. Confira as maiúsculas e tente de novo.'; document.body.classList.remove('trancado'); cx.remove(); ok() }, esq)))
    document.body.classList.add('trancado'); document.body.append(cx); c[1].focus()
  })
}
/* senha de um arquivo de cópia trancado: devolve os dados, ou null se a pessoa desistir */
export const abrirCopia = o => new Promise(ok => {
  const c = campo('cof-c', 'Senha da cópia', 'off'); let r = null
  const j = janela('Cópia trancada', h('div', {}, h('p.vazio', { style: { 'margin-bottom': '12px' } }, 'É a senha que o painel tinha quando você baixou este arquivo.'), formulario([c], 'Abrir a cópia', async () => { const d = await S.lerCopia(o, c[1].value); if (!d) return 'Senha errada, ou o arquivo está estragado.'; r = d; j.close() })), () => ok(r)); c[1].focus()
})
const FRACAS = /^(.)\1+$|^(0123456789|1234567890?|12345678|87654321|senha1234?|password|qwertyuiop?)$/i
const fraca = s => s.length < 10 ? 'Use pelo menos 10 letras ou números. Uma frase curta funciona bem.' : FRACAS.test(s) || new Set(s).size < 5 ? 'Essa é fácil de adivinhar. Tente uma frase curta.' : ''
function definir(troca) {
  const at = campo('cof-a', 'Senha de agora', 'current-password'), a = campo('cof-1', 'Senha nova', 'new-password'), b = campo('cof-2', 'Repita a senha nova', 'new-password')
  const j = janela(troca ? 'Trocar a senha' : 'Criar uma senha', h('div', {}, h('p', { style: { 'margin-bottom': '14px' } }, 'Guarde bem esta senha. Se esquecer, ninguém consegue abrir os seus dados.'), formulario(troca ? [at, a, b] : [a, b], troca ? 'Trocar' : 'Trancar com senha', async () => {
    if (troca && !await S.confere(at[1].value)) return 'A senha de agora não confere.'
    const f = fraca(a[1].value); if (f) return f; if (a[1].value !== b[1].value) return 'As duas senhas novas estão diferentes.'
    await S.trancar(a[1].value); j.close(); aviso(troca ? 'Senha trocada' : 'Pronto. O painel vai pedir a senha ao abrir.')
  }))); (troca ? at : a)[1].focus()
}
function tirar() {
  const c = campo('cof-t', 'Senha de agora', 'current-password'), j = janela('Tirar a senha', h('div', {}, h('p', { style: { 'margin-bottom': '14px' } }, 'Seus dados voltam a ficar abertos neste navegador.'), formulario([c], 'Tirar a senha', async () => { if (!await S.confere(c[1].value)) return 'A senha não confere.'; await S.trancar(null); j.close(); aviso('Senha tirada') }))); c[1].focus()
}
export function cSenha() {
  const t = h('p', { style: { 'font-size': '15px', color: 'var(--prata)' } }), p = h('div.pilha'); let ant = ''
  const c = cartao('e-cof', 'cadeado', 'Senha do painel', t, p)
  c.up = () => {
    const e = S.modo === 'exemplo' ? 'ex' : S.temSenha ? 'com' : 'sem'; if (e === ant) return; ant = e
    t.textContent = { ex: 'Aperte "Começar o meu" primeiro. Depois dá para criar a senha aqui.', sem: 'Sem senha, quem usar este computador consegue ler o painel. Com ela, os dados ficam embaralhados e só abrem com a senha.', com: 'Ligada. Os dados deste navegador estão criptografados. O painel fica aberto até você fechar a janela ou apertar o botão. Trancado, ele não manda avisos.' }[e]
    p.replaceChildren(...{ ex: [], sem: [h('button.bt.forte', { onclick: () => definir(false) }, ic('cadeado'), 'Criar uma senha')], com: [h('button.bt.forte', { onclick: () => S.sair() }, ic('cadeado'), 'Trancar agora'), h('button.bt', { onclick: () => definir(true) }, 'Trocar a senha'), h('button.bt', { onclick: tirar }, 'Tirar a senha')] }[e])
  }
  return c
}
