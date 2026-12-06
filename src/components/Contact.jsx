import { useState } from 'react'
import { site } from '../data/site.js'
import SectionTitle from './SectionTitle.jsx'
import { Shape } from './Shapes.jsx'

// No backend: the form opens the visitor's mail client with the message prefilled.
// To collect submissions instead, point `onSubmit` at Formspree / Netlify Forms / your API.
export default function Contact({ title = 'Start a Little Design Dialogue', showSchedule = true }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${form.name || 'your portfolio'}`)
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
  }

  return (
    <section className="contact" id="contact">
      <SectionTitle accent shape="star8" shapeColor="var(--olive)">Connect</SectionTitle>

      <div className="contact__card">
        <Shape type="cog" color="var(--mustard)" className="contact__shape" />
        <h3 className="display">{title}</h3>
        <p className="muted">
          Feel free to reach out—whether it’s a project, a collaboration, or just a creative chat. I’m
          always open to new ideas, conversations, and opportunities to design better.
        </p>

        <form className="form" onSubmit={onSubmit}>
          <label>
            <span>Name</span>
            <input required placeholder="Jane Smith" value={form.name} onChange={update('name')} />
          </label>
          <label>
            <span>Email</span>
            <input
              required
              type="email"
              placeholder="jane@framer.com"
              value={form.email}
              onChange={update('email')}
            />
          </label>
          <label>
            <span>Message</span>
            <textarea
              required
              rows={5}
              placeholder="Enter your message here..."
              value={form.message}
              onChange={update('message')}
            />
          </label>
          <button className="btn btn--primary btn--block" type="submit">
            Submit
          </button>
        </form>

        {showSchedule && (
          <>
            <hr />
            <p className="contact__alt">
              Or you could <strong>Schedule a call</strong> over Calendly to discuss about design
              thinking, collaborations, projects or job opportunities
            </p>
            <a className="btn btn--primary btn--block" href={site.calendly} target="_blank" rel="noreferrer">
              Schedule
            </a>
          </>
        )}
      </div>
    </section>
  )
}
