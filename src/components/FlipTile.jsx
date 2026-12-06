import { useEffect, useRef, useState } from 'react'
import { Scramble } from './HeroFx.jsx'

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Face({ face, live, run }) {
  if (face.type === 'image') {
    return (
      <div className="face__image">
        <img src={face.src} alt="" loading="eager" draggable="false" />
        {face.caption && <span className="face__caption">{face.caption}</span>}
      </div>
    )
  }
  return (
    <div className={`face__text tone-${face.tone || 'sand'}`}>
      {face.kicker && <span className="face__kicker">{face.kicker}</span>}
      <p className="face__statement">
        {live ? <Scramble key={run} text={face.text} speed={0.09} tail={6} /> : face.text}
      </p>
    </div>
  )
}

/*
  Two-sided card. One side is visible, the other waits with the next face.
  Each turn flips the card; once the turn finishes, the hidden side is
  loaded with the face after the one now showing.
*/
export default function FlipTile({ tile, delay = 0, interval = 4600, className = '' }) {
  const { faces, axis = 'y', shape = 'square' } = tile
  const n = faces.length
  const [s, setS] = useState({ flipped: false, front: 0, back: 1 % n, run: 0 })
  const paused = useRef(false)

  const flip = () => setS((p) => ({ ...p, flipped: !p.flipped, run: p.run + 1 }))

  useEffect(() => {
    if (n < 2 || reduced()) return
    let t
    const tick = () => {
      if (!paused.current && !document.hidden) flip()
      t = setTimeout(tick, interval)
    }
    t = setTimeout(tick, delay)
    return () => clearTimeout(t)
  }, [n, delay, interval])

  const onTurned = (e) => {
    if (e.target !== e.currentTarget) return
    setS((p) =>
      p.flipped ? { ...p, front: (p.back + 1) % n } : { ...p, back: (p.front + 1) % n },
    )
  }

  return (
    <div
      className={`tile tile--${shape} ${s.flipped ? 'is-flipped' : ''} ${className}`}
      data-axis={axis}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onClick={n > 1 ? flip : undefined}
      aria-hidden="true"
    >
      <div className="tile__inner" onTransitionEnd={onTurned}>
        <div className="face face--front">
          <Face face={faces[s.front]} live={!s.flipped} run={s.run} />
        </div>
        <div className="face face--back">
          <Face face={faces[s.back]} live={s.flipped} run={s.run} />
        </div>
      </div>
    </div>
  )
}
