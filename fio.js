/* O Fio em metal líquido vivo (componente Cromo, do ProfitizeBuild; shader LiquidMetal, Apache 2.0).
   Só anima na tela, com a aba aberta. Sem WebGL, com "menos movimento" ou em aparelho fraco, fica a imagem do metal. */
import { h, calmo } from './base.js'
export function montarFio(cx) {
  const img = h('img.m', { src: 'img/fio-metal.webp', alt: '', width: 640, height: 567 }), vivo = h('div.vivo', { 'aria-hidden': 'true' }), gota = h('img.gota', { src: 'img/gota-verde.webp', alt: '' })
  cx.append(img, vivo, gota)
  const fraco = (navigator.hardwareConcurrency || 2) < 4
  if (!calmo.matches && !fraco) {
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      try {
        const { ligar } = await import('./metal.js')
        const m = await ligar(vivo, 'img/fio-mascara.png'); if (!m) return
        cx.classList.add('on')
        let v = .55, alvo = .55, t = 0
        const anda = () => { t = 0; v += (alvo - v) * .08; alvo += (.55 - alvo) * .03; m.setSpeed(v); if (Math.abs(v - .55) > .01) t = requestAnimationFrame(anda); else m.setSpeed(.55) }
        cx.addEventListener('pointerenter', () => { alvo = 2.6; t ||= requestAnimationFrame(anda) })
        cx.addEventListener('pointerdown', () => { alvo = 7; t ||= requestAnimationFrame(anda); gota.animate([{ transform: 'none' }, { transform: 'translateY(-46%) scale(1.12,.92)' }, { transform: 'translateY(4%) scale(1.14,.88)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }) })
        new IntersectionObserver(([x]) => { m.setSpeed(x.isIntersecting ? .55 : 0) }).observe(cx)
        /* fiscal: se o aparelho não aguentar, o metal para num quadro */
        let q = 0, t0 = performance.now(); const mede = () => { if (++q < 90) return requestAnimationFrame(mede); const fps = 90000 / (performance.now() - t0); if (fps < 26) { m.dispose(); vivo.remove(); cx.classList.remove('on') } }; requestAnimationFrame(mede)
      } catch {}
    })
    io.observe(cx)
  }
}
