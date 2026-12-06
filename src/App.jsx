import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import InkFilter from './components/InkFilter.jsx'
import ClickFx from './components/ClickFx.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'

// Scroll to top on page change, or to #section when the URL has a hash (e.g. /#projects)
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
    }
    // no return value: effects may only return a cleanup function
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <InkFilter />
      <ClickFx />
      <ScrollManager />
      <Nav />
      <main className="container" id="top">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
