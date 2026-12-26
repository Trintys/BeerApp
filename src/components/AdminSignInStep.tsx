// What takes Join's place on the log-in page when the name typed is an admin's
// (Figma section 308:1257: A2 offer, A3 not-admin, A4 failed). Friends never
// see it: it only shows after Join with a right code and an admin's name.

import { InkButton } from './ink/InkButton'

export type AdminStep = 'offer' | 'not-admin' | 'failed'

const MESSAGE: Record<AdminStep, string> = {
  offer: "That's the admin's name. Sign in with the admin's Google account to get back in.",
  'not-admin': "That Google account isn't the admin's.",
  failed: "Couldn't sign in with Google. Try again.",
}

interface Props {
  step: AdminStep
  busy: boolean
  onGoogle: () => void
}

export function AdminSignInStep({ step, busy, onGoogle }: Props) {
  const another = step === 'not-admin'
  return (
    <>
      <p className={step === 'offer' ? 't-small join__error' : 'error join__error'}>{MESSAGE[step]}</p>
      <InkButton
        kind={another ? 'secondary' : 'primary'}
        seed="admin-google"
        className="join__button"
        onClick={onGoogle}
        disabled={busy}
      >
        {busy ? 'Signing in…' : another ? 'Use another Google account' : 'Sign in with Google'}
      </InkButton>
      <p className="t-small faint">Not you? Change the name.</p>
    </>
  )
}
