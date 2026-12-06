import { useEffect } from 'react'

/*
  Click effect for the custom cursor: on every mouse click a small rounded
  square (the cursor's box) pops out from the tip and fades, with a few
  pixel sparks. Mouse/pen only; skipped for reduced motion.
*/
export default function ClickFx() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onDown = (e) => {
      if (e.pointerType === 'touch') return
      const fx = document.createElement('span')
      fx.className = 'clickfx'
      fx.style.left = `${e.clientX}px`
      fx.style.top = `${e.clientY}px`
      fx.innerHTML = '<i></i><b></b><b></b><b></b><b></b>'
      document.body.appendChild(fx)
      document.documentElement.classList.add('is-pressing')
      setTimeout(() => fx.remove(), 650)
    }
    const onUp = () => document.documentElement.classList.remove('is-pressing')
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointerup', onUp, true)
    window.addEventListener('blur', onUp)
    return () => {
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointerup', onUp, true)
      window.removeEventListener('blur', onUp)
    }
  }, [])
  return null
}
