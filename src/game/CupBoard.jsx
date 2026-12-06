import { useMemo } from 'react'
import { CHAI, COLS, ROWS, cellsOf, dropDistance } from './engine.js'

const HEADROOM = 2 // rows drawn above the rim, where new pieces appear

/*
  Draws the cup, the settled tea blocks, the falling piece and its ghost.
  `cell` = block size in px.
*/
export default function CupBoard({ state, cell = 56, ghost = true, className = '' }) {
  const { board, piece, clearing, status, reason } = state
  const spilled = status === 'over' && reason === 'spill'

  const ghostCells = useMemo(() => {
    if (!ghost || !piece || status !== 'playing') return []
    const d = dropDistance(board, piece)
    return d > 0 ? cellsOf({ ...piece, y: piece.y + d }) : []
  }, [ghost, piece, board, status])

  const pieceCells = piece ? cellsOf(piece) : []
  const W = COLS * cell
  const H = (ROWS + HEADROOM) * cell

  // pixel-art spill: tea runs over the rim in chunky squares and pools on the saucer
  const spill = useMemo(() => {
    if (!spilled) return []
    const px = Math.max(4, Math.round(cell / 3))
    const rim = HEADROOM * cell
    const shades = ['#7a4a2a', '#a8642f', '#c9853f', '#a8642f']
    const pick = () => shades[Math.floor(Math.random() * shades.length)]
    const out = []
    // 1) the brim fills: a full line of tea pixels spreads out from the middle along the rim
    const wall = Math.round(cell * 0.22)
    const left = -wall - px
    const right = W + wall
    const n = Math.round((right - left) / px) + 1
    const mid = (n - 1) / 2
    let k = 0
    for (let i = 0; i < n; i++) {
      const d = Math.abs(i - mid) * 0.035
      out.push({ kind: 'drip', x: left + i * px, y: rim - px, px, c: pick(), d, k: k++ })
      if (Math.random() > 0.55) out.push({ kind: 'drip', x: left + i * px, y: rim - px * 2, px, c: pick(), d: d + 0.08, k: k++ })
    }
    const brimDone = mid * 0.035 + 0.1
    // 2) then it runs down both outer edges of the cup, two pixels wide
    const len = Math.floor((ROWS * cell) / px) - 1
    ;[left, right].forEach((x, side) => {
      for (let i = 0; i < len; i++) {
        const d = brimDone + i * 0.04
        out.push({ kind: 'drip', x, y: rim + i * px, px, c: pick(), d, k: k++ })
        if (i < len - 2 || Math.random() > 0.5) out.push({ kind: 'drip', x: side ? x - px : x + px, y: rim + i * px, px, c: pick(), d: d + 0.03, k: k++ })
      }
    })
    const edgesDone = brimDone + len * 0.04
    // a few drops pop off the brim
    for (let i = 0; i < 8; i++) {
      out.push({
        kind: 'pop',
        x: left + Math.floor(Math.random() * n) * px,
        y: rim - px * 2,
        px,
        c: pick(),
        d: Math.random() * brimDone,
        dx: Math.round((Math.random() - 0.5) * 4) * px,
        k: k++,
      })
    }
    // puddle on the saucer, spreading out from the middle
    const reach = W / 2 + cell * 1.4
    const base = H - Math.round(cell * 0.06)
    for (let r = 0; r < 2; r++) {
      const half = Math.floor((reach - r * px * 3) / px)
      for (let j = -half; j < half; j++) {
        if (r === 1 && Math.random() > 0.7) continue
        out.push({ kind: 'pool', x: W / 2 + j * px, y: base - (r + 1) * px, px, c: pick(), d: edgesDone + Math.abs(Math.abs(j) - Math.round(W / 2 / px)) * 0.025 + r * 0.15, k: k++ })
      }
    }
    return out
  }, [spilled, W, H, cell])

  const pos = (x, y) => ({
    left: x * cell,
    top: (y + HEADROOM) * cell,
    width: cell,
    height: cell,
  })

  return (
    <div
      className={`cup ${status === 'playing' ? 'is-playing' : ''} ${spilled ? 'is-spilled' : ''} ${className}`}
      style={{ '--cell': `${cell}px`, width: W, height: H }}
      aria-hidden="true"
    >
      {/* steam */}
      <div className="cup__steam">
        <span />
        <span />
        <span />
      </div>

      {/* the cup: saucer, ceramic shell, handle, and the tea well inside */}
      <span className="cup__saucer" style={{ top: H - cell * 0.06, left: -cell * 1.5, width: W + cell * 3, height: cell * 0.42 }} />
      <svg
        className="cup__handle"
        viewBox="0 0 100 120"
        style={{ width: cell * 1.7, height: cell * 2.4, left: W + cell * 0.05, top: HEADROOM * cell + ROWS * cell * 0.18 }}
      >
        <path className="cup__handle-edge" d="M0 16 C 92 6, 96 108, 0 104" />
        <path className="cup__handle-face" d="M0 16 C 92 6, 96 108, 0 104" />
      </svg>
      <span className="cup__shell" style={{ top: HEADROOM * cell - cell * 0.12, bottom: -cell * 0.22, left: -cell * 0.22, right: -cell * 0.22 }} />
      <div className="cup__body" style={{ top: HEADROOM * cell, height: ROWS * cell }} />

      {/* settled tea */}
      {board.map((row, y) =>
        row.map((c, x) =>
          c === null ? null : (
            <span
              key={`b${x}-${y}`}
              className={`blk ${clearing.includes(y) ? 'is-dissolving' : ''}`}
              style={{ ...pos(x, y), '--c': CHAI[c], '--i': x }}
            />
          ),
        ),
      )}

      {/* ghost: where the piece will land */}
      {ghostCells.map(([x, y]) => (
        <span key={`g${x}-${y}`} className="blk blk--ghost" style={{ ...pos(x, y), '--c': CHAI[piece.color] }} />
      ))}

      {/* the falling piece (cells above the headroom are hidden) */}
      {pieceCells
        .filter(([, y]) => y >= -HEADROOM)
        .map(([x, y]) => (
          <span key={`p${x}-${y}`} className="blk blk--live" style={{ ...pos(x, y), '--c': CHAI[piece.color] }} />
        ))}

      {/* spill */}
      {spilled && (
        <div className="cup__spill">
          {spill.map((p) => (
            <span
              key={p.k}
              className={`px px--${p.kind}`}
              style={{ left: p.x, top: p.y, width: p.px, height: p.px, background: p.c, animationDelay: `${p.d}s`, '--dx': `${p.dx || 0}px`, '--px': `${p.px}px` }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* small static drawing of a piece, for the "next" tray */
export function PieceIcon({ pieceKey, cell = 18 }) {
  const SH = {
    I: [[1, 1, 1, 1]],
    O: [
      [1, 1],
      [1, 1],
    ],
    T: [
      [1, 1, 1],
      [0, 1, 0],
    ],
    L: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    J: [
      [0, 1],
      [0, 1],
      [1, 1],
    ],
  }
  const color = { I: 4, O: 1, T: 3, L: 2, J: 0 }[pieceKey]
  const shape = SH[pieceKey]
  return (
    <span className="piece-icon" style={{ width: shape[0].length * cell, height: shape.length * cell }} aria-hidden="true">
      {shape.flatMap((row, y) =>
        row.map((v, x) =>
          v ? (
            <span key={`${x}-${y}`} className="blk" style={{ left: x * cell, top: y * cell, width: cell, height: cell, '--c': CHAI[color] }} />
          ) : null,
        ),
      )}
    </span>
  )
}
