import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site.js'
import { Shape } from './Shapes.jsx'

// dd/mm/yy, like a postmark
const postmark = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`
}

export default function Footer() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="postcard">
          <header className="postcard__head">
            <span className="postcard__date">{postmark()}</span>
            <h2 className="postcard__title">Post Card</h2>
            <span className="postcard__addr">Address</span>
          </header>

          <div className="postcard__body">
            <div className="postcard__message">
              <Shape type="asterisk" color="var(--mustard)" className="postcard__aster" />
              <p className="postcard__big">Let&apos;s craft user friendly designs.</p>
              <p className="postcard__note">I am open to collaborations &amp; full-time offers.</p>
              <p className="postcard__sign" aria-hidden="true">Deepti</p>
              <a className="btn btn--primary" href={site.calendly} target="_blank" rel="noreferrer">
                Let&apos;s talk
              </a>
            </div>

            <div className="postcard__to">
              <Shape type="sunburst" color="var(--terracotta)" className="postcard__burst" />
              <div className="postcard__stamp" aria-hidden="true">
                <img src={site.logo} alt="" />
              </div>
              <ul className="postcard__lines">
                <li>
                  <span>To</span> Deepti Gupta
                </li>
                <li>
                  <span>Email</span>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                  <button type="button" onClick={copy}>
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </li>
                <li className="postcard__nav">
                  <Link to="/">Home</Link>
                  <Link to="/#projects">Projects</Link>
                  <a href={site.resume} target="_blank" rel="noreferrer">
                    Resume
                  </a>
                  <Link to="/about">About</Link>
                </li>
                <li className="postcard__nav">
                  {site.socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                      {s.label}
                    </a>
                  ))}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <p className="footer__legal">
          ©{new Date().getFullYear()} — Crafted with lots of love and several cups of Gehri Chai by DeepTea ;)
        </p>
      </div>
    </footer>
  )
}
