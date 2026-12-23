// Every phone runs the latest build (docs/PLAN.md section 11, "Two groups in
// 2027", fix 6; was the low-priority note from 3 Dec 2026). The service
// worker (src/sw.ts) takes over as soon as a new version is installed, but
// the open page keeps the old code until it reloads. So the page reloads
// itself when a new version has taken over, but only when that can't
// interrupt a tap:
//   - right after the app opens or comes back to the front (a few seconds), or
//   - while it's in the background, or
//   - otherwise the next time it goes to the background.
// Queued taps are in the phone's storage (IndexedDB), so a reload never loses one.

/** How long after opening or coming back to the front a reload is still fine. */
const STARTUP_WINDOW_MS = 10_000

export function reloadOnNewVersion(): void {
  if (!('serviceWorker' in navigator)) return
  // No controller yet means this is the very first install, not an update.
  let hadController = navigator.serviceWorker.controller !== null
  let shownAt = performance.now()
  let updatePending = false

  const reloadIfSafe = () => {
    if (!updatePending) return
    if (document.visibilityState === 'hidden' || performance.now() - shownAt < STARTUP_WINDOW_MS) {
      updatePending = false
      location.reload()
    }
  }

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) {
      hadController = true
      return
    }
    updatePending = true
    reloadIfSafe()
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      shownAt = performance.now()
      // An app reopened from the background didn't load again, so check for a new version now.
      void navigator.serviceWorker.getRegistration().then((registration) => registration?.update())
    }
    reloadIfSafe()
  })
}
