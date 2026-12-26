// The reminder for a phone without notifications (Figma `Beer / Banner`,
// frames N2, N3 and N7). 'line' takes the counter's "days left" line, left of
// 👤, so nothing on the screen moves and it never covers the + button.
// 'bottom' is for Starts in…, where there is no button to cover.

import type { Reminder } from '../lib/notificationsPrompt'
import { InkBox } from './ink/InkBox'

interface Props {
  kind: NonNullable<Reminder>
  place: 'line' | 'bottom'
  /** "Turn on" or "Get the app", straight from the tap. */
  onAction: () => void
  /** ×: hides it until the app is next opened. */
  onDismiss: () => void
}

export function NotificationBanner({ kind, place, onAction, onDismiss }: Props) {
  const off = place === 'line' ? 'Notifications off' : 'Notifications are off'
  return (
    <section className={`push-banner push-banner--${place} push-banner--${kind}`} aria-label="Notifications">
      <InkBox seed={`push-banner-${place}`} radius={14} />
      <p className="push-banner__label">{kind === 'get-app' ? 'No notifications in the browser' : off}</p>
      <button type="button" className="push-banner__action" onClick={onAction}>
        <InkBox seed="push-banner-action" fill="marker" radius={10} />
        <span className="push-banner__text">{kind === 'get-app' ? 'Get the app' : 'Turn on'}</span>
      </button>
      <button type="button" className="push-banner__dismiss" aria-label="Hide for now" onClick={onDismiss}>
        ×
      </button>
    </section>
  )
}
