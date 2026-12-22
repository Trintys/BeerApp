import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { selectAppleManifest } from './appleManifest'
import './styles.css'

// The service worker (src/sw.ts) makes the app open offline and, later, receives push.
// Before anything else, so Add to Home Screen on an iPhone reads the right manifest.
selectAppleManifest()
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
