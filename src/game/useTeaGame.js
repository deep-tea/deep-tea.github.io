import { useCallback, useEffect, useReducer, useRef } from 'react'
import {
  SPILL_FACTS,
  PIECE_POINTS,
  ROUND_SECONDS,
  bestPlacement,
  clearRows,
  dropDistance,
  emptyBoard,
  gravityMs,
  lock,
  makeBag,
  makePiece,
  scoreForRows,
  tryMove,
  tryRotate,
} from './engine.js'

const BEST_KEY = 'deeptea-spill-best'
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
const writeBest = (v) => {
  try {
    localStorage.setItem(BEST_KEY, String(v))
  } catch {
    /* storage unavailable: best score just won't persist */
  }
}

const fillQueue = (q) => {
  let out = q
  while (out.length < 4) out = [...out, ...makeBag()]
  return out
}

const initial = () => ({
  board: emptyBoard(),
  piece: null,
  queue: fillQueue([]),
  score: 0,
  pieces: 0,
  rows: 0,
  status: 'idle', // idle | countdown | playing | paused | over
  count: 3,
  timeLeft: ROUND_SECONDS,
  clearing: [],
  reason: null, // 'spill' | 'time'
  fact: null,
  best: readBest(),
  newBest: false,
  target: null, // demo bot's chosen placement
})

function spawn(s) {
  const [key, ...rest] = s.queue
  return { ...s, piece: makePiece(key), queue: fillQueue(rest), target: null }
}

function finish(s, reason) {
  const newBest = s.score > s.best
  const best = newBest ? s.score : s.best
  return {
    ...s,
    status: 'over',
    reason,
    best,
    newBest: newBest && s.score > 0,
    fact: SPILL_FACTS[Math.floor(Math.random() * SPILL_FACTS.length)],
  }
}

function settle(s, piece) {
  const { board, spilled, fullRows } = lock(s.board, piece)
  const base = { ...s, board, piece: null, pieces: s.pieces + 1, score: s.score + PIECE_POINTS }
  if (spilled) return finish({ ...base, board: s.board, piece }, 'spill')
  if (fullRows.length) {
    return { ...base, clearing: fullRows, rows: s.rows + fullRows.length, score: base.score + scoreForRows(fullRows.length) }
  }
  return spawn(base)
}

function reducer(s, a) {
  const live = s.status === 'playing' && s.piece && !s.clearing.length
  switch (a.type) {
    case 'start':
      return { ...spawn({ ...initial(), best: s.best }), status: a.demo ? 'playing' : 'countdown' }
    case 'count':
      return s.count > 1 ? { ...s, count: s.count - 1 } : { ...s, status: 'playing', count: 0 }
    case 'tick': {
      if (!live) return s
      const moved = tryMove(s.board, s.piece, 0, 1)
      return moved ? { ...s, piece: moved } : settle(s, s.piece)
    }
    case 'move': {
      if (!live) return s
      const moved = tryMove(s.board, s.piece, a.dx, 0)
      return moved ? { ...s, piece: moved } : s
    }
    case 'rotate': {
      if (!live) return s
      const r = tryRotate(s.board, s.piece)
      return r ? { ...s, piece: r } : s
    }
    case 'soft': {
      if (!live) return s
      const moved = tryMove(s.board, s.piece, 0, 1)
      return moved ? { ...s, piece: moved, score: s.score + 1 } : settle(s, s.piece)
    }
    case 'hard': {
      if (!live) return s
      const d = dropDistance(s.board, s.piece)
      return settle({ ...s, score: s.score + d * 2 }, { ...s.piece, y: s.piece.y + d })
    }
    case 'cleared':
      return spawn({ ...s, board: clearRows(s.board, s.clearing), clearing: [] })
    case 'second':
      if (s.status !== 'playing') return s
      return s.timeLeft > 1 ? { ...s, timeLeft: s.timeLeft - 1 } : finish({ ...s, timeLeft: 0 }, 'time')
    case 'pause':
      return s.status === 'playing' ? { ...s, status: 'paused' } : s
    case 'resume':
      return s.status === 'paused' ? { ...s, status: 'playing' } : s
    case 'target':
      return { ...s, target: a.target }
    case 'reset':
      return { ...initial(), best: s.best }
    default:
      return s
  }
}

/*
  useTeaGame({ demo })
  demo = true → a bot plays on its own forever (for the carousel preview).
*/
export default function useTeaGame({ demo = false, active = true } = {}) {
  const [s, dispatch] = useReducer(reducer, undefined, initial)
  const sRef = useRef(s)
  sRef.current = s

  // save a new best score
  useEffect(() => {
    if (!demo && s.status === 'over' && s.newBest) writeBest(s.best)
  }, [demo, s.status, s.newBest, s.best])

  // countdown 3 · 2 · 1
  useEffect(() => {
    if (s.status !== 'countdown') return
    const t = setTimeout(() => dispatch({ type: 'count' }), 650)
    return () => clearTimeout(t)
  }, [s.status, s.count])

  // gravity (or the bot's moves in demo mode)
  useEffect(() => {
    if (!active || s.status !== 'playing' || !s.piece || s.clearing.length) return
    if (demo) {
      const p = s.piece
      if (!s.target) {
        // plays well at first, then gets sloppy so the cup eventually spills (and the loop restarts)
        const target = bestPlacement(s.board, p, s.pieces > 9 ? 60 : 0.8)
        const t = setTimeout(() => dispatch({ type: 'target', target }), 200)
        return () => clearTimeout(t)
      }
      const want = s.target
      let action = { type: 'tick' }
      if (JSON.stringify(p.shape) !== JSON.stringify(want.shape)) action = { type: 'rotate' }
      else if (p.x !== want.x) action = { type: 'move', dx: Math.sign(want.x - p.x) }
      const t = setTimeout(() => dispatch(action), action.type === 'tick' ? 150 : 110)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => dispatch({ type: 'tick' }), gravityMs(s.pieces))
    return () => clearTimeout(t)
  }, [active, demo, s.status, s.piece, s.clearing, s.target, s.board, s.pieces])

  // dissolve full rows, then carry on
  useEffect(() => {
    if (!s.clearing.length) return
    const t = setTimeout(() => dispatch({ type: 'cleared' }), 460)
    return () => clearTimeout(t)
  }, [s.clearing])

  // the 60-second clock
  useEffect(() => {
    if (demo || s.status !== 'playing') return
    const t = setInterval(() => dispatch({ type: 'second' }), 1000)
    return () => clearInterval(t)
  }, [demo, s.status])

  // demo: start on its own and loop after a spill
  useEffect(() => {
    if (!demo || !active) return
    if (s.status === 'idle') dispatch({ type: 'start', demo: true })
    if (s.status === 'over') {
      const t = setTimeout(() => dispatch({ type: 'start', demo: true }), 2200)
      return () => clearTimeout(t)
    }
  }, [demo, active, s.status])

  const act = useCallback((type, extra) => dispatch({ type, ...extra }), [])
  return { state: s, act }
}
