import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { hero, palette } from '../data/site.js'

/*
  Interactive pixel grid.
  - Every cell is its own two-sided tile. The front shows the current
    composition (a slice of an image, a solid colour, or nothing). The back is
    a solid colour.
  - Images span several cells; each cell shows its slice, so the whole image
    can flip as a unit (hover / click / tap) or cell-by-cell in the page-turn wave.
  - Page turn: wave to the backs (a mosaic previewing the next layout),
    swap the fronts while hidden, then wave back to the new composition.
*/

const WAVE_STEP = 34 // ms between neighbouring cells in the wave
const FLIP_MS = 640
const HOLD_MS = 420
const GROUP_STEP = 45 // ms stagger inside one image when it flips on hover

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const hash = (a, b) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}

// Build a cols × rows map of what each cell shows for one composition
function buildCells(comp, mode, cols, rows) {
  const cells = Array.from({ length: cols * rows }, () => ({ kind: 'empty' }))
  const at = (c, r) => (r - 1) * cols + (c - 1)

  comp.images.forEach((img, g) => {
    const p = img[mode]
    for (let dy = 0; dy < p.h; dy++)
      for (let dx = 0; dx < p.w; dx++)
        cells[at(p.c + dx, p.r + dy)] = { kind: 'img', g, img, dx, dy, w: p.w, h: p.h }
  })
  comp.fills.forEach((f) => {
    const p = mode === 'd' ? f : f.m
    cells[at(p.c, p.r)] = { kind: 'fill', color: f.color }
  })
  return cells
}

// The solid-colour mosaic seen mid-turn: a blocky preview of the next layout
function buildMosaic(nextCells, comp, cols, seed) {
  return nextCells.map((cell, i) => {
    const c = i % cols
    const r = Math.floor(i / cols)
    if (cell.kind === 'img') return cell.img.back
    if (cell.kind === 'fill') return cell.color
    const h = hash(c + seed * 3.1, r + seed * 7.7)
    if (h < 0.16) return comp.colors[Math.floor(h * 100) % comp.colors.length]
    return h < 0.55 ? palette.sand : '#E6DFD1'
  })
}

function useGridMode() {
  const query = '(max-width: 760px)'
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return mobile ? 'm' : 'd'
}

export default function PixelGrid({ decor = null, bounded = false, hideControls = false, active = true }) {
  const comps = hero.compositions
  const mode = useGridMode()
  const { cols, rows } = hero.grid[mode]
  const wrapRef = useRef(null)
  const [cell, setCell] = useState(64)

  // composition state
  const [shown, setShown] = useState(0) // composition currently on the fronts
  const [phase, setPhase] = useState('idle') // idle | out | hold | in
  const [turns, setTurns] = useState(0) // global half-turns (even = fronts visible)
  const [target, setTarget] = useState(1)
  const [quoteOn, setQuoteOn] = useState(true)

  // interaction state
  const [hoverG, setHoverG] = useState(null)
  const [pinned, setPinned] = useState(() => new Set())
  const [paused, setPaused] = useState(reducedMotion())
  const lastActive = useRef(performance.now())
  const over = useRef(false)
  const visible = useRef(true)
  const timers = useRef([])

  const cells = useMemo(() => buildCells(comps[shown], mode, cols, rows), [comps, shown, mode, cols, rows])
  const mosaic = useMemo(() => {
    const next = comps[target]
    return buildMosaic(buildCells(next, mode, cols, rows), next, cols, target + 1)
  }, [comps, target, mode, cols, rows])

  // ---- sizing: fit the grid in the space left in the viewport ----
  useEffect(() => {
    const el = wrapRef.current
    const fit = () => {
      const w = el.clientWidth
      const reserved = mode === 'd' ? 64 + 64 + 64 + 24 : 0 // nav + meta + controls + breathing room
      // bounded: fit inside the parent box (used inside the hero carousel)
      const byH = bounded ? el.clientHeight / rows : mode === 'd' ? (window.innerHeight - reserved) / rows : Infinity
      setCell(Math.max(28, Math.floor(Math.min(w / cols, byH))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [cols, rows, mode, bounded])

  // ---- page turn ----
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const goTo = useCallback(
    (next) => {
      if (phase !== 'idle' || next === shown) return
      setHoverG(null)
      setPinned(new Set())
      setTarget(next)

      if (reducedMotion()) {
        setShown(next)
        return
      }
      const waveMs = ((cols - 1) + (rows - 1) * 0.8) * WAVE_STEP + FLIP_MS
      setPhase('out')
      setQuoteOn(false)
      setTurns((t) => t + 1)
      later(() => {
        setPhase('hold')
        setShown(next) // swap fronts while every tile shows its back
      }, waveMs)
      later(() => {
        setPhase('in')
        setTurns((t) => t + 1)
        setQuoteOn(true)
      }, waveMs + HOLD_MS)
      later(() => {
        setPhase('idle')
        lastActive.current = performance.now()
      }, waveMs * 2 + HOLD_MS)
    },
    [phase, shown, cols, rows],
  )

  const next = useCallback(() => goTo((shown + 1) % comps.length), [goTo, shown, comps.length])

  useEffect(() => clearTimers, [])

  // ---- auto-advance after inactivity ----
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting))
    io.observe(wrapRef.current)
    const id = setInterval(() => {
      if (!active || paused || over.current || !visible.current || document.hidden || phase !== 'idle') return
      if (performance.now() - lastActive.current > hero.idleSeconds * 1000) next()
    }, 400)
    return () => {
      clearInterval(id)
      io.disconnect()
    }
  }, [active, paused, phase, next])

  const touch = () => (lastActive.current = performance.now())

  // restart the idle clock whenever this grid becomes visible again
  useEffect(() => {
    if (active) lastActive.current = performance.now()
  }, [active])

  // ---- tile interaction ----
  const onCellEnter = (e, c) => {
    touch()
    if (e.pointerType === 'touch' || phase !== 'idle') return
    setHoverG(c.kind === 'img' ? c.g : null)
  }
  const onCellTap = (c) => {
    touch()
    if (phase !== 'idle' || c.kind !== 'img') return
    setPinned((s) => {
      const n = new Set(s)
      n.has(c.g) ? n.delete(c.g) : n.add(c.g)
      return n
    })
  }

  // ---- render ----
  const comp = comps[shown]
  const q = comp.quotePos[mode]
  const qDelay = ((q.c - 1) + (q.r - 1) * 0.8) * WAVE_STEP

  return (
    <div className="pgrid" style={{ '--cell': `${cell}px`, '--cols': cols, '--rows': rows, '--flip': `${FLIP_MS}ms` }}>
      <div className="pgrid__wrap" ref={wrapRef}>
        <div
          className={`pgrid__grid phase-${phase}`}
          onPointerEnter={() => (over.current = true)}
          onPointerLeave={() => {
            over.current = false
            setHoverG(null)
            touch()
          }}
          onPointerMove={touch}
        >
          {cells.map((c, i) => {
            const col = i % cols
            const row = Math.floor(i / cols)
            const isImg = c.kind === 'img'
            const groupFlip = isImg && phase === 'idle' && (hoverG === c.g) !== pinned.has(c.g)
            const t = turns + (groupFlip ? 1 : 0)
            const delay =
              phase === 'idle'
                ? isImg
                  ? (c.dx + c.dy) * GROUP_STEP
                  : 0
                : (col + row * 0.8) * WAVE_STEP
            const back = phase === 'idle' ? (isImg ? c.img.back : mosaic[i]) : mosaic[i]

            return (
              <div
                key={i}
                className={`px px--${c.kind}`}
                style={{ '--d': `${delay}ms` }}
                onPointerEnter={(e) => onCellEnter(e, c)}
                onClick={() => onCellTap(c)}
                aria-hidden="true"
              >
                <div className="px__in" style={{ transform: `rotateY(${t * 180}deg)` }}>
                  <div className={`px__face px__front ${isImg ? 'duo' : ''}`} style={c.kind === 'fill' ? { background: c.color } : undefined}>
                    {isImg && (
                      <img
                        src={c.img.src}
                        alt=""
                        draggable="false"
                        style={{
                          width: `${c.w * 100}%`,
                          height: `${c.h * 100}%`,
                          left: `${-c.dx * 100}%`,
                          top: `${-c.dy * 100}%`,
                          objectFit: c.img.fit || 'cover',
                        }}
                      />
                    )}
                  </div>
                  <div className="px__face px__back" style={{ background: back }} />
                </div>
              </div>
            )
          })}

          <blockquote
            key={comp.id}
            className={`pgrid__quote ${quoteOn ? 'is-on' : ''}`}
            style={{
              left: `calc(var(--cell) * ${q.c - 1})`,
              top: `calc(var(--cell) * ${q.r - 1})`,
              width: `calc(var(--cell) * ${q.w})`,
              height: `calc(var(--cell) * ${q.h})`,
              '--qd': `${qDelay}ms`,
            }}
          >
            {comp.quote.map((line, i) => (
              <span key={line} style={{ '--i': i }}>
                {line}
              </span>
            ))}
          </blockquote>

          {decor}
        </div>
      </div>

      <div className="pgrid__controls" hidden={hideControls}>
        <div className="pgrid__index">
          <span className="pgrid__count">
            {String(shown + 1).padStart(2, '0')} / {String(comps.length).padStart(2, '0')}
          </span>
          <span className="pgrid__title">{comp.title}</span>
          <span className="pgrid__pips">
            {comps.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={i === shown ? 'is-active' : ''}
                aria-label={`Show composition ${i + 1}: ${c.title}`}
                aria-current={i === shown}
                onClick={() => {
                  touch()
                  goTo(i)
                }}
              />
            ))}
          </span>
        </div>
        <div className="pgrid__buttons">
          <button
            type="button"
            className="pgrid__btn"
            aria-pressed={paused}
            onClick={() => {
              touch()
              setPaused((p) => !p)
            }}
          >
            {paused ? '▶ Play' : '❚❚ Pause'}
          </button>
          <button
            type="button"
            className="pgrid__btn"
            onClick={() => {
              touch()
              next()
            }}
            disabled={phase !== 'idle'}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  )
}
