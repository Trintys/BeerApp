// Admin mode (README "Screens" and "Reveal & notification"): Google sign-in,
// who has joined and Reveal. Only reachable from the profile menu on phones
// joined as Billis; only Billis's Google account gets admin rights (the rules
// check the account, not the name). Plain until it gets a design.

import { useState, type FormEvent } from 'react'
import { backend, useAdminView, type Member, type Person, type Season } from '../data'

interface Props {
  member: Member
  seasons: Season[]
  people: Person[]
  now: number
  onBack: () => void
}

export function AdminScreen({ member, seasons, people, now, onBack }: Props) {
  const view = useAdminView(member.google)

  return (
    <main className="screen admin">
      <div className="admin__bar">
        <button className="text-button" type="button" onClick={onBack}>
          ← Back
        </button>
        <h1 className="title">Admin</h1>
      </div>

      {!member.google ? (
        <GoogleSignIn />
      ) : view.state === 'loading' ? (
        <p className="muted">Loading…</p>
      ) : view.state === 'not-admin' ? (
        <p className="error">This Google account isn&apos;t the admin account.</p>
      ) : (
        <>
          <Seasons seasons={seasons} now={now} />
          <Joined people={people} deviceCounts={countDevices(view.devices.map((d) => d.personId))} />
        </>
      )}
    </main>
  )
}

function GoogleSignIn() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function signIn() {
    setBusy(true)
    setError(null)
    try {
      await backend.signInWithGoogle()
    } catch (signInError) {
      console.warn('[admin] Google sign-in failed', signInError)
      setError("Couldn't sign in with Google. On an iPhone, try admin mode in a normal Safari tab.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin__section">
      <p>Sign in with your Google account to use admin mode. This phone keeps its taps and name.</p>
      {error && <p className="error">{error}</p>}
      <button className="primary-button" type="button" onClick={signIn} disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in with Google'}
      </button>
    </section>
  )
}

function Seasons({ seasons, now }: { seasons: Season[]; now: number }) {
  const sorted = [...seasons].sort((a, b) => a.startsAt - b.startsAt)
  return (
    <section className="admin__section">
      <h2 className="admin__heading">Seasons</h2>
      <ul className="admin__list">
        {sorted.map((season) => (
          <li key={season.id}>
            <SeasonRow season={season} now={now} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function seasonState(season: Season, now: number): string {
  if (season.status === 'revealed') return 'revealed'
  if (season.status === 'closed') return 'closed, recap not saved yet: press Reveal again'
  if (now < season.startsAt) return 'not started'
  if (now < season.endsAt) return 'running'
  return 'ended, waiting for Reveal'
}

function SeasonRow({ season, now }: { season: Season; now: number }) {
  const [confirming, setConfirming] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const canReveal = season.status !== 'revealed' && now >= season.endsAt

  async function reveal(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await backend.reveal(season.id)
      setDone(true)
      setConfirming(false)
    } catch (revealError) {
      console.warn('[admin] reveal failed', revealError)
      setError(revealError instanceof Error ? revealError.message : "Reveal didn't finish. Press it again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin__season">
      <p>
        <strong>{season.id}</strong> · {season.total} beers · {seasonState(season, now)}
      </p>
      {canReveal && !confirming && (
        <button className="primary-button" type="button" onClick={() => setConfirming(true)}>
          Reveal {season.id}
        </button>
      )}
      {canReveal && confirming && (
        <form className="admin__confirm" onSubmit={reveal}>
          <p>
            This can&apos;t be undone. From now on, no more taps count for <strong>{season.id}</strong>, and the
            recap is saved for good. Type <strong>{season.id}</strong> to confirm.
          </p>
          <input
            className="text-input"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoCapitalize="off"
            autoComplete="off"
          />
          {error && <p className="error">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy || typed.trim() !== season.id}>
            {busy ? 'Revealing…' : `Reveal ${season.id} now`}
          </button>
          <button className="text-button" type="button" onClick={() => setConfirming(false)} disabled={busy}>
            Cancel
          </button>
        </form>
      )}
      {done && (
        <p className="note">
          Revealed. Now send &quot;Your recap is ready 🍺&quot; from the Firebase console (Messaging).
        </p>
      )}
    </div>
  )
}

function countDevices(personIds: string[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const personId of personIds) counts[personId] = (counts[personId] ?? 0) + 1
  return counts
}

function Joined({ people, deviceCounts }: { people: Person[]; deviceCounts: Record<string, number> }) {
  const sorted = [...people].sort((a, b) => a.displayName.localeCompare(b.displayName))
  return (
    <section className="admin__section">
      <h2 className="admin__heading">Who has joined ({people.length})</h2>
      <ul className="admin__list">
        {sorted.map((person) => (
          <li key={person.id}>
            {person.displayName}{' '}
            <span className="muted small">
              · {deviceCounts[person.id] ?? 0} {deviceCounts[person.id] === 1 ? 'phone' : 'phones'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
