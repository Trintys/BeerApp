import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { captureInstallPrompt } from './lib/installPrompt'
import { rememberInviteCode } from './lib/invite'
import { linkManifest } from './lib/manifest'
import { reloadOnNewVersion } from './updates'
import './styles.css'

// The service worker (src/sw.ts) makes the app open offline and, later, receives push.
// The right manifest for this device. The dev server doesn't make the files.
if (import.meta.env.PROD) linkManifest()
// Saved now, because the Install screen comes before the log-in page.
rememberInviteCode(localStorage, location.pathname, location.search)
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
