import { hero, site } from '../data/site.js'
import HeroCarousel from './HeroCarousel.jsx'
import { Shape } from './Shapes.jsx'

export default function Hero() {
  return (
    <>
      <HeroCarousel />

      <section className="hero4" aria-label="About Deepti">
        <div className="hero4__below">
          <p className="hero4__intro">{hero.intro}</p>
          <div className="hero4__close">
            <Shape type="star8" color="var(--mustard)" className="hero4__star" />
            <p>
              {hero.closing.map((f) => (f.strong ? <strong key={f.t}>{f.t}</strong> : <span key={f.t}>{f.t}</span>))}
            </p>
            <div className="hero4__ctas">
              <a className="btn btn--primary" href={site.calendly} target="_blank" rel="noreferrer">
                Contact Me
              </a>
              <a className="btn btn--ghost" href="#projects">
                See work ↓
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
