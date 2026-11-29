import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { site } from '../data/site.js'

const links = [
  { label: 'Projects', to: '/#projects' },
  { label: 'Resume', href: site.resume, external: true },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: { hash: '#contact' } }, // stays on the current page
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__inner">
        <Link to="/" className="nav__logo" aria-label="Home">
          <img src={site.logo} alt="DeepTea" width="58" height="37" />
        </Link>

        <button
          className={`nav__toggle ${open ? 'is-open' : ''}`}
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>

        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          {links.map((l) =>
            l.external ? (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ) : (
              <NavLink
                key={l.label}
                to={l.to}
                end
                onClick={() => setOpen(false)}
                className={({ isActive }) => (isActive && l.to === '/about' ? 'active' : '')}
              >
                {l.label}
              </NavLink>
            ),
          )}
        </nav>
      </div>
    </header>
  )
}
