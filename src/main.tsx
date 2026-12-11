import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Analítica opcional y sin cookies (GoatCounter): solo se activa si se define VITE_GOATCOUNTER_URL
const goatCounter = import.meta.env.VITE_GOATCOUNTER_URL
if (goatCounter) {
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://gc.zgo.at/count.js'
  script.dataset.goatcounter = goatCounter
  document.head.append(script)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
