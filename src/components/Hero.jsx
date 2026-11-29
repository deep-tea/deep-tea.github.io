import { hero, site } from '../data/site.js'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__media">
        <div className="hero__greeting">
          <span className="hero__hindi">{hero.greetingHindi}</span>
          <span className="hero__hello">{hero.greeting}</span>
        </div>
        <video
          className="hero__video"
          src={site.heroVideo}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <a
          className="hero__badge"
          href="https://deeptea.framer.website/playground"
          target="_blank"
          rel="noreferrer"
          title="Playground | Explore Experiments"
        >
          <img src={site.playgroundBadge} alt="Playground — explore experiments" />
        </a>
      </div>

      <div className="hero__copy">
        <p className="hero__welcome">{hero.welcome}</p>
        <h1 className="display hero__title">{hero.title}</h1>
        <span className="chip">{hero.tagline}</span>
        <p className="muted hero__desc">{hero.description}</p>
        <a className="btn btn--primary" href={site.calendly} target="_blank" rel="noreferrer">
          Contact Me
        </a>
      </div>
    </section>
  )
}
