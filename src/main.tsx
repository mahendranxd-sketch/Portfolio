import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import App from './App'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Vercel visitor analytics + real-user performance (Web Vitals); no-ops outside Vercel. */}
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
)
