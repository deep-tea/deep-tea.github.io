/* Big geometric numbers where every 0 is drawn as a ring — "2○23" */
export default function Numeral({ value, className = '' }) {
  return (
    <span className={`numeral ${className}`} aria-label={value} role="text">
      {String(value)
        .split('')
        .map((ch, i) =>
          ch === '0' ? (
            <span key={i} className="numeral__o" aria-hidden="true" />
          ) : (
            <span key={i} aria-hidden="true">
              {ch}
            </span>
          ),
        )}
    </span>
  )
}
