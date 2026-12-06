import { useCallback, useEffect, useRef, useState } from 'react'
import { Shape, CurvedLabel } from './Shapes.jsx'
import { useNavigate } from 'react-router-dom'
import PlayPreview from '../game/PlayPreview.jsx'
import GameScreen from '../game/GameScreen.jsx'

/*
  Hero carousel with "smart animate" between slides 1 and 2.

  Slides 1 & 2 share one set of ACTORS. Each actor has a state per slide
  (position, size, content); moving between those slides morphs every actor
  from its old state to its new one — blocks slide and resize, frames swap
  pictures, headlines glide and change words.
  Slide 3 is a playable preview of the "Spill the Tea" game; the actors step aside for it.
  Pressing Play opens the game full screen and stops the carousel.

  Coordinates are design units on a fixed canvas:
    desktop 2380 × 1396 (Deepti's mockup, measured from below the nav)
    mobile   390 ×  730
  x/y/w/h = position & size, f = font size, pad = frame padding.
  `m` = mobile overrides. Images live in /public/hero.
*/

const IMG = '/hero/'

const SLIDES = [
  { id: 'welcome', label: 'Welcome', duration: 10000 },
  { id: 'philosophy', label: 'The philosophy', duration: 10000 },
  { id: 'play', label: 'Let’s play', duration: 25000 },
]

// [slide 1 state, slide 2 state]
const ACTORS = [
  {
    id: 'serifA', type: 'serif',
    states: [
      { text: 'Crafting', x: 264, y: 244, f: 160, m: { x: 20, y: 2, f: 58 } },
      { text: 'killed the cat', strike: true, x: 560, y: 440, f: 116, m: { x: 22, y: 90, f: 48 } },
    ],
  },
  {
    id: 'capsA', type: 'caps',
    states: [
      { text: 'Experiences', x: 260, y: 436, f: 140, m: { x: 18, y: 68, f: 52 } },
      { text: 'Curiosity', x: 552, y: 284, f: 140, m: { x: 20, y: 28, f: 64 } },
    ],
  },
  {
    id: 'capsB', type: 'caps',
    states: [
      { text: 'A warm cup of chai', x: 1218, y: 976, f: 92, m: { x: 18, y: 596, f: 32 } },
      { text: 'Solved problems', x: 1336, y: 752, f: 108, m: { x: 20, y: 510, f: 40 } },
    ],
  },
  {
    id: 'serifB', type: 'serif',
    states: [
      { text: 'that feel like', x: 1222, y: 806, f: 120, m: { x: 192, y: 368, f: 38 } },
      { text: 'on Day 1', x: 1334, y: 884, f: 80, m: { x: 20, y: 556, f: 46 } },
    ],
  },
  {
    id: 'mustard', type: 'block', color: 'var(--h-mustard)',
    states: [
      { x: 569, y: 625, w: 297, h: 534, m: { x: 22, y: 318, w: 108, h: 200 } },
      { x: 1624, y: 866, w: 578, h: 289, m: { x: 196, y: 578, w: 174, h: 94 } },
    ],
  },
  {
    id: 'green', type: 'block', color: 'var(--h-green)',
    states: [
      { x: 1207, y: 460, w: 534, h: 297, m: { x: 168, y: 238, w: 196, h: 108 } },
      { x: 178, y: 288, w: 297, h: 867, m: { x: 22, y: 168, w: 110, h: 318 } },
    ],
  },
  {
    // photo frame → cat frame
    id: 'frameA', type: 'frame',
    states: [
      { src: IMG + 'deepti.webp', alt: 'Deepti smiling outdoors — “Hi! I’m Deepti :)”', x: 1328, y: 154, w: 712, h: 466, pad: 28, m: { x: 136, y: 156, w: 230, h: 151, pad: 9 } },
      { src: IMG + 'cat.webp', alt: 'Illustration of a curious cat playing with string', x: 318, y: 629, w: 587, h: 474, pad: 35, m: { x: 56, y: 300, w: 212, h: 171, pad: 12 } },
    ],
  },
  {
    // chai frame → question-mark sticker
    id: 'frameB', type: 'frame',
    states: [
      { src: IMG + 'chai.webp', alt: 'Sketch of a cutting chai glass', x: 675, y: 712, w: 302, h: 359, pad: 17, m: { x: 58, y: 350, w: 122, h: 146, pad: 7 } },
      { src: IMG + 'question.png', alt: 'Question mark sticker', sticker: true, x: 1432, y: 313, w: 285, h: 408, pad: 0, m: { x: 266, y: 158, w: 100, h: 143, pad: 0 } },
    ],
  },
  {
    id: 'stars', type: 'stars',
    states: [
      { x: 312, y: 1058, f: 46, m: { x: 196, y: 432, f: 22 } },
      { x: 180, y: 153, f: 46, m: { x: 22, y: 0, f: 22 } },
    ],
  },
  {
    id: 'badge', type: 'badge',
    states: [
      { x: 1917, y: 35, w: 260, m: { x: 300, y: 128, w: 80 } },
      { x: 1883, y: 78, w: 260, m: { x: 292, y: 330, w: 76 } },
    ],
  },
]

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// CSS custom properties for one state (desktop + mobile)
function vars(s, i = 0) {
  const m = s.m || {}
  return {
    '--x': s.x, '--y': s.y, '--w': s.w ?? 0, '--h': s.h ?? 0, '--f': s.f ?? 0, '--pad': s.pad ?? 0,
    '--mx': m.x ?? s.x, '--my': m.y ?? s.y, '--mw': m.w ?? s.w ?? 0, '--mh': m.h ?? s.h ?? 0,
    '--mf': m.f ?? s.f ?? 0, '--mpad': m.pad ?? s.pad ?? 0,
    '--d': `${i * 110}ms`, // entrance stagger
    '--md': `${i * 35}ms`, // morph stagger
  }
}

function Actor({ actor, at, on, order }) {
  const st = actor.states[at]
  const style = vars(st, order)
  const cls = `act act--${actor.type} ${on ? 'is-on' : ''} ${st.w ? 'has-size' : ''}`

  if (actor.type === 'serif' || actor.type === 'caps') {
    return (
      <div className={cls} style={style}>
        {actor.states.map((s, k) => (
          <span key={k} className={`act__txt ${s.strike ? 'is-struck' : ''} ${k === at ? 'is-current' : ''}`} aria-hidden={k !== at}>
            <span>{s.text}</span>
          </span>
        ))}
      </div>
    )
  }
  if (actor.type === 'block') return <div className={cls} style={{ ...style, background: actor.color }} aria-hidden="true" />
  if (actor.type === 'frame') {
    return (
      <figure className={`${cls} ${st.sticker ? 'is-sticker' : ''}`} style={style}>
        <span className="act__paper" aria-hidden="true" />
        {actor.states.map((s, k) => (
          <img
            key={k}
            src={s.src}
            alt={k === at ? s.alt : ''}
            className={`act__img ${s.sticker ? 'act__img--sticker' : ''} ${k === at ? 'is-current' : ''}`}
            draggable="false"
          />
        ))}
      </figure>
    )
  }
  if (actor.type === 'stars') {
    return (
      <div className={cls} style={style} aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Shape key={i} type="asterisk" color="var(--h-green)" style={{ '--i': i }} />
        ))}
      </div>
    )
  }
  if (actor.type === 'badge') {
    return (
      <div className={cls} style={style} aria-hidden="true">
        <CurvedLabel text="Product Designer | Portfolio" start={20} radius={40} className="hx__ring" />
        <Shape type="sparkle" color="var(--h-ink)" className="hx__spark" />
      </div>
    )
  }
  return null
}

export default function HeroCarousel() {
  const n = SLIDES.length
  const [active, setActive] = useState(0)
  const [prev, setPrev] = useState(null) // slide we came from (decides morph vs entrance)
  const [park, setPark] = useState(0) // which state the actors hold while the grid is showing
  const [snap, setSnap] = useState(false)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false) // full-screen game open
  const [inView, setInView] = useState(false) // only rotate slides while the hero is on screen
  const heroRef = useRef(null)
  const sceneRef = useRef(null)
  const stageRef = useRef(null)
  const [cell, setCell] = useState(null) // tinted grid box under the mouse
  const playBtnReturn = useRef(null)
  const navigate = useNavigate()

  const go = useCallback(
    (i) => {
      const next = ((i % n) + n) % n
      setActive((cur) => {
        if (cur === next) return cur
        setPrev(cur)
        return next
      })
    },
    [n],
  )

  // first paint: actors start hidden, then make their entrance
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    return () => cancelAnimationFrame(r)
  }, [])

  // while the grid shows, keep actors where they were, then quietly reset them to slide 1
  useEffect(() => {
    if (active < 2) {
      setPark(active)
      return
    }
    const t = setTimeout(() => {
      setSnap(true)
      setPark(0)
      requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)))
    }, 700)
    return () => clearTimeout(t)
  }, [active])

  // is the hero on screen?
  useEffect(() => {
    const el = heroRef.current
    if (!el || !('IntersectionObserver' in window)) return setInView(true)
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio >= 0.55), {
      threshold: [0, 0.55, 1],
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // auto-advance: only while the hero is in view, never while the game is open
  useEffect(() => {
    if (reduced() || playing || !inView) return
    let t
    const tick = () => {
      if (document.hidden) {
        t = setTimeout(tick, 1000)
        return
      }
      go(active + 1)
    }
    t = setTimeout(tick, SLIDES[active].duration)
    return () => clearTimeout(t)
  }, [active, playing, inView, go])

  // tint the grid box under the mouse (same maths as the CSS grid in .hero5__stage::before)
  useEffect(() => {
    const hero = heroRef.current
    const stage = stageRef.current
    if (!hero || !stage || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let last = ''
    const onMove = (e) => {
      const r = stage.getBoundingClientRect()
      const h = hero.getBoundingClientRect()
      const mobile = window.innerWidth <= 760
      const u = r.width / (mobile ? 390 : 2380)
      const pw = mobile ? 97.5 * u : 289 * u
      const ph = mobile ? 97.5 * u : 288.5 * u
      const x0 = mobile ? r.left : r.left + 174 * u
      const y0 = mobile ? r.top : r.top - 4 * u
      const line = mobile ? 1 : Math.max(1, 3 * u)
      const bottom = r.top + (mobile ? 664 : 1158) * u
      if (e.clientY > bottom || e.clientY < r.top) {
        if (last) setCell(null)
        last = ''
        return
      }
      const i = Math.floor((e.clientX - x0) / pw)
      const j = Math.floor((e.clientY - y0) / ph)
      const key = `${i},${j}`
      if (key === last) return
      last = key
      const top = Math.max(r.top, y0 + j * ph + line)
      setCell({
        left: x0 + i * pw + line - h.left,
        top: top - h.top,
        width: pw - line,
        height: Math.min(y0 + (j + 1) * ph, bottom) - top,
      })
    }
    const onLeave = () => {
      last = ''
      setCell(null)
    }
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // 3D tilt: the scene leans toward the cursor; layers sit at different depths
  useEffect(() => {
    const hero = heroRef.current
    const scene = sceneRef.current
    if (!hero || !scene || reduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    let raf = 0
    const set = (x, y) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        scene.style.setProperty('--tx', x.toFixed(3))
        scene.style.setProperty('--ty', y.toFixed(3))
      })
    }
    const onMove = (e) => {
      const r = scene.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 2 - 1
      const y = ((e.clientY - r.top) / r.height) * 2 - 1
      set(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)))
    }
    const onLeave = () => set(0, 0)
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  const showActors = ready && active < 2
  const morphing = prev !== null && prev < 2 && active < 2
  const at = active < 2 ? active : park

  return (
    <section
      className="hero5"
      ref={heroRef}
      aria-roledescription="carousel"
      aria-label="Introduction"
    >
      <h1 className="sr-only">Deepti Gupta — Product Designer. Crafting experiences that feel like a warm cup of chai.</h1>
      <p className="sr-only" aria-live="polite">
        {active === 0 && 'Crafting experiences that feel like a warm cup of chai.'}
        {active === 1 && 'Curiosity (not “killed the cat”) solved problems on Day 1.'}
        {active === 2 && 'Let’s play? A one-minute game: Spill the Tea.'}
      </p>

      <span className={`hero5__cell ${cell ? 'is-on' : ''}`} style={cell || undefined} aria-hidden="true" />
      <div ref={stageRef} className={`hero5__stage ${morphing ? 'is-morphing' : 'is-entering'} ${snap ? 'is-snap' : ''} on-${active}`}>
        <div className={`hero5__scene ${active === 2 ? 'is-flat' : ''}`} ref={sceneRef}>
        <div className={`s3-layer ${active === 2 ? 'is-on' : ''}`} aria-hidden={active !== 2}>
          <PlayPreview
            active={active === 2 && !playing}
            onPlay={(e) => {
              playBtnReturn.current = e?.currentTarget || null
              setPlaying(true)
            }}
            onProjects={() => navigate('/#projects')}
          />
          <div className="s3-badge" aria-hidden="true">
            <CurvedLabel text="Product Designer | Portfolio" start={20} radius={40} className="hx__ring" />
            <Shape type="sparkle" color="var(--h-ink)" className="hx__spark" />
          </div>
          <div className="s3-orbit" aria-hidden="true">
            <Shape type="sparkle" color="var(--h-ink)" />
          </div>
        </div>

        {ACTORS.map((a, i) => (
          <Actor key={a.id} actor={a} at={at} on={showActors} order={i} />
        ))}
        </div>

        <div
          className="hero5__controls"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(active + 1)
            if (e.key === 'ArrowLeft') go(active - 1)
          }}
        >
          <span className="hero5__count">
            {String(active + 1).padStart(2, '0')}/{String(n).padStart(2, '0')} {SLIDES[active].label}
          </span>
          <span className="hero5__pips">
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === active ? 'is-active' : ''}
                aria-label={`Go to slide ${i + 1}: ${s.label}`}
                aria-current={i === active}
                onClick={() => go(i)}
              />
            ))}
          </span>
        </div>
      </div>

      <GameScreen
        open={playing}
        onClose={() => {
          setPlaying(false)
          requestAnimationFrame(() => playBtnReturn.current?.focus?.())
        }}
      />
    </section>
  )
}
