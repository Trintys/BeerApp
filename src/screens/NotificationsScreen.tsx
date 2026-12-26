// Allow notifications (README "End of year": permission is granted during the
// initial phone setup), wireframe 1d. Its own step after joining, because an
// iPhone only lets the app ask from a tap. Billis does this while setting up
// each phone; "Not now" exists but is small. Shown once per phone, and only
// where push can work (the installed app on an iPhone).

import { useState } from 'react'
import bell from '../assets/ui/bell.svg'
import { InkButton } from '../components/ink/InkButton'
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
    <main className="screen notifications screen-fade">
      {/* The ink bell with the marker off the line (Figma 1d, 191:800). */}
      <img className="notifications__bell" src={bell} alt="" width="120" height="120" />
      <h1 className="t-title">Get told when the recap is ready</h1>
      <p className="t-body soft">The recap on 1 January, and now and then a message from your group&apos;s admin.</p>
      {error && <p className="error">{error}</p>}
      <div className="notifications__actions">
        <InkButton onClick={allow} disabled={busy}>
          {busy ? 'Turning on…' : 'Allow notifications'}
        </InkButton>
        <InkButton kind="quiet" onClick={notNow} disabled={busy}>
          Not now
        </InkButton>
      </div>
    </main>
  )
}
