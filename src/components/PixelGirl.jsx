import { useEffect, useRef, useState } from 'react'

/*
  Plays the illustration video off-screen and redraws every frame as a grid of
  square "LED" pixels. The video has an alpha channel, so transparent areas are
  shown as faint empty cells, matching the pixel strip below the hero.
*/

const COLS = 50 // horizontal resolution of the pixel art
const GAP = 0.18 // gap between cells, as a fraction of the cell size
const CROP = { x: 0.06, y: 0.15, w: 0.88, h: 0.8 } // region of the video the figure occupies
const EMPTY = 'rgba(120, 72, 42, 0.06)'
const POSTERIZE = 24 // colour step, gives a flatter pixel-art palette

const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

export default function PixelGirl({ src, palette, cols = COLS }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const video = videoRef.current
    const ctx = canvas.getContext('2d')
    const sample = document.createElement('canvas')
    const sctx = sample.getContext('2d', { willReadFrequently: true })
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pal = palette?.map(hexToRgb)
    const COLS = cols
    // snap a colour to the nearest palette swatch (keeps the pixel art on-brand)
    const toColor = (r, g, b) => {
      if (!pal) {
        const q = (v) => Math.min(255, Math.round(v / POSTERIZE) * POSTERIZE)
        return `rgb(${q(r)}, ${q(g)}, ${q(b)})`
      }
      let best = pal[0]
      let bd = Infinity
      for (const p of pal) {
        const d = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11
        if (d < bd) (bd = d), (best = p)
      }
      return `rgb(${best[0]}, ${best[1]}, ${best[2]})`
    }

    let rows = 0
    let cell = 0
    let offX = 0
    let offY = 0
    let raf = 0
    let last = 0
    let visible = true
    const pointer = { c: -99, r: -99 }

    const layout = () => {
      if (!video.videoWidth) return
      const cropW = video.videoWidth * CROP.w
      const cropH = video.videoHeight * CROP.h
      rows = Math.round((COLS * cropH) / cropW)
      sample.width = COLS
      sample.height = rows

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cell = Math.min(w / COLS, h / rows)
      offX = (w - cell * COLS) / 2
      offY = h - cell * rows // sit on the bottom edge
    }

    const draw = () => {
      if (!rows || video.readyState < 2) return
      sctx.clearRect(0, 0, COLS, rows)
      sctx.drawImage(
        video,
        video.videoWidth * CROP.x,
        video.videoHeight * CROP.y,
        video.videoWidth * CROP.w,
        video.videoHeight * CROP.h,
        0,
        0,
        COLS,
        rows,
      )
      let data
      try {
        data = sctx.getImageData(0, 0, COLS, rows).data
      } catch {
        setFallback(true) // video served without CORS: show it as a normal video
        cancelAnimationFrame(raf)
        return
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const size = cell * (1 - GAP)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < COLS; c++) {
          const k = (r * COLS + c) * 4
          const near = Math.hypot(c - pointer.c, r - pointer.r)
          let color = EMPTY
          let lift = 0
          if (data[k + 3] > 110) {
            color = toColor(data[k], data[k + 1], data[k + 2])
            if (near < 3) lift = cell * 0.18
          } else if (near < 4) {
            color = `rgba(120, 72, 42, ${(0.3 * (1 - near / 4)).toFixed(2)})`
          }
          ctx.fillStyle = color
          ctx.fillRect(offX + c * cell, offY + r * cell - lift, size, size)
        }
      }
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 40) return // ~25fps
      last = now
      draw()
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.c = Math.floor((e.clientX - rect.left - offX) / cell)
      pointer.r = Math.floor((e.clientY - rect.top - offY) / cell)
      if (reduceMotion) draw()
    }
    const onLeave = () => {
      pointer.c = pointer.r = -99
      if (reduceMotion) draw()
    }

    const onReady = () => {
      layout()
      if (reduceMotion) {
        video.pause()
        video.currentTime = 1
        video.addEventListener('seeked', draw, { once: true })
      } else {
        video.play().catch(() => {})
        raf = requestAnimationFrame(loop)
      }
    }

    const ro = new ResizeObserver(() => {
      layout()
      draw()
    })
    ro.observe(wrap)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!reduceMotion) (visible ? video.play() : video.pause())?.catch?.(() => {})
    })
    io.observe(wrap)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    if (video.readyState >= 2) onReady()
    else video.addEventListener('loadeddata', onReady, { once: true })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      video.removeEventListener('loadeddata', onReady)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [src, palette, cols])

  return (
    <div className="pixel-girl" ref={wrapRef}>
      <video
        ref={videoRef}
        src={src}
        crossOrigin="anonymous"
        muted
        loop
        playsInline
        preload="auto"
        className={fallback ? 'pixel-girl__video' : 'pixel-girl__source'}
        aria-hidden="true"
      />
      {!fallback && <canvas ref={canvasRef} role="img" aria-label="Pixel-art illustration of Deepti waving" />}
    </div>
  )
}
