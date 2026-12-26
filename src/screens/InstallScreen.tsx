// Install first, on every system (README "Screens"; Figma page "UI v1 · style
// & screens", frames 1e2, 1h, 1f, checked against Figma 23 Dec 2026):
// shown before Join in a browser tab that isn't installed yet, so friends add
// the icon before typing their name (on iPhone the installed app starts with
// empty storage, so joining in the browser first is wasted). A small, quiet
// "Continue in the browser" always leads to Join in this tab, so nobody gets
// stuck (in-app browsers, unreliable "installed" detection, admin and
// testing on a laptop). App.tsx skips this screen once installed or once
// "Continue" has been chosen before (src/lib/install.ts).

import { useState, type ReactNode } from 'react'
import { CodeBox, CopyButton } from '../components/GroupCode'
import { InkButton } from '../components/ink/InkButton'
import { installScreenFor } from '../lib/install'
import { promptInstall, useInstallPrompt } from '../lib/installPrompt'
import keyShare from '../assets/ui/key-share.svg'
import keyAddInk from '../assets/ui/key-add-ink.svg'
import keyIcon from '../assets/ui/key-icon.svg'

interface Props {
  /** This phone's group code, to copy before installing, or null if it has none. */
  inviteCode: string | null
  onContinue: () => void
}

export function InstallScreen({ inviteCode, onContinue }: Props) {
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
      {screen === 'ios' && <Ios />}
      {screen === 'browser-install' && <BrowserInstall />}
      {screen === 'open-elsewhere' && <OpenElsewhere />}
      {screen !== 'open-elsewhere' && inviteCode && <GroupCodeBackup code={inviteCode} />}
      <InkButton kind="quiet" className="install__continue" onClick={onContinue}>
        Continue in the browser
      </InkButton>
    </main>
  )
}

/** 1e2 and 1h: the backup if the code doesn't travel to the installed app (Billis, 26 Dec 2026). */
function GroupCodeBackup({ code }: { code: string }) {
  return (
    <div className="install__code">
      <p className="t-small soft">If the app asks for a group code, paste this one.</p>
      <CodeBox code={code} />
      <CopyButton text={() => code} label="Copy code" seed="copy-code" />
    </div>
  )
}

/**
 * 1e2: the numbered steps, reusing the push steps' marker badges (admin,
 * PushSteps), each with the small ink key Figma draws on its right: the
 * button to look for on the phone. Figma's steps are plain text, no bolding.
 */
function Steps({ steps }: { steps: { text: ReactNode; key: ReactNode }[] }) {
  return (
    <div className="admin__steps install__steps">
      <ol className="t-body">
        {steps.map((step, i) => (
          <li key={i}>
            <span className="install__step-text">{step.text}</span>
            <span className="install__key" aria-hidden="true">
              {step.key}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Figma 1e2's keys: Share (191:709), Add (191:716), the app icon (191:723, a stand-in until the icon is designed). */
const KEY_SHARE = <img src={keyShare} alt="" width={65} height={35} />
const KEY_ADD = (
  <span className="install__key-add">
    <img src={keyAddInk} alt="" width={64} height={34.6} />
    <span className="t-label">Add</span>
  </span>
)
const KEY_ICON = <img src={keyIcon} alt="" width={65} height={35} />

const HOME_SCREEN_LEAD = 'Add it to your Home Screen first, then open it from there.'

/** 1e2: iPhone/iPad in any browser (Safari, Chrome, Edge; 1e retired 24 Dec 2026). */
function Ios() {
  return (
    <>
      <p className="t-body">{HOME_SCREEN_LEAD}</p>
      <Steps
        steps={[
          { text: 'Tap Share in the address bar', key: KEY_SHARE },
          { text: 'Tap Add to Home Screen, then Add', key: KEY_ADD },
          { text: 'Open Happy New Beer from your Home Screen', key: KEY_ICON },
        ]}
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
