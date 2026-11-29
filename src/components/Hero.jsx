import { useState } from 'react'
import { hero, site } from '../data/site.js'
import { useTypewriter, Scramble } from './HeroFx.jsx'
import PixelField from './PixelField.jsx'
import PixelGirl from './PixelGirl.jsx'

const fullHeadline = `${hero.line1} ${hero.typedWords.map((w) => w.text).join(', ')} ${hero.line2Rest} ${hero.line3}`

export default function Hero() {
  const [tldr, setTldr] = useState(false)
  const [runs, setRuns] = useState(0) // bumps to replay the decode animation
  const { text, color, holding } = useTypewriter(hero.typedWords)

  // character offsets so each highlighted segment decodes in sequence
  let offset = 0
  const segments = hero.long.map((seg) => {
    const start = offset
    offset += seg.t.length
    return { ...seg, start }
  })

  return (
    <section className="hero2">
      <div className="hero2__main">
        <div className="hero2__text">
          <p className="hero2__eyebrow">
            <span className="hero2__hindi">{hero.greetingHindi}</span>
            <span className="hero2__name">{hero.eyebrow}</span>
            <span className="muted"> · {hero.role}</span>
          </p>

          <h1 className="hero2__title" aria-label={fullHeadline}>
            <span aria-hidden="true">
              <span className="hero2__line">{hero.line1}</span>
              <span className="hero2__line">
                <span className="hero2__typed" style={{ color }}>
                  {text}
                </span>
                <span
                  className={`hero2__cursor ${holding ? 'is-blinking' : ''}`}
                  style={{ background: color }}
                />{' '}
                {hero.line2Rest}
              </span>
              <span className="hero2__line hero2__line--muted">{hero.line3}</span>
            </span>
          </h1>

          <button
            type="button"
            className="tldr"
            aria-pressed={tldr}
            onClick={() => {
              setTldr((v) => !v)
              setRuns((n) => n + 1)
            }}
          >
            <span className="tldr__switch" aria-hidden="true" />
            TL;DR
          </button>

          {/* Both versions share one grid cell, so toggling never shifts the layout */}
          <div className="hero2__swap">
            <p className="hero2__long" aria-hidden={tldr} data-active={!tldr}>
              {segments.map((s) => {
                const content = tldr ? (
                  s.t
                ) : (
                  <Scramble key={`${s.start}-${runs}`} text={s.t} delay={s.start * 2.2} speed={0.45} tail={10} />
                )
                return s.strong ? <strong key={s.start}>{content}</strong> : <span key={s.start}>{content}</span>
              })}
            </p>
            <ul className="hero2__tags" aria-hidden={!tldr} data-active={tldr}>
              {hero.short.map((tag, i) => (
                <li key={tag}>
                  {tldr ? <Scramble key={`${tag}-${runs}`} text={tag} delay={i * 70} speed={0.06} tail={6} /> : tag}
                </li>
              ))}
            </ul>
          </div>

          <div className="hero2__ctas">
            <a className="btn btn--primary" href={site.calendly} target="_blank" rel="noreferrer">
              Contact Me
            </a>
            <a className="btn btn--ghost" href="#projects">
              See work ↓
            </a>
          </div>
        </div>

        <PixelGirl src={site.heroVideo} />
      </div>

      <PixelField height={120} />
    </section>
  )
}
