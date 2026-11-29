import { about } from '../data/site.js'
import Contact from '../components/Contact.jsx'

function Sparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12C11.4 17.6 6.4 12.6 0 12 6.4 11.4 11.4 6.4 12 0z" />
    </svg>
  )
}

export default function About() {
  const { philosophy, journey } = about

  return (
    <>
      <section className="about-card">
        <h1 className="display accent about-card__heading">{about.heading}</h1>

        {/* Intro */}
        <div className="about-block about-block--split">
          <div>
            <h5 className="about-block__title">Yep, that&apos;s me</h5>
            <p className="muted about-block__text">
              {about.bio.map((b, i) => (typeof b === 'string' ? b : <strong key={i}>{b.strong}</strong>))}
            </p>
          </div>
          <div className="about-photo">
            <img src={about.photo} alt="Deepti Gupta" />
            <Sparkle className="sparkle sparkle--a" />
            <Sparkle className="sparkle sparkle--b" />
          </div>
        </div>

        {/* Philosophy */}
        <div className="about-block about-block--split about-block--reverse">
          <div>
            <h5 className="about-block__title">{philosophy.title}</h5>
            <h6 className="hand">{philosophy.aside}</h6>
            <p className="muted about-block__text">{philosophy.text}</p>
            <p className="accent about-block__text">{philosophy.highlight}</p>
          </div>
          <div className="about-yoda">
            <img src={philosophy.image} alt="" />
          </div>
        </div>

        {/* Journey */}
        <div className="about-block">
          <h5 className="about-block__title">{journey.title}</h5>
          <h6 className="hand">{journey.aside}</h6>
          <p className="muted about-block__text">{journey.intro}</p>

          <ol className="timeline">
            {journey.milestones.map((m) => (
              <li key={m.year} className="timeline__item">
                <div className="timeline__year">
                  <span>{m.year}</span>
                  {m.after && <small className="accent">{m.after}</small>}
                </div>
                <div className="timeline__dot" aria-hidden />
                <div className="timeline__content">
                  <h6>{m.title}</h6>
                  {m.points.map((p) => (
                    <p key={p} className="muted">{p}</p>
                  ))}
                  <p className="accent timeline__note">{m.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Photobooth */}
        <div className="about-block">
          <h5 className="about-block__title photobooth__title">
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="6" width="20" height="14" rx="3" />
              <circle cx="12" cy="13" r="4" />
              <path d="M8 6l1.5-2.5h5L16 6" />
            </svg>
            The Photobooth
          </h5>
          <div className="photobooth">
            {about.photobooth.map((ph, i) => (
              <figure key={ph.caption} className="polaroid" style={{ '--tilt': `${i % 2 ? 1 : -1}deg` }}>
                <img src={ph.src} alt={ph.caption} loading="lazy" />
                <figcaption className="hand">{ph.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Contact title="Drop a message & I'll be there" showSchedule={false} />
    </>
  )
}
