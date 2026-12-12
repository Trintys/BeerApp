import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { reloadOnNewVersion } from './updates'
import './styles.css'

// The service worker (src/sw.ts) makes the app open offline and, later, receives push.
registerSW({ immediate: true })
// A new version replaces the old code at a moment that can't interrupt a tap.
reloadOnNewVersion()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
