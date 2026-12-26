// "Turn notifications on" (Figma N5 and N6): once a phone was told no, the app
// can't ask again, so these are the steps to do it by hand. The browser version
// is for a laptop or a browser tab (not drawn in Figma).

import { InkButton } from '../components/ink/InkButton'
import { InkCircle } from '../components/ink/pieces'
import type { Steps } from '../lib/notificationsPrompt'

const CONTENT: Record<Steps, { lead: string; steps: string[] }> = {
  iphone: {
    lead: 'Your phone won’t let the app ask again. You can switch them on in Settings:',
    steps: ['Open the Settings app', 'Tap Notifications', 'Tap Beer in the list', 'Turn on Allow Notifications'],
  },
  android: {
    lead: 'Your phone won’t let the app ask again. You can switch them on like this:',
    steps: [
      'Press and hold the Beer icon on your home screen',
      'Tap App info (the “i”)',
      'Tap Notifications',
      'Turn them on',
    ],
  },
  browser: {
    lead: 'Your browser won’t let the app ask again. You can switch them on like this:',
    steps: ['Press the icon next to the web address', 'Find Notifications', 'Choose Allow', 'Come back here'],
  },
}

export function NotificationStepsScreen({ steps, onDone }: { steps: Steps; onDone: () => void }) {
  const content = CONTENT[steps]
  return (
    <main className="screen push-steps screen-fade">
      <h1 className="t-title push-steps__title">
        Turn
        <br />
        notifications{' '}
        <span className="join__swash-word">
          <svg className="swash join__swash" viewBox="0 0 84 16.88" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 3.2L42 0L84 2.6L83 16.88L40 15.5L1.5 16.2Z" fill="var(--marker)" />
          </svg>
          on
        </span>
      </h1>
      <p className="t-body soft">{content.lead}</p>
      <ol className="push-steps__list t-body">
        {content.steps.map((step, i) => (
          <li key={step}>
            <InkCircle size={26} seed={`push-step-${i}`} marker>
              {i + 1}
            </InkCircle>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <InkButton className="push-steps__done" onClick={onDone}>
        Done
      </InkButton>
    </main>
  )
}
