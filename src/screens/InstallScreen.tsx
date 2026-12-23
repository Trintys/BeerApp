// Install first, on every system (README "Screens"; Figma page "UI v1 · style
// & screens", frames 1e, 1e2, 1h, 1f, checked against Figma 23 Dec 2026):
// shown before Join in a browser tab that isn't installed yet, so friends add
// the icon before typing their name (on iPhone the installed app starts with
// empty storage, so joining in the browser first is wasted). A small, quiet
// "Continue in the browser" always leads to Join in this tab, so nobody gets
// stuck (in-app browsers, unreliable "installed" detection, admin and
// testing on a laptop). App.tsx skips this screen once installed or once
// "Continue" has been chosen before (src/lib/install.ts).

import { useState, type ReactNode } from 'react'
import { InkButton } from '../components/ink/InkButton'
import { installScreenFor } from '../lib/install'
import { promptInstall, useInstallPrompt } from '../lib/installPrompt'

interface Props {
  onContinue: () => void
}

export function InstallScreen({ onContinue }: Props) {
  const device = { userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints }
  const screen = installScreenFor(device)

  return (
    <main className="screen install screen-fade">
      <h1 className="t-title join__title">
        Happy New{' '}
        <span className="join__swash-word">
          <svg className="swash join__swash" viewBox="0 0 84 16.88" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 3.2L42 0L84 2.6L83 16.88L40 15.5L1.5 16.2Z" fill="var(--marker)" />
          </svg>
          Beer
        </span>
      </h1>
      {screen === 'ios-safari' && <IosSafari />}
      {screen === 'ios-chrome-edge' && <IosChromeEdge />}
      {screen === 'browser-install' && <BrowserInstall />}
      {screen === 'open-elsewhere' && <OpenElsewhere />}
      <InkButton kind="quiet" className="install__continue" onClick={onContinue}>
        Continue in the browser
      </InkButton>
    </main>
  )
}

/** 1e, 1e2: the numbered steps, reusing the push steps' marker badges (admin, PushSteps). Figma's steps are plain text, no bolding. */
function Steps({ steps }: { steps: ReactNode[] }) {
  return (
    <div className="admin__steps install__steps">
      <ol className="t-body">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  )
}

const HOME_SCREEN_LEAD = 'Add it to your Home Screen first, then open it from there.'

/** 1e: iPhone/iPad in Safari. */
function IosSafari() {
  return (
    <>
      <p className="t-body">{HOME_SCREEN_LEAD}</p>
      <Steps
        steps={['Tap ••• next to the address bar', 'Tap Share', 'Tap Add to Home Screen, then Add', 'Open Happy New Beer from your Home Screen']}
      />
    </>
  )
}

/** 1e2: iPhone/iPad in Chrome or Edge. */
function IosChromeEdge() {
  return (
    <>
      <p className="t-body">{HOME_SCREEN_LEAD}</p>
      <Steps
        steps={['Tap Share in the address bar', 'Tap Add to Home Screen, then Add', 'Open Happy New Beer from your Home Screen']}
      />
    </>
  )
}

/** 1h: Android and laptops: the browser's own install prompt, or its menu (Figma shows both lines together). */
function BrowserInstall() {
  const prompt = useInstallPrompt()
  const [outcome, setOutcome] = useState<'accepted' | 'dismissed' | null>(null)

  async function install() {
    if (!prompt) return
    setOutcome(await promptInstall(prompt))
  }

  return (
    <>
      <p className="t-body">Install it first, then open it from your home screen.</p>
      {outcome === 'accepted' ? (
        <p className="t-body">Installed. Open Happy New Beer from your Home Screen or app list.</p>
      ) : (
        <>
          {prompt && <InkButton onClick={install}>Install app</InkButton>}
          <p className="t-small soft">No button? Open the browser menu (⋮) and tap Install app or Add to Home screen.</p>
        </>
      )}
    </>
  )
}

/** 1f: inside another app (WhatsApp, Instagram, …) or a browser that can't install. */
function OpenElsewhere() {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <p className="t-body">Open this link in Safari (iPhone) or Chrome (Android) to install the app. This app can&apos;t add it to your Home Screen.</p>
      <InkButton kind="secondary" className="install__copy" onClick={copy}>
        {copied ? 'Copied ✓' : 'Copy link'}
      </InkButton>
      <p className="t-small soft">Then open Safari and paste it in the address bar.</p>
    </>
  )
}
