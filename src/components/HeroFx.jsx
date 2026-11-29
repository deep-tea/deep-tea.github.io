import { useEffect, useState } from 'react'

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Types a word, holds, deletes, moves to the next. Returns the visible text,
   the active word's color and whether the cursor should blink (holding). */
export function useTypewriter(words, { type = 85, erase = 40, hold = 1900, gap = 350 } = {}) {
  const [i, setI] = useState(0)
  const [text, setText] = useState(reduced() ? words[0].text : '')
  const [holding, setHolding] = useState(false)

  useEffect(() => {
    const word = words[i].text
    let timer

    if (reduced()) {
      setText(word)
      timer = setTimeout(() => setI((n) => (n + 1) % words.length), 2600)
      return () => clearTimeout(timer)
    }

    let pos = 0
    let mode = 'typing'
    const step = () => {
      if (mode === 'typing') {
        pos += 1
        setText(word.slice(0, pos))
        if (pos === word.length) {
          mode = 'erasing'
          setHolding(true)
          timer = setTimeout(() => {
            setHolding(false)
            step()
          }, hold)
          return
        }
        timer = setTimeout(step, type)
      } else {
        pos -= 1
        setText(word.slice(0, pos))
        if (pos === 0) {
          timer = setTimeout(() => setI((n) => (n + 1) % words.length), gap)
          return
        }
        timer = setTimeout(step, erase)
      }
    }
    timer = setTimeout(step, type)
    return () => clearTimeout(timer)
  }, [i, words, type, erase, hold, gap])

  return { text, color: words[i].color, holding }
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz&/<>{}#*+'

/* Decodes `text` left to right: revealed chars, a short tail of random glyphs,
   and the rest kept invisible so the layout never jumps. */
export function Scramble({ text, delay = 0, speed = 0.12, tail = 8 }) {
  const [revealed, setRevealed] = useState(reduced() ? text.length : 0)
  const [noise, setNoise] = useState('')

  useEffect(() => {
    if (reduced()) {
      setRevealed(text.length)
      return
    }
    let raf
    const start = performance.now() + delay
    const tick = (now) => {
      const n = Math.max(0, Math.floor((now - start) * speed))
      setRevealed(Math.min(n, text.length))
      const end = Math.min(n + tail, text.length)
      let s = ''
      for (let k = Math.min(n, text.length); k < end; k++) {
        s += text[k] === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }
      setNoise(s)
      if (n < text.length) raf = requestAnimationFrame(tick)
    }
    setRevealed(0)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, speed, tail])

  const shown = text.slice(0, revealed)
  const hidden = text.slice(revealed + noise.length)
  return (
    <>
      <span aria-hidden="true">
        {shown}
        <span className="scramble-noise">{noise}</span>
        <span className="scramble-hidden">{hidden}</span>
      </span>
      <span className="sr-only">{text}</span>
    </>
  )
}
