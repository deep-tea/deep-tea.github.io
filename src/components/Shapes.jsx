import { useId } from 'react'

/*
  Shape kit — bold geometric stickers in the earthen palette.
  <Shape type="sunburst" color="var(--terracotta)" />
  All shapes are drawn in a 100×100 box and scale with the element's width.
*/

const polar = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]
}

const star = (points, outer, inner) =>
  Array.from({ length: points * 2 }, (_, i) => polar(i % 2 ? inner : outer, (i * 180) / points).join(',')).join(' ')

const SHAPES = {
  // 4-point sparkle
  sparkle: (c) => <path fill={c} d="M50 0C53 35 65 47 100 50 65 53 53 65 50 100 47 65 35 53 0 50 35 47 47 35 50 0Z" />,
  // spiky 8-point star
  star8: (c) => <polygon fill={c} points={star(8, 50, 17)} />,
  // ring of rays, like a sunburst stamp
  sunburst: (c) => (
    <g stroke={c} strokeWidth="5.5" strokeLinecap="butt">
      {Array.from({ length: 30 }, (_, i) => {
        const [x1, y1] = polar(28, i * 12)
        const [x2, y2] = polar(49, i * 12)
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
      })}
    </g>
  ),
  // chunky asterisk
  asterisk: (c) => (
    <g fill={c}>
      {[0, 60, 120].map((r) => (
        <rect key={r} x="39" y="0" width="22" height="100" rx="3" transform={`rotate(${r} 50 50)`} />
      ))}
    </g>
  ),
  // blocky cog / sun
  cog: (c) => (
    <g fill={c}>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x="41" y="2" width="18" height="26" transform={`rotate(${i * 36} 50 50)`} />
      ))}
    </g>
  ),
  // four quarter-circles, like a tile motif
  quarters: (c) => (
    <g fill={c}>
      <path d="M0 0H48V48A48 48 0 0 1 0 0Z" />
      <path d="M52 0A48 48 0 0 1 100 48H52Z" />
      <path d="M0 52H48V100A48 48 0 0 1 0 52Z" />
      <path d="M52 100A48 48 0 0 1 100 52V100Z" />
    </g>
  ),
  // four-petal flower / soft cross
  flower: (c) => (
    <g fill={c}>
      {[45, 135].map((r) => (
        <rect key={r} x="34" y="4" width="32" height="92" rx="16" transform={`rotate(${r} 50 50)`} />
      ))}
    </g>
  ),
}

export const SHAPE_TYPES = Object.keys(SHAPES)

export function Shape({ type = 'sparkle', color = 'var(--terracotta)', className = '', style }) {
  const draw = SHAPES[type] || SHAPES.sparkle
  return (
    <svg className={`shape shape--${type} ${className}`} viewBox="0 0 100 100" style={style} aria-hidden="true">
      {draw(color)}
    </svg>
  )
}

/* Text running around a circle. `start` = angle (deg, 0 = top) where the text begins. */
export function CurvedLabel({ text, start = 200, radius = 46, className = '' }) {
  const id = useId().replace(/:/g, '')
  const [x, y] = polar(radius, start)
  // full circle drawn clockwise from the start angle
  const [x2, y2] = polar(radius, start + 180)
  const d = `M${x},${y} A${radius},${radius} 0 1 1 ${x2},${y2} A${radius},${radius} 0 1 1 ${x},${y}`
  return (
    <svg className={`curved ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <path id={`c${id}`} d={d} fill="none" />
      <text>
        <textPath href={`#c${id}`}>{text}</textPath>
      </text>
    </svg>
  )
}

/* Rotating circular badge with a sparkle in the middle */
export function CircleBadge({ text, color = 'var(--mustard)', className = '' }) {
  return (
    <div className={`badge ${className}`} aria-hidden="true">
      <CurvedLabel text={text} start={0} radius={42} className="badge__text" />
      <Shape type="sparkle" color={color} className="badge__mark" />
    </div>
  )
}

/*
  Circular photo with a shape sticker behind and a curved label.
  `cutout` = transparent PNG that should pop out of the circle instead of being cropped.
*/
export function Medallion({
  src,
  alt = '',
  label,
  shape = 'sunburst',
  shapeColor = 'var(--terracotta)',
  shapeAt = 'tl', // tl | tr | bl | br | c
  labelStart = 200,
  cutout = false,
  accent,
  className = '',
}) {
  return (
    <div className={`medal ${cutout ? 'medal--cutout' : ''} ${className}`}>
      <Shape type={shape} color={shapeColor} className={`medal__shape medal__shape--${shapeAt}`} />
      {accent && <Shape type={accent.type} color={accent.color} className={`medal__accent medal__accent--${accent.at || 'tr'}`} />}
      <div className="medal__disc duo">
        <img src={src} alt={alt} loading="lazy" />
      </div>
      {label && <CurvedLabel text={`${label} •`} start={labelStart} radius={66} className="medal__label" />}
    </div>
  )
}
