// Join (README "Joining"): only reachable through the invite link; you type your name.
// UI v1: the look of 1a and 1b (Figma 177:411, 191:760) without the "Invite
// code" field, which belongs to the later log-in page (handoff section 5).

import { useState, type FormEvent } from 'react'
import { InkButton } from '../components/ink/InkButton'
import { InkField } from '../components/ink/InkField'
import { backend } from '../data'
import { MAX_NAME_LENGTH, nameProblem } from '../lib/names'
import { MessageScreen } from './MessageScreen'

interface Props {
  inviteCode: string | null
}

export function JoinScreen({ inviteCode }: Props) {
  const [name, setName] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Bumped on every refused name, so the field shakes each time (M5).
  const [shake, setShake] = useState(0)

  if (!inviteCode) {
    return <MessageScreen title="Happy New Beer 🍺" text="Open the invite link you were sent to join." />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const problem = nameProblem(name)
    if (problem) {
      setError(problem)
      setShake((n) => n + 1)
      return
    }
    setJoining(true)
    setError(null)
    try {
      await backend.join(name, inviteCode!)
    } catch (joinError) {
      console.warn('[join] failed', joinError)
      setError("Couldn't join. Check the invite link, or try another name.")
      setShake((n) => n + 1)
      setJoining(false)
    }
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
      <form className="join__form" onSubmit={handleSubmit}>
        <label className="t-label soft" htmlFor="name">
          What do your friends call you?
        </label>
        <InkField
          id="name"
          value={name}
          placeholder="Your name"
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_NAME_LENGTH + 10}
          autoComplete="given-name"
          autoCapitalize="words"
          autoFocus
          error={Boolean(error)}
          shake={shake}
        />
        {error && <p className="error join__error">{error}</p>}
        <InkButton type="submit" className="join__button" disabled={joining}>
          {joining ? 'Joining…' : 'Join'}
        </InkButton>
        {!error && <p className="t-small faint">Same name on a new phone = same person. Latin letters only.</p>}
      </form>
    </main>
  )
}
