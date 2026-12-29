/* A senha vira chave (PBKDF2, SHA-256) e a chave cifra os dados (AES-GCM de 256 bits).
   Tudo com a criptografia do próprio navegador. A senha não é guardada em lugar nenhum. */
export const VOLTAS = 600000
const B = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }
const D = s => Uint8Array.from(atob(s), c => c.charCodeAt(0))
export const eCofre = o => !!o && typeof o === 'object' && o.cofre === 1 && ['sal', 'iv', 'd'].every(k => typeof o[k] === 'string') && Number.isInteger(o.it) && o.it >= 100000 && o.it <= 5000000
export const novoSal = () => B(crypto.getRandomValues(new Uint8Array(16)))
export async function derivar(senha, sal, it) {
  const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: D(sal), iterations: it }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}
export async function cifrar(chave, sal, it, texto) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { cofre: 1, sal, it, iv: B(iv), d: B(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(texto))) } }
export async function decifrar(chave, o) { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: D(o.iv) }, chave, D(o.d))) }
