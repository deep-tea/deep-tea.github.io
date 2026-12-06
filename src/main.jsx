import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
// Self-hosted fonts — the whole site uses three families:
//   Inter SemiBold (headlines) · Awesome Serif italic (accents, see styles.css) · Archivo (body & labels)
//   Cormorant Garamond is the fallback italic if the Awesome Serif file isn't present.
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/inter/600.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/cormorant-garamond/600-italic.css'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
