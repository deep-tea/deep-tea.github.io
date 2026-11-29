import { projectGroups } from '../data/site.js'
import SectionTitle from './SectionTitle.jsx'

function ProjectCard({ p }) {
  return (
    <a
      className={`card card--${p.layout}`}
      href={p.href}
      target="_blank"
      rel="noreferrer"
      style={p.bg ? { '--card-bg': p.bg } : undefined}
    >
      <div className="card__media">
        <img src={p.image} alt={p.name} loading="lazy" />
      </div>
      <div className="card__body">
        <h5 className="card__name">{p.name}</h5>
        {p.subtitle && <h4 className="card__subtitle">{p.subtitle}</h4>}
        {p.tag && <h6 className="card__tag">{p.tag}</h6>}
        <p className="muted card__desc">{p.description}</p>
        {p.cta && (
          <span className="card__cta">
            View project <span aria-hidden>›</span>
          </span>
        )}
      </div>
    </a>
  )
}

export default function Projects() {
  return (
    <section className="projects" id="projects">
      <SectionTitle>Handpicked projects</SectionTitle>
      <p className="muted projects__intro">Collection of case studies, illustrations &amp; experiences</p>

      {projectGroups.map((g) => (
        <div className="group" key={g.title}>
          <span className="chip">{g.title}</span>
          <div className="grid">
            {g.projects.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
