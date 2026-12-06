import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { site } from '../data/site.js'
import { COLS, ROUND_SECONDS, ROWS } from './engine.js'
import useTeaGame from './useTeaGame.js'
import CupBoard, { PieceIcon } from './CupBoard.jsx'
import { Shape } from '../components/Shapes.jsx'

/* Full-screen "Spill the Tea" game. Opens over the whole page. */
export default function GameScreen({ open, onClose }) {
  const { state: s, act } = useTeaGame({ active: open })
  const navigate = useNavigate()
  const rootRef = useRef(null)
  const [cell, setCell] = useState(56)
  const [showOver, setShowOver] = useState(false)

  // let the spill (or the last block) play out before the result card appears
  useEffect(() => {
    if (s.status !== 'over') {
      setShowOver(false)
      return
    }
    const t = setTimeout(() => setShowOver(true), s.reason === 'spill' ? 1500 : 500)
    return () => clearTimeout(t)
  }, [s.status, s.reason])

  // start a fresh round each time the screen opens; lock page scroll
  useEffect(() => {
    if (!open) return
    act('start')
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    rootRef.current?.focus()
    return () => {
      html.style.overflow = prev
      act('reset')
    }
  }, [open, act])

  // size the cup to the screen
  useEffect(() => {
    if (!open) return
    const fit = () => {
      const mobile = window.innerWidth < 760
      const h = window.innerHeight - (mobile ? 300 : 190)
      const w = mobile ? window.innerWidth - 90 : Math.min(window.innerWidth * 0.42, 560)
      setCell(Math.max(26, Math.min(78, Math.floor(Math.min(h / (ROWS + 2.4), w / (COLS + 2.6))))))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [open])

  // keyboard controls
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      const k = e.key
      const live = s.status === 'playing'
      // while a round is live, game keys always steer the tea (even if a button has focus)
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k) && (live || !e.target.closest?.('a, button'))) e.preventDefault()
      if (k === 'ArrowLeft' || k === 'a') act('move', { dx: -1 })
      else if (k === 'ArrowRight' || k === 'd') act('move', { dx: 1 })
      else if (k === 'ArrowUp' || k === 'w' || k === 'x') act('rotate')
      else if (k === 'ArrowDown' || k === 's') act('soft')
      else if (k === 'Escape') act(s.status === 'paused' ? 'resume' : 'pause')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, act, s.status])

  // pause automatically if the tab/window loses focus
  useEffect(() => {
    if (!open) return
    const onHide = () => act('pause')
    window.addEventListener('blur', onHide)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('blur', onHide)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [open, act])

  if (!open) return null

  const leave = (to) => {
    onClose()
    if (to) navigate(to)
  }
  const time = s.timeLeft
  const timePct = (time / ROUND_SECONDS) * 100

  return createPortal(
    <div className="game" role="dialog" aria-modal="true" aria-label="Spill the Tea — a one-minute game" ref={rootRef} tabIndex={-1}>
      <header className="game__bar">
        <button type="button" className="game__logo" onClick={() => leave('/')} aria-label="DeepTea — back to home">
          <img src={site.logo} alt="" />
        </button>
        <nav className="game__nav" aria-label="Leave the game">
          <button type="button" className="gbtn gbtn--text gbtn--sm game__nav-m" onClick={() => leave('/')}>Home</button>
          <button type="button" className="gbtn gbtn--sm game__exit" onClick={() => leave()} aria-label="Exit game">
            <span className="game__exit-label">Exit game</span> <span aria-hidden="true">✕</span>
          </button>
        </nav>
      </header>

      <main className="game__stage">
        {/* left: title + what's coming next */}
        <aside className="game__side game__side--left">
          <Shape type="sparkle" color="var(--h-ink)" className="game__spark" />
          <h2 className="game__title">Spill the tea</h2>
          <p className="game__tagline">Fill the cup, dissolve the rows — just don&apos;t let it overflow.</p>
          <div className="game__next">
            <span className="game__label">Next up</span>
            <div className="game__tray">
              {s.queue.slice(0, 3).map((k, i) => (
                <PieceIcon key={`${k}${i}`} pieceKey={k} cell={Math.round(cell * (i === 0 ? 0.5 : 0.38))} />
              ))}
            </div>
          </div>
        </aside>

        {/* the cup */}
        <div className="game__cup">
          <CupBoard state={s} cell={cell} />

          {s.status === 'countdown' && (
            <div className="game__overlay game__overlay--count" aria-live="assertive">
              <span key={s.count}>{s.count}</span>
            </div>
          )}

          {s.status === 'paused' && (
            <div className="game__overlay">
              <div className="game__card">
                <h3 className="game__card-title">Paused</h3>
                <p className="game__card-sub">Your chai is waiting.</p>
                <button type="button" className="gbtn gbtn--dark" onClick={() => act('resume')} autoFocus>
                  Resume
                </button>
              </div>
            </div>
          )}

          {s.status === 'over' && showOver && (
            <div className="game__overlay">
              <div className="game__card game__card--over" role="alertdialog" aria-label="Round over">
                <h3 className="game__card-title">{s.reason === 'spill' ? 'Tea spilled!' : 'Chai’s ready!'}</h3>
                <p className="game__card-sub">{s.reason === 'spill' ? 'The cup overflowed.' : 'Time’s up — 60 seconds well brewed.'}</p>
                <p className="game__final">
                  <span>{s.score}</span> points
                  {s.newBest && <em className="game__newbest">New best!</em>}
                </p>
                {s.fact && (
                  <div className="game__fact">
                    <span>Did you know? · {s.fact.tag}</span>
                    <p>{s.fact.text}</p>
                  </div>
                )}
                <div className="game__card-ctas">
                  <button type="button" className="gbtn gbtn--dark" onClick={() => act('start')} autoFocus>
                    Play again
                  </button>
                  <button type="button" className="gbtn" onClick={() => leave('/')}>
                    Home
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* right: scores, how to play, and the buttons */}
        <aside className="game__side game__side--right">
          <dl className="game__stats">
            <div>
              <dt>Score</dt>
              <dd>{s.score}</dd>
            </div>
            <div>
              <dt>Best</dt>
              <dd>{s.best}</dd>
            </div>
            <div>
              <dt>Rows</dt>
              <dd>{s.rows}</dd>
            </div>
          </dl>
          <div className={`game__timer ${time <= 10 ? 'is-low' : ''}`} role="timer" aria-label={`${time} seconds left`}>
            <span className="game__timer-bar" style={{ width: `${timePct}%` }} />
            <span className="game__timer-text">{time}s</span>
          </div>
          <ul className="game__keys" aria-label="Keyboard controls">
            <li><span><kbd>←</kbd><kbd>→</kbd></span> Move</li>
            <li><span><kbd>↑</kbd></span> Rotate</li>
            <li><span><kbd>↓</kbd></span> Drop faster</li>
          </ul>
          <div className="game__actions">
            {s.status === 'paused' ? (
              <button type="button" className="gbtn gbtn--dark" onClick={() => act('resume')}>Resume</button>
            ) : (
              <button type="button" className="gbtn gbtn--dark" onClick={() => act('pause')} disabled={s.status !== 'playing'}>
                Pause
              </button>
            )}
            <button type="button" className="gbtn" onClick={() => act('start')}>Restart</button>
            <button type="button" className="gbtn game__home" onClick={() => leave('/')}>Home</button>
          </div>
        </aside>
      </main>

      {/* touch controls */}
      <div className="pad" aria-label="Game controls">
        <button type="button" className="gbtn gbtn--icon gbtn--lg pad__btn" aria-label="Move left" onClick={() => act('move', { dx: -1 })}>◀</button>
        <button type="button" className="gbtn gbtn--icon gbtn--lg pad__btn" aria-label="Rotate" onClick={() => act('rotate')}>↻</button>
        <button type="button" className="gbtn gbtn--icon gbtn--lg pad__btn" aria-label="Move right" onClick={() => act('move', { dx: 1 })}>▶</button>
        <button type="button" className="gbtn gbtn--dark gbtn--icon gbtn--lg pad__btn" aria-label="Drop" onClick={() => act('hard')}>⤓</button>
        <button
          type="button"
          className="gbtn gbtn--icon gbtn--lg pad__btn"
          aria-label={s.status === 'paused' ? 'Resume' : 'Pause'}
          onClick={() => act(s.status === 'paused' ? 'resume' : 'pause')}
        >
          {s.status === 'paused' ? '▶' : '❚❚'}
        </button>
      </div>
    </div>,
    document.body,
  )
}
