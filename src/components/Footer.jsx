import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site.js'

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
        <div className="footer__top">
          <div>
            <h3 className="display">Let&apos;s craft user friendly designs.</h3>
            <h4 className="muted footer__note">I am open to collaborations &amp; full time offers</h4>
            <a className="btn btn--dark" href={site.calendly} target="_blank" rel="noreferrer">
              Let&apos;s talk
            </a>
          </div>

          <div className="footer__nav">
            <Link to="/">Home</Link>
            <Link to="/#projects">Projects</Link>
            <a href={site.resume} target="_blank" rel="noreferrer">Resume</a>
            <Link to="/about">About Me</Link>
            <div className="footer__socials">
              {site.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                  {s.short}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__email">
          <h6>Email :</h6>
          <a className="muted" href={`mailto:${site.email}`}>{site.email}</a>
          <button onClick={copy}>{copied ? 'Copied!' : 'Copy'}</button>
        </div>

        <h4 className="muted footer__legal">
          ©{new Date().getFullYear()} | Crafted with lots of love and several cups of GehriChai by DeepTea ;)
        </h4>
      </div>
    </footer>
  )
}
