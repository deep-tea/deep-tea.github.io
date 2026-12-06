/*
  Turns any image into warm brown-and-cream (dark coffee → parchment),
  so photos sit quietly under the coloured shapes.
  Apply with the `.duo` class (see styles.css). Transparency is kept.
*/
export default function InkFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="ink-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.23 0.5 0.8 0.94" />
          <feFuncG type="table" tableValues="0.14 0.35 0.7 0.91" />
          <feFuncB type="table" tableValues="0.09 0.25 0.6 0.85" />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}
