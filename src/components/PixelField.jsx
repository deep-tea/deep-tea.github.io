import { useEffect, useRef } from 'react'

/*
  LED-style pixel strip that dissolves between procedurally drawn scenes.
  Each scene is a factory (W, H, t) => (x, y) => color | null, where x/y are
  cell coordinates (y = 0 is the bottom row) and t is time in seconds.
*/

const PITCH = 8 // px per cell (cell + gap)
const CELL = 6.5 // px drawn per cell
const SCENE_SECONDS = 7
const TRANSITION_SECONDS = 1.4
const EMPTY = 'rgba(137, 84, 134, 0.06)'

const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const pick = (arr, x, y) => arr[Math.floor(hash(x, y) * arr.length)]

// 1. Rolling hills, sun and drifting clouds
const hills = (W, H, t) => {
  const clouds = [0, 1, 2].map((i) => ({
    cx: ((W * 0.31 * i + 12 + t * 1.6) % (W + 30)) - 15,
    cy: H * (0.78 - i * 0.1),
    rx: 8 + i * 2,
  }))
  return (x, y) => {
    const near = H * 0.24 + Math.sin(x * 0.05 + 2) * H * 0.08 + Math.sin(x * 0.13) * H * 0.03
    if (y < near) return pick(['#9cc77a', '#a9d388', '#bbdb95'], x, y)
    const far = H * 0.46 + Math.sin(x * 0.08 + 1) * H * 0.12 + Math.sin(x * 0.023) * H * 0.1
    if (y < far) return pick(['#cfe6b4', '#d9ecc4', '#c4e0a6'], x, y)
    const sr = Math.min(5.2, H * 0.26)
    const d = Math.hypot(x - W * 0.74, y - H * 0.66)
    if (d < sr) return d < sr * 0.7 ? '#f6b26b' : '#f9cf9c'
    for (const c of clouds) {
      const e = ((x - c.cx) / c.rx) ** 2 + ((y - c.cy) / 2.4) ** 2
      if (e < 1) return hash(x, y) > 0.3 ? '#ecebf3' : '#f6f5fa'
    }
    return null
  }
}

// 2. Chai cups with rising steam
const chai = (W, H, t) => {
  const ch = Math.max(4, Math.min(8, Math.round(H * 0.4))) // cup height scales with strip
  const hw = Math.round(ch * 0.65) // half width
  const top = 2 + ch // tea row
  const cups = [0.14, 0.4, 0.66, 0.9].map((f) => Math.round(W * f)).filter((cx) => cx + hw + 4 < W)
  return (x, y) => {
    if (y < 2) return pick(['#e8d9c6', '#e2d0ba', '#eadfcf'], x, y)
    for (const cx of cups) {
      const dx = x - cx
      if (y === 2 && Math.abs(dx) <= hw + 2) return '#cdb5e0' // saucer
      if (y >= 3 && y <= top && Math.abs(dx) <= hw) {
        if (y === top) return '#c98a4b' // tea
        return y === 3 + Math.floor(ch / 2) ? '#f2ddfc' : pick(['#895486', '#7d4b7a', '#935f90'], x, y)
      }
      // handle
      if ((dx === hw + 2 && y >= 4 && y <= top - 2) || (dx === hw + 1 && (y === 4 || y === top - 2))) return '#895486'
      // steam
      if (y > top + 1) {
        const len = Math.max(3, H - top - 1)
        const k = (y - top - 1) / len
        if (k < 1) {
          for (const off of [-2, 2]) {
            const wave = Math.sin(y * 0.35 - t * 3 + cx + off) * 1.6
            if (Math.abs(dx - off - wave) < 0.7 && hash(x, y + Math.floor(t * 4)) > 0.15) {
              return `rgba(137, 84, 134, ${(0.45 * (1 - k)).toFixed(2)})`
            }
          }
        }
      }
    }
    return null
  }
}

// 3. Blossom trees with falling petals
const blossoms = (W, H, t) => {
  const th = Math.max(2, Math.round(H * 0.18)) // trunk height
  const trees = [0.12, 0.38, 0.63, 0.88].map((f, i) => ({
    cx: Math.round(W * f),
    r: Math.max(3, Math.min(9, Math.round(H * 0.26) + (i % 2))),
  }))
  const petals = new Set()
  const n = Math.max(8, Math.floor(W / 6))
  for (let i = 0; i < n; i++) {
    const span = H * 1.5
    const px = Math.round(hash(i, 1) * W + Math.sin(t + i) * 3)
    const py = Math.round(H - ((t * (2.5 + hash(i, 5) * 2) + hash(i, 2) * span) % span))
    petals.add(`${px},${py}`)
  }
  return (x, y) => {
    if (y < 3) return pick(['#a9d388', '#bbdb95', '#c4e0a6'], x, y)
    for (const { cx, r } of trees) {
      if (Math.abs(x - cx) <= 1 && y < 3 + th + 1) return '#8a6a55'
      const d = Math.hypot(x - cx, y - (3 + th + r * 0.6))
      if (d < r && !(d > r - 1.5 && hash(x, y) > 0.55)) {
        return pick(['#f2ddfc', '#e6c3f2', '#d9a7d6', '#c98fc6'], x, y)
      }
    }
    if (petals.has(`${x},${y}`)) return '#d9a7d6'
    return null
  }
}

// 4. Sea with rising bubbles
const bubbles = (W, H, t) => {
  const n = Math.max(6, Math.floor(W / 14))
  const list = Array.from({ length: n }, (_, i) => ({
    bx: hash(i, 3) * W + Math.sin(t * 0.8 + i) * 2,
    by: ((hash(i, 4) * H + t * (2 + hash(i, 5) * 2)) % (H + 10)) - 5,
    br: 1.6 + hash(i, 6) * 2.6,
  }))
  return (x, y) => {
    const surface = H * 0.34 + Math.sin(x * 0.15 + t * 1.5) * 1.2
    for (const b of list) {
      const d = Math.hypot(x - b.bx, y - b.by)
      if (Math.abs(d - b.br) < 0.65) return '#8fb3bb'
      if (d < b.br - 0.6 && x < b.bx && y > b.by) return '#ffffff'
    }
    if (y < surface - 1) return pick(['#ccdde0', '#b8d0d5', '#a9c6cc'], x, y)
    if (y < surface) return '#e6f0f2'
    return null
  }
}

const SCENES = [hills, chai, blossoms, bubbles]

export default function PixelField({ height = 200 }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cols = 0
    let rows = 0
    let offsetX = 0
    let thresholds = []
    let raf = 0
    let visible = true
    let last = 0
    const pointer = { x: -99, y: -99 }

    const resize = () => {
      const w = wrap.clientWidth
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = w * dpr
      canvas.height = height * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.floor(w / PITCH)
      rows = Math.floor(height / PITCH)
      offsetX = (w - cols * PITCH) / 2
      thresholds = Array.from({ length: cols * rows }, (_, i) => hash(i % cols, Math.floor(i / cols) + 7))
      draw(performance.now())
    }

    const draw = (now) => {
      const t = reduceMotion ? 2 : now / 1000
      const idx = reduceMotion ? 0 : Math.floor(t / SCENE_SECONDS) % SCENES.length
      const phase = t % SCENE_SECONDS
      const p = reduceMotion
        ? 0
        : Math.min(1, Math.max(0, (phase - (SCENE_SECONDS - TRANSITION_SECONDS)) / TRANSITION_SECONDS))
      const cur = SCENES[idx](cols, rows, t)
      const next = p > 0 ? SCENES[(idx + 1) % SCENES.length](cols, rows, t) : null

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (let r = 0; r < rows; r++) {
        const y = rows - 1 - r
        for (let c = 0; c < cols; c++) {
          const scene = next && p > thresholds[r * cols + c] ? next : cur
          let color = scene(c, y)
          const near = Math.hypot(c - pointer.x, r - pointer.y)
          if (!color && near < 4) color = `rgba(137, 84, 134, ${(0.35 * (1 - near / 4)).toFixed(2)})`
          ctx.fillStyle = color || EMPTY
          const lift = color && near < 3 ? 1 : 0
          ctx.fillRect(offsetX + c * PITCH, r * PITCH - lift, CELL, CELL)
        }
      }
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 33) return // ~30fps, paused off-screen
      last = now
      draw(now)
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = Math.floor((e.clientX - rect.left - offsetX) / PITCH)
      pointer.y = Math.floor((e.clientY - rect.top) / PITCH)
      if (reduceMotion) draw(0)
    }
    const onLeave = () => {
      pointer.x = pointer.y = -99
      if (reduceMotion) draw(0)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    io.observe(wrap)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    if (!reduceMotion) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [height])

  return (
    <div className="pixel-field" ref={wrapRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
