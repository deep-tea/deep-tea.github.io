import { about } from '../data/site.js'
import Contact from '../components/Contact.jsx'
import Journey from '../components/Journey.jsx'
import Numeral from '../components/Numeral.jsx'
import { Medallion, Shape } from '../components/Shapes.jsx'

// a photo + curved label + sticker for each milestone (photos from the photobooth set)
const MILESTONE_LOOKS = [
  { label: 'Beginnings', photo: 2, shape: 'cog', shapeColor: 'var(--mustard)', shapeAt: 'c', accent: { type: 'sparkle', color: 'var(--olive)', at: 'tr' } },
  { label: 'Design club', photo: 1, shape: 'quarters', shapeColor: 'var(--olive)', shapeAt: 'tl', accent: { type: 'star8', color: 'var(--ink)', at: 'br' } },
  { label: 'Leadership', photo: 3, shape: 'sunburst', shapeColor: 'var(--terracotta)', shapeAt: 'c', accent: { type: 'flower', color: 'var(--mustard)', at: 'bl' } },
]

export default function About() {
  const { philosophy, journey } = about

  return (
    <>
      <section className="about">
        <header className="about__head">
          <Shape type="asterisk" color="var(--mustard)" className="about__head-shape" />
          <h1 className="about__heading">{about.heading}</h1>
        </header>

        {/* Intro */}
        <div className="about-row">
          <div className="about-row__text">
            <h2 className="about-row__title">Yep, that&apos;s me</h2>
            <p className="about-row__body">
              {about.bio.map((b, i) => (typeof b === 'string' ? b : <strong key={i}>{b.strong}</strong>))}
            </p>
          </div>
          <Medallion
            src={about.photo}
            alt="Deepti Gupta"
            label="Hello there"
            labelStart={25}
            shape="sunburst"
            shapeColor="var(--terracotta)"
            shapeAt="c"
            accent={{ type: 'sparkle', color: 'var(--mustard)', at: 'tr' }}
            className="medal--md"
          />
        </div>

        {/* Philosophy */}
        <div className="about-row about-row--flip">
          <div className="about-row__text">
            <h2 className="about-row__title">{philosophy.title}</h2>
            <p className="about-row__aside">{philosophy.aside}</p>
            <p className="about-row__body">{philosophy.text}</p>
            <p className="about-row__quote">{philosophy.highlight}</p>
          </div>
          <Medallion
            src={philosophy.image}
            alt=""
            label="Yoda mode"
            labelStart={205}
            cutout
            shape="quarters"
            shapeColor="var(--olive)"
            shapeAt="tl"
            accent={{ type: 'star8', color: 'var(--ink)', at: 'br' }}
            className="medal--md"
          />
        </div>

        {/* Journey */}
        <div className="about-journey">
          <h2 className="about-row__title">{journey.title}</h2>
          <p className="about-row__aside">{journey.aside}</p>
          <p className="about-row__body">{journey.intro}</p>

          <Journey
            items={journey.milestones}
            getKey={(m) => m.year}
            className="journey--about"
            renderItem={(m, i, side) => {
              const look = MILESTONE_LOOKS[i % MILESTONE_LOOKS.length]
              const photo = about.photobooth[look.photo] || about.photobooth[0]
              return (
                <div className={`stop stop--${side}`}>
                  <div className="stop__media" data-anchor>
                    <Medallion
                      src={photo.src}
                      alt={photo.caption}
                      label={look.label}
                      labelStart={side === 'left' ? 205 : 25}
                      shape={look.shape}
                      shapeColor={look.shapeColor}
                      shapeAt={look.shapeAt}
                      accent={look.accent}
                    />
                  </div>
                  <div className="stop__text">
                    <Numeral className="stop__num stop__num--year" value={m.year} />
                    <h3 className="stop__title">{m.title}</h3>
                    {m.points.map((p) => (
                      <p key={p} className="stop__desc">
                        {p}
                      </p>
                    ))}
                    <p className="stop__note">{m.note}</p>
                    {m.after && <p className="stop__after">{m.after}</p>}
                  </div>
                </div>
              )
            }}
          />
        </div>

        {/* Photobooth */}
        <div className="about-booth">
          <h2 className="about-row__title">
            <Shape type="sparkle" color="var(--terracotta)" className="about-booth__mark" />
            The Photobooth
          </h2>
          <div className="photobooth">
            {about.photobooth.map((ph, i) => (
              <figure key={ph.caption} className="polaroid duo" style={{ '--tilt': `${i % 2 ? 1.2 : -1.2}deg` }}>
                <Shape
                  type={['sunburst', 'asterisk', 'quarters', 'cog', 'star8', 'flower'][i % 6]}
                  color={['var(--terracotta)', 'var(--mustard)', 'var(--olive)', 'var(--mustard)', 'var(--terracotta)', 'var(--olive)'][i % 6]}
                  className={`polaroid__sticker polaroid__sticker--${i % 2 ? 'r' : 'l'}`}
                />
                <img src={ph.src} alt={ph.caption} loading="lazy" />
                <figcaption>{ph.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <Contact title="Drop a message & I'll be there" showSchedule={false} />
    </>
  )
}
