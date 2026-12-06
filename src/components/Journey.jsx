import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/*
  Winding path layout.
  Renders `items` as alternating stops and threads a thick, smooth line through
  the centre of each stop's anchor (any element with [data-anchor]).
  The line draws itself as the section scrolls into view.

  <Journey items={list} renderItem={(item, i, side) => ...} />
*/

// Catmull-Rom spline through points → smooth cubic Bézier path
function spline(pts, tension = 0.5) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] || p2
    const c1 = [p1[0] + ((p2[0] - p0[0]) * tension) / 3, p1[1] + ((p2[1] - p0[1]) * tension) / 3]
    const c2 = [p2[0] - ((p3[0] - p1[0]) * tension) / 3, p2[1] - ((p3[1] - p1[1]) * tension) / 3]
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`
  }
  return d
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Journey({ items, renderItem, className = '', getKey = (it, i) => i }) {
  const wrapRef = useRef(null)
  const pathRef = useRef(null)
  const [geo, setGeo] = useState({ d: '', w: 0, h: 0 })

  // measure anchors and build the path
  useLayoutEffect(() => {
    const wrap = wrapRef.current
    const measure = () => {
      const box = wrap.getBoundingClientRect()
      const anchors = [...wrap.querySelectorAll('[data-anchor]')].map((el) => {
        const r = el.getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      })
      if (!anchors.length) return
      const w = box.width
      const h = box.height
      // lead in from the top centre, swing out past each stop, trail off the bottom
      const pts = [[w * 0.5, 0]]
      anchors.forEach((a, i) => {
        if (i > 0) {
          const prev = anchors[i - 1]
          const midY = (prev[1] + a[1]) / 2
          // a loop that overshoots toward the side the next stop is NOT on
          const swingX = a[0] < w / 2 ? Math.min(w * 0.94, a[0] + w * 0.62) : Math.max(w * 0.06, a[0] - w * 0.62)
          pts.push([swingX, midY])
        }
        pts.push(a)
      })
      pts.push([w * 0.5, h])
      setGeo({ d: spline(pts), w, h })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    // images loading can shift layout
    wrap.querySelectorAll('img').forEach((img) => img.addEventListener('load', measure))
    return () => ro.disconnect()
  }, [items])

  // draw-on-scroll
  useEffect(() => {
    const path = pathRef.current
    if (!path || !geo.d) return
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len}`
    if (reduced()) {
      path.style.strokeDashoffset = '0'
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const r = wrapRef.current.getBoundingClientRect()
      const vh = window.innerHeight
      const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height))
      path.style.strokeDashoffset = `${len * (1 - p)}`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [geo])

  return (
    <div className={`journey ${className}`} ref={wrapRef}>
      <svg className="journey__line" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true">
        <path ref={pathRef} d={geo.d} />
      </svg>
      <ol className="journey__list">
        {items.map((item, i) => (
          <li key={getKey(item, i)} className={`journey__stop journey__stop--${i % 2 ? 'right' : 'left'}`}>
            {renderItem(item, i, i % 2 ? 'right' : 'left')}
          </li>
        ))}
      </ol>
    </div>
  )
}
