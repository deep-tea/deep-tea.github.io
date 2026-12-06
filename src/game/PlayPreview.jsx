import { useEffect, useRef, useState } from 'react'
import { COLS, ROWS } from './engine.js'
import useTeaGame from './useTeaGame.js'
import CupBoard, { PieceIcon } from './CupBoard.jsx'

/* Slide 3 of the hero: a self-playing preview of the game + the two choices. */
export default function PlayPreview({ active, onPlay, onProjects }) {
  const { state } = useTeaGame({ demo: true, active })
  const boxRef = useRef(null)
  const [cell, setCell] = useState(32)

  useEffect(() => {
    const el = boxRef.current
    const fit = () => {
      const h = el.clientHeight
      const w = el.clientWidth
      setCell(Math.max(14, Math.floor(Math.min(h / (ROWS + 2.3), w / (COLS + 2.6)))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="s3">
      <h2 className="s3__title">Let&apos;s play?</h2>
      <p className="s3__sub">Coz who doesn&apos;t love to spill the tea :)</p>

      <div className="s3__panel">
        <div className="s3__tray" aria-hidden="true">
          {state.queue.slice(0, 4).map((k, i) => (
            <PieceIcon key={`${k}${i}`} pieceKey={k} cell={Math.max(9, Math.round(cell * 0.42))} />
          ))}
        </div>

        <button type="button" className="s3__cup" ref={boxRef} onClick={onPlay} aria-label="Play Spill the Tea">
          <CupBoard state={state} cell={cell} ghost={false} />
        </button>

        <div className="s3__pitch">
          <p className="s3__rules">Stack the tea blocks, dissolve full rows — and don&apos;t let the cup overflow.</p>
          <p className="s3__round">
            <em>One round</em> · 60 seconds
          </p>
          <ul className="s3__keys" aria-label="How to play">
            <li><kbd>←</kbd><kbd>→</kbd> Move</li>
            <li><kbd>↑</kbd> Rotate</li>
            <li><kbd>↓</kbd> Drop faster</li>
          </ul>
          <div className="s3__ctas">
            <button type="button" className="gbtn gbtn--dark gbtn--lg" onClick={onPlay}>
              Yesss! Let&apos;s play <span aria-hidden="true">▶</span>
            </button>
            <button type="button" className="gbtn gbtn--lg" onClick={onProjects}>
              View projects
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
