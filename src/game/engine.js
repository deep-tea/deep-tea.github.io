/*
  Spill the Tea — a tiny Tetris played inside a chai cup.
  Pure functions only (no React): easy to test and reuse for the demo.

  Board: COLS × ROWS cells. Pieces spawn above the rim (negative y);
  if a piece locks with any cell above the rim, the tea spills → game over.
*/

export const COLS = 6
export const ROWS = 8
export const ROUND_SECONDS = 60

// chai shades: strong decoction → milky
export const CHAI = ['#4a2c1d', '#7a4a2a', '#a8642f', '#c9853f', '#dfa94f', '#ebc77f']

// five friendly shapes (no S/Z) — big board cells, quick rounds
const SHAPES = {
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
const COLOR_OF = { I: 4, O: 1, T: 3, L: 2, J: 0 }
export const SHAPE_KEYS = Object.keys(SHAPES)

const SCORE_FOR_ROWS = [0, 100, 250, 450, 700]
export const PIECE_POINTS = 5

export const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null))

export function rotate(m) {
  // clockwise
  return m[0].map((_, c) => m.map((row) => row[c]).reverse())
}

export function makePiece(key) {
  const shape = SHAPES[key]
  return { key, shape, color: COLOR_OF[key], x: Math.floor((COLS - shape[0].length) / 2), y: -shape.length }
}

// 7-bag style randomiser over our 5 shapes: every shape once per bag
export function makeBag(rand = Math.random) {
  const bag = [...SHAPE_KEYS]
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }
  return bag
}

export function cellsOf(p) {
  const out = []
  p.shape.forEach((row, dy) =>
    row.forEach((v, dx) => {
      if (v) out.push([p.x + dx, p.y + dy])
    }),
  )
  return out
}

export function collides(board, p) {
  return cellsOf(p).some(([x, y]) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && board[y][x] !== null))
}

export function tryMove(board, p, dx, dy) {
  const n = { ...p, x: p.x + dx, y: p.y + dy }
  return collides(board, n) ? null : n
}

export function tryRotate(board, p) {
  const shape = rotate(p.shape)
  for (const kick of [0, -1, 1, -2, 2]) {
    const n = { ...p, shape, x: p.x + kick }
    if (!collides(board, n)) return n
  }
  return null
}

export function dropDistance(board, p) {
  let d = 0
  while (tryMove(board, p, 0, d + 1)) d++
  return d
}

// lock the piece; returns { board, spilled, fullRows }
export function lock(board, p) {
  const b = board.map((r) => r.slice())
  let spilled = false
  cellsOf(p).forEach(([x, y]) => {
    if (y < 0) spilled = true
    else b[y][x] = p.color
  })
  const fullRows = b.map((r, i) => (r.every((c) => c !== null) ? i : -1)).filter((i) => i >= 0)
  return { board: b, spilled, fullRows }
}

export function clearRows(board, rows) {
  const keep = board.filter((_, i) => !rows.includes(i))
  return [...Array.from({ length: rows.length }, () => Array(COLS).fill(null)), ...keep]
}

export const scoreForRows = (n) => SCORE_FOR_ROWS[Math.min(n, 4)]

// gravity speeds up a little with every piece
export const gravityMs = (pieces) => Math.max(240, 620 - pieces * 22)

/* ---------- demo bot: picks a reasonable placement for a piece ---------- */
export function bestPlacement(board, piece, noise = 0.8) {
  let best = null
  let shape = piece.shape
  for (let r = 0; r < 4; r++) {
    const w = shape[0].length
    for (let x = 0; x <= COLS - w; x++) {
      let p = { ...piece, shape, x, y: -shape.length }
      if (collides(board, p)) continue
      p = { ...p, y: p.y + dropDistance(board, p) }
      const { board: b, spilled, fullRows } = lock(board, p)
      const after = clearRows(b, fullRows)
      // heuristic: fewer holes, lower stack, more cleared rows
      let holes = 0
      let agg = 0
      for (let c = 0; c < COLS; c++) {
        let seen = false
        for (let y = 0; y < ROWS; y++) {
          if (after[y][c] !== null) {
            if (!seen) agg += ROWS - y
            seen = true
          } else if (seen) holes++
        }
      }
      const s = fullRows.length * 8 - holes * 5 - agg * 0.6 - (spilled ? 100 : 0) + Math.random() * noise
      if (!best || s > best.score) best = { score: s, shape, x }
    }
    shape = rotate(shape)
  }
  return best
}

/* ---------- facts about AI & design, shown when the round ends ---------- */
export const SPILL_FACTS = [
  { tag: 'AI', text: 'The term “artificial intelligence” was coined in a 1955 proposal for the Dartmouth summer workshop of 1956, often called the birth of AI as a field.' },
  { tag: 'AI', text: 'Alan Turing’s 1950 paper proposed “the imitation game” — judging a machine by whether its conversation can pass for a person’s. We now call it the Turing test.' },
  { tag: 'AI', text: 'ELIZA, built at MIT in 1966, was one of the first chatbots. It used simple pattern matching, yet many users felt it understood them — now known as the ELIZA effect.' },
  { tag: 'AI', text: 'In 1997 IBM’s Deep Blue became the first computer to beat a reigning world chess champion, Garry Kasparov, in a full match.' },
  { tag: 'AI', text: 'Large language models read text as “tokens” — chunks of words. In English, a token averages roughly three-quarters of a word.' },
  { tag: 'AI', text: 'The “T” in GPT stands for Transformer, a neural-network architecture introduced in the 2017 paper “Attention Is All You Need”.' },
  { tag: 'AI', text: 'When an AI model states something false with confidence, it’s called a hallucination. Grounding answers in retrieved sources (RAG) is one common way to reduce it.' },
  { tag: 'Design', text: 'Hick’s law: the time it takes to make a decision grows with the number and complexity of choices — a reason to keep menus and options lean.' },
  { tag: 'Design', text: 'Fitts’s law: the time to reach a target depends on its distance and size. Bigger, closer buttons are faster to hit — and screen edges act as infinitely large targets.' },
  { tag: 'Design', text: 'Jakob Nielsen’s research suggests testing with about 5 users uncovers most usability problems in a design — iterating with small rounds beats one big study.' },
  { tag: 'Design', text: 'WCAG asks for a contrast ratio of at least 4.5:1 for normal body text so it stays readable for people with low vision.' },
  { tag: 'Design', text: 'Don Norman coined the term “user experience” in the early 1990s while working at Apple, to cover every part of a person’s interaction with a product.' },
  { tag: 'Design', text: 'The Xerox Alto (1973) pioneered the graphical user interface — windows, icons and a mouse — that later shaped the Macintosh and Windows.' },
  { tag: 'Design', text: 'Apple and Google recommend touch targets of about 44pt and 48dp respectively — roughly the size of a fingertip.' },
]
