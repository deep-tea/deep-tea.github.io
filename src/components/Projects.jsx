import { projectGroups } from '../data/site.js'
import SectionTitle from './SectionTitle.jsx'
import Journey from './Journey.jsx'
import { Medallion } from './Shapes.jsx'
import Numeral from './Numeral.jsx'

// sticker combinations cycled along the path
const LOOKS = [
  { shape: 'sunburst', shapeColor: 'var(--terracotta)', shapeAt: 'c', accent: { type: 'sparkle', color: 'var(--olive)', at: 'tr' } },
  { shape: 'quarters', shapeColor: 'var(--olive)', shapeAt: 'tl', accent: { type: 'star8', color: 'var(--ink)', at: 'br' } },
  { shape: 'cog', shapeColor: 'var(--mustard)', shapeAt: 'c', accent: { type: 'flower', color: 'var(--terracotta)', at: 'bl' } },
  { shape: 'asterisk', shapeColor: 'var(--mustard)', shapeAt: 'tl', accent: { type: 'sparkle', color: 'var(--terracotta)', at: 'br' } },
  { shape: 'star8', shapeColor: 'var(--terracotta)', shapeAt: 'tr', accent: { type: 'quarters', color: 'var(--sand)', at: 'bl' } },
  { shape: 'sunburst', shapeColor: 'var(--olive)', shapeAt: 'c', accent: { type: 'asterisk', color: 'var(--mustard)', at: 'tl' } },
]

const CUTOUTS = new Set(['bubbles', 'mybyk']) // transparent PNGs that pop out of the circle

const items = projectGroups.flatMap((g) => g.projects.map((p) => ({ ...p, group: g.title })))

export default function Projects() {
  return (
    <section className="projects" id="projects">
      <SectionTitle shape="sunburst">Handpicked projects</SectionTitle>
      <p className="projects__intro">Collection of case studies, illustrations &amp; experiences</p>

      <Journey
        items={items}
        getKey={(p) => p.slug}
        className="journey--projects"
        renderItem={(p, i, side) => {
          const look = LOOKS[i % LOOKS.length]
          const big = p.layout === 'feature'
          return (
            <a className={`stop stop--${side} ${big ? 'stop--big' : ''}`} href={p.href} target="_blank" rel="noreferrer">
              <div className="stop__media" data-anchor>
                <Medallion
                  src={p.image}
                  alt={p.name}
                  label={p.group}
                  labelStart={side === 'left' ? 205 : 25}
                  cutout={CUTOUTS.has(p.slug)}
                  {...look}
                />
              </div>
              <div className="stop__text">
                <Numeral className="stop__num" value={String(i + 1).padStart(2, '0')} />
                <h3 className="stop__name">{p.name}</h3>
                {p.subtitle && <p className="stop__sub">{p.subtitle}</p>}
                {p.tag && <p className="stop__tag">{p.tag}</p>}
                <p className="stop__desc">{p.description}</p>
                <span className="stop__cta">View project →</span>
              </div>
            </a>
          )
        }}
      />
    </section>
  )
}
