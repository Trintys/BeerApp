import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { selectAppleManifest } from './appleManifest'
import { captureInstallPrompt } from './lib/installPrompt'
import { reloadOnNewVersion } from './updates'
import './styles.css'

// The service worker (src/sw.ts) makes the app open offline and, later, receives push.
// Before anything else, so Add to Home Screen on an iPhone reads the right manifest.
selectAppleManifest()
registerSW({ immediate: true })
// A new version replaces the old code at a moment that can't interrupt a tap.
reloadOnNewVersion()
// Captured as early as possible, so the Install screen's button (1h) is ready
// the first time it's shown, not only after a browser fires the event late.
captureInstallPrompt()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
