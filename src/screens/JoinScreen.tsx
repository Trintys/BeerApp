// Log in (README "Joining", Figma 1a 177:411, 1b 191:760, 1c 191:780): the
// group code and your name. Opened from the invite link (or from a home-screen
// icon that kept it), the code is already filled, so friends only type their
// name (1a). Opened without the link, the code field is empty: paste the link
// or type the code once, or press Paste the code (1c). The code is the group's shared secret; the server
// checks it (firestore.rules, devices), not this screen.
//
// An admin's name is reserved, so Join is refused for it even with a right
// code. Then Join makes way for Google sign-in (AdminSignInStep), which is how
// an admin gets back in after a reinstall.

import { useState, type FormEvent } from 'react'
import { AdminSignInStep, type AdminStep } from '../components/AdminSignInStep'
import { InkButton } from '../components/ink/InkButton'
import { InkField } from '../components/ink/InkField'
import { InkBox } from '../components/ink/InkBox'
import { backend } from '../data'
import { AdminNameError } from '../lib/adminSignIn'
import { inviteCodeFromText, pastedInviteCode } from '../lib/invite'
import { MAX_NAME_LENGTH, nameProblem } from '../lib/names'

interface Props {
  /** The code in the address or remembered on this phone, or null (src/lib/invite.ts). */
  inviteCode: string | null
}

const BAD_CODE = "That group code doesn't work. Paste the link you were sent."

export function JoinScreen({ inviteCode }: Props) {
  // While the code from the link hasn't been refused, it's shown as filled, not as a field.
  const [codeFromLink, setCodeFromLink] = useState(inviteCode !== null)
  const [codeText, setCodeText] = useState(inviteCode ?? '')
  const [name, setName] = useState('')
  const [joining, setJoining] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  // Bumped on every refusal, so the field shakes each time (M5).
  const [codeShake, setCodeShake] = useState(0)
  const [nameShake, setNameShake] = useState(0)
  // Set once Join was refused because the name is an admin's.
  const [adminStep, setAdminStep] = useState<AdminStep | null>(null)
  const [signingIn, setSigningIn] = useState(false)

  const typedCode = () => (codeFromLink ? inviteCode : inviteCodeFromText(codeText))

  async function paste() {
    const result = await pastedInviteCode(() => navigator.clipboard.readText())
    if ('code' in result) {
      setCodeText(result.code)
      setCodeError(null)
      setAdminStep(null)
    } else {
      setCodeError(result.problem)
      setCodeShake((n) => n + 1)
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const code = typedCode()
    const problem = nameProblem(name)
    setCodeError(code ? null : 'Paste or type your group code.')
    setNameError(problem)
    if (!code) setCodeShake((n) => n + 1)
    if (problem) setNameShake((n) => n + 1)
    if (!code || problem) return
    setJoining(true)
    setAdminStep(null)
    try {
      await backend.join(name, code)
    } catch (joinError) {
      console.warn('[join] failed', joinError)
      if (joinError instanceof AdminNameError) {
        setAdminStep('offer')
      } else if (isRefusedCode(joinError)) {
        // A refused code becomes editable again (a remembered one may be out of date).
        setCodeFromLink(false)
        setCodeError(BAD_CODE)
        setCodeShake((n) => n + 1)
      } else {
        setNameError("Couldn't join. Check the signal, or try another name.")
        setNameShake((n) => n + 1)
      }
      setJoining(false)
    }
  }

  // Straight from the tap: an iPhone blocks a Google window opened any later.
  async function signInAsAdmin() {
    const code = typedCode()
    if (!code) return
    setSigningIn(true)
    try {
      if ((await backend.signInAsAdmin(name, code)) === 'not-admin') setAdminStep('not-admin')
    } catch (signInError) {
      console.warn('[join] admin sign-in failed', signInError)
      setAdminStep('failed')
    }
    setSigningIn(false)
  }

  return (
    <main className="screen join screen-fade">
      <h1 className="t-title join__title">
        Happy New{' '}
        <span className="join__swash-word">
          <svg className="swash join__swash" viewBox="0 0 84 16.88" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 3.2L42 0L84 2.6L83 16.88L40 15.5L1.5 16.2Z" fill="var(--marker)" />
          </svg>
          Beer
        </span>
      </h1>
      <form className="join__form" onSubmit={handleSubmit} noValidate>
        <label className="t-label soft" id="invite-code-label" htmlFor="invite-code">
          Group code
        </label>
        {codeFromLink ? (
          // 1a: the code came from the link, so it's shown as done, not as a field.
          <span className="ink-field ink-field--filled" id="invite-code" role="note" aria-labelledby="invite-code-label">
            <InkBox seed="field-invite-code" stroke={2} fill="wash" />
            <span className="ink-field__input ink-field__filled-text">
              <span aria-hidden="true">✓</span> Filled from your link
            </span>
          </span>
        ) : (
          // 1c: opened without a link.
          <InkField
            id="invite-code"
            value={codeText}
            placeholder="Type or paste it"
            onChange={(event) => {
              setCodeText(event.target.value)
              setAdminStep(null)
            }}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            error={Boolean(codeError)}
            shake={codeShake}
          />
        )}
        {codeError && <p className="error join__error">{codeError}</p>}
        {!codeFromLink && (
          <div className="join__paste">
            <InkButton kind="secondary" seed="paste-code" onClick={paste}>
              Paste the code
            </InkButton>
          </div>
        )}
        <label className="t-label soft join__name-label" htmlFor="name">
          What do your friends call you?
        </label>
        <InkField
          id="name"
          value={name}
          placeholder="Your name"
          onChange={(event) => {
            setName(event.target.value)
            setAdminStep(null)
          }}
          maxLength={MAX_NAME_LENGTH + 10}
          autoComplete="given-name"
          autoCapitalize="words"
          autoFocus={codeFromLink}
          error={Boolean(nameError)}
          shake={nameShake}
        />
        {nameError && <p className="error join__error">{nameError}</p>}
        {adminStep ? (
          <AdminSignInStep step={adminStep} busy={signingIn} onGoogle={signInAsAdmin} />
        ) : (
          <>
            <InkButton type="submit" className="join__button" disabled={joining}>
              {joining ? 'Joining…' : 'Join'}
            </InkButton>
            {!nameError && !codeError && (
              <p className="t-small faint">Same name on a new phone = same person. Latin letters only.</p>
            )}
          </>
        )}
      </form>
    </main>
  )
}

/** A code that opens no group, or one the rules refused. */
function isRefusedCode(error: unknown): boolean {
  if (error instanceof Error && error.message === 'Not a valid invite code.') return true
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === 'permission-denied'
}
