// Allow notifications (README "End of year": permission is granted during the
// initial phone setup), wireframe 1d. Its own step after joining, because an
// iPhone only lets the app ask from a tap. Billis does this while setting up
// each phone; "Not now" exists but is small. Shown once per phone, and only
// where push can work (the installed app on an iPhone).

import { useState } from 'react'
import { backend, type Member, type PushStatus } from '../data'
import { dismissNotifications } from '../lib/notificationsPrompt'

interface Props {
  member: Member
  onDone: (status: PushStatus) => void
}

export function NotificationsScreen({ member, onDone }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function allow() {
    setBusy(true)
    setError(null)
    // Called straight from the tap, so the phone shows its own permission prompt.
    backend
      .enablePush(member)
      .then((status) => {
        if (status === 'ask') {
          setError('Nothing changed. Try again, or tap "Not now".')
          setBusy(false)
          return
        }
        onDone(status)
      })
      .catch((error: unknown) => {
        console.warn('[push] could not turn on notifications', error)
        setError("Couldn't turn on notifications. Check the signal and try again.")
        setBusy(false)
      })
  }

  function notNow() {
    dismissNotifications()
    onDone('ask')
  }

  return (
    <main className="screen notifications">
      <div className="notifications__picture" aria-hidden="true">
        🔔
      </div>
      <h1 className="title">Get told when the recap is ready</h1>
      <p className="muted">One notification on 1 January when the year&apos;s results are in. Nothing else.</p>
      {error && <p className="error">{error}</p>}
      <div className="notifications__actions">
        <button className="primary-button" type="button" onClick={allow} disabled={busy}>
          {busy ? 'Turning on…' : 'Allow notifications'}
        </button>
        <button className="text-button" type="button" onClick={notNow} disabled={busy}>
          Not now
        </button>
      </div>
    </main>
  )
}
